
import argparse
import getpass
import random
import statistics
import threading
import time
from concurrent.futures import ThreadPoolExecutor, as_completed

import requests

BASE_URL = "http://localhost:5181"
LOGIN_URL = f"{BASE_URL}/api/auth/login"
SEARCH_URL = f"{BASE_URL}/api/candidates/search"
CREATE_URL = f"{BASE_URL}/api/candidates"

SEARCH_SCENARIOS = [
    {},
    {"Name": "Aarav"},
    {"MinAge": 30, "MaxAge": 45},
    {"Gender": "Male"},
    {"Location": "Kerala"},
    {"Education": "B.Tech"},
]

FIRST_NAMES = ["Aarav", "Ananya", "Rahul", "Priya", "Arjun"]
LAST_NAMES = ["Nair", "Menon", "Kumar", "Thomas", "Sharma"]


def login(email, password):
    print("\nLogging in to the API...")

    response = requests.post(
        LOGIN_URL,
        json={"email": email, "password": password},
        timeout=30,
    )
    response.raise_for_status()

    data = response.json()

    print("Login successful!")
    print("Tenant ID:", data["user"]["tenantId"])

    return data["token"], data["user"]["tenantId"]


def perform_search(task_number, token, results, lock):
    scenario = SEARCH_SCENARIOS[task_number % len(SEARCH_SCENARIOS)]

    params = {
        **scenario,
        "PageNumber": 1,
        "PageSize": 10,
        "SortBy": "Id",
        "SortOrder": "asc",
    }

    try:
        start = time.perf_counter()

        response = requests.get(
            SEARCH_URL,
            params=params,
            headers={"Authorization": f"Bearer {token}"},
            timeout=30,
        )

        elapsed = time.perf_counter() - start
        response.raise_for_status()

        result = {
            "success": True,
            "latency": elapsed,
            "scenario": scenario,
            "error": None,
        }

    except requests.RequestException as error:
        result = {
            "success": False,
            "latency": None,
            "scenario": scenario,
            "error": str(error),
        }

    with lock:
        results.append(result)


def insert_candidate(task_number, token, tenant_id, results, lock):
    rng = random.Random(task_number)

    candidate = {
        "name": (
            f"{rng.choice(FIRST_NAMES)} "
            f"{rng.choice(LAST_NAMES)} Test {task_number}"
        ),
        "age": rng.randint(21, 60),
        "gender": rng.choice(["Male", "Female", "Other"]),
        "location": rng.choice(
            ["Kerala", "Bangalore", "Chennai", "Mumbai"]
        ),
        "education": rng.choice(
            ["B.Tech", "M.Tech", "B.Sc", "MBA"]
        ),
        "tenantId": tenant_id,
    }

    try:
        start = time.perf_counter()

        response = requests.post(
            CREATE_URL,
            json=candidate,
            headers={"Authorization": f"Bearer {token}"},
            timeout=30,
        )

        elapsed = time.perf_counter() - start
        response.raise_for_status()

        result = {
            "success": True,
            "latency": elapsed,
            "error": None,
        }

    except requests.RequestException as error:
        result = {
            "success": False,
            "latency": None,
            "error": str(error),
        }

    with lock:
        results.append(result)


def percentile(values, percent):
    ordered = sorted(values)
    index = max(
        0,
        int((percent / 100) * len(ordered) + 0.999999) - 1
    )
    return ordered[index]


def main(token, tenant_id, searches, inserts, workers):
    search_results = []
    insert_results = []
    lock = threading.Lock()

    print("\nStarting concurrent search and insertion test...")
    print("Search requests:", searches)
    print("Insert requests:", inserts)
    print("Concurrent workers:", workers)

    start = time.perf_counter()

    with ThreadPoolExecutor(max_workers=workers) as executor:
        futures = []

        # Interleave insertion and search tasks.
        search_number = 0
        insert_number = 0

        for i in range(searches + inserts):

            if i % 6 == 0 and insert_number < inserts:
                futures.append(
                    executor.submit(
                        insert_candidate,
                        insert_number,
                        token,
                        tenant_id,
                        insert_results,
                        lock,
                    )
                )
                insert_number += 1

            elif search_number < searches:
                futures.append(
                    executor.submit(
                        perform_search,
                        search_number,
                        token,
                        search_results,
                        lock,
                    )
                )
                search_number += 1

            elif insert_number < inserts:
                futures.append(
                    executor.submit(
                        insert_candidate,
                        insert_number,
                        token,
                        tenant_id,
                        insert_results,
                        lock,
                    )
                )
                insert_number += 1

        # Wait until all submitted requests finish.
        for future in as_completed(futures):
            future.result()

    total_time = time.perf_counter() - start

    successful_searches = [
        r for r in search_results if r["success"]
    ]
    failed_searches = [
        r for r in search_results if not r["success"]
    ]

    successful_inserts = [
        r for r in insert_results if r["success"]
    ]
    failed_inserts = [
        r for r in insert_results if not r["success"]
    ]

    search_latencies = [
        r["latency"] for r in successful_searches
    ]
    insert_latencies = [
        r["latency"] for r in successful_inserts
    ]

    print("\n========== CONCURRENT TEST RESULTS ==========")
    print(f"Total execution time : {total_time:.2f} seconds")

    print("\nSEARCH RESULTS")
    print(f"Total searches       : {searches}")
    print(f"Successful searches  : {len(successful_searches)}")
    print(f"Failed searches      : {len(failed_searches)}")

    if search_latencies:
        average = statistics.mean(search_latencies)
        p95 = percentile(search_latencies, 95)

        print(f"Average response time: {average * 1000:.2f} ms")
        print(f"P95 response time    : {p95 * 1000:.2f} ms")
        print(
            f"Search requests/sec  : "
            f"{len(successful_searches) / total_time:.2f}"
        )

    print("\nINSERT RESULTS")
    print(f"Total insertions     : {inserts}")
    print(f"Successful inserts   : {len(successful_inserts)}")
    print(f"Failed inserts       : {len(failed_inserts)}")

    if insert_latencies:
        average = statistics.mean(insert_latencies)
        p95 = percentile(insert_latencies, 95)

        print(f"Average insert time  : {average * 1000:.2f} ms")
        print(f"P95 insert time      : {p95 * 1000:.2f} ms")
        print(
            f"Inserts per second   : "
            f"{len(successful_inserts) / total_time:.2f}"
        )

    failures = failed_searches + failed_inserts

    if failures:
        print("\nFirst few errors:")

        for failure in failures[:5]:
            print("-", failure["error"])

    print("\n=============================================")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(
        description="Concurrent candidate search and insertion benchmark"
    )

    parser.add_argument("--searches", type=int, default=100)
    parser.add_argument("--inserts", type=int, default=20)
    parser.add_argument("--workers", type=int, default=10)

    args = parser.parse_args()

    if min(args.searches, args.inserts, args.workers) < 1:
        parser.error("All values must be positive.")

    email = input("Enter performance test email: ")
    password = getpass.getpass("Enter performance test password: ")

    try:
        token, tenant_id = login(email, password)

        main(
            token,
            tenant_id,
            args.searches,
            args.inserts,
            args.workers,
        )

    except requests.RequestException as error:
        print("\nAPI connection or login failed:", error)

    except (KeyError, ValueError) as error:
        print("\nUnexpected API response:", error)
