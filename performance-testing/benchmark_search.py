
import argparse
import getpass
import math
import statistics
import time
from concurrent.futures import ThreadPoolExecutor, as_completed

import requests


BASE_URL = "http://localhost:5181"
LOGIN_URL = f"{BASE_URL}/api/auth/login"
SEARCH_URL = f"{BASE_URL}/api/candidates/search"

# Different search scenarios
SEARCH_SCENARIOS = [
    {
        "name": "Default search",
        "params": {},
    },
    {
        "name": "Name search",
        "params": {"Name": "Aarav"},
    },
    {
        "name": "Age filter",
        "params": {"MinAge": 30, "MaxAge": 45},
    },
    {
        "name": "Gender filter",
        "params": {"Gender": "Male"},
    },
    {
        "name": "Location filter",
        "params": {"Location": "Kerala"},
    },
    {
        "name": "Education filter",
        "params": {"Education": "B.Tech"},
    },
]


def login(email, password):
    print("\nLogging in to the API...")

    response = requests.post(
        LOGIN_URL,
        json={
            "email": email,
            "password": password,
        },
        timeout=30,
    )

    response.raise_for_status()

    data = response.json()
    token = data["token"]

    print("Login successful!")
    print("Tenant ID:", data["user"]["tenantId"])

    return token


def perform_search(task_number, token):
    scenario = SEARCH_SCENARIOS[
        task_number % len(SEARCH_SCENARIOS)
    ]

    params = {
        **scenario["params"],
        "PageNumber": 1,
        "PageSize": 10,
        "SortBy": "Id",
        "SortOrder": "asc",
    }

    headers = {
        "Authorization": f"Bearer {token}"
    }

    start_time = time.perf_counter()

    try:
        response = requests.get(
            SEARCH_URL,
            params=params,
            headers=headers,
            timeout=30,
        )

        elapsed = time.perf_counter() - start_time

        response.raise_for_status()

        result = response.json()

        return {
            "success": True,
            "latency": elapsed,
            "scenario": scenario["name"],
            "total_count": result.get("totalCount", 0),
            "error": None,
        }

    except requests.RequestException as error:
        elapsed = time.perf_counter() - start_time

        return {
            "success": False,
            "latency": elapsed,
            "scenario": scenario["name"],
            "total_count": 0,
            "error": str(error),
        }


def run_benchmark(token, total_requests, workers):

    print("\nStarting search benchmark...")
    print("Total requests:", total_requests)
    print("Concurrent workers:", workers)

    results = []

    benchmark_start = time.perf_counter()

    with ThreadPoolExecutor(max_workers=workers) as executor:

        futures = [
            executor.submit(perform_search, i, token)
            for i in range(total_requests)
        ]

        for future in as_completed(futures):
            results.append(future.result())

    total_time = time.perf_counter() - benchmark_start

    successful = [
        result for result in results
        if result["success"]
    ]

    failed = [
        result for result in results
        if not result["success"]
    ]

    latencies = [
        result["latency"]
        for result in successful
    ]

    print("\n========== BENCHMARK RESULTS ==========")

    print(f"Total requests       : {total_requests}")
    print(f"Successful requests  : {len(successful)}")
    print(f"Failed requests      : {len(failed)}")
    print(f"Total execution time : {total_time:.2f} seconds")

    if latencies:

        average = statistics.mean(latencies)

        sorted_latencies = sorted(latencies)

        p95_index = math.ceil(
            0.95 * len(sorted_latencies)
        ) - 1

        p95 = sorted_latencies[p95_index]

        requests_per_second = (
            len(successful) / total_time
        )

        print(
            f"Average response time: {average * 1000:.2f} ms"
        )

        print(
            f"P95 response time    : {p95 * 1000:.2f} ms"
        )

        print(
            f"Requests per second  : {requests_per_second:.2f}"
        )

    print("\nScenario results:")

    for scenario in SEARCH_SCENARIOS:

        scenario_results = [
            result for result in results
            if result["scenario"] == scenario["name"]
        ]

        scenario_success = [
            result["latency"]
            for result in scenario_results
            if result["success"]
        ]

        if scenario_success:
            avg = statistics.mean(scenario_success) * 1000

            print(
                f"{scenario['name']}: "
                f"{len(scenario_success)} successful, "
                f"average {avg:.2f} ms"
            )

    if failed:
        print("\nFirst few errors:")

        for result in failed[:5]:
            print("-", result["error"])

    print("\n=======================================")


if __name__ == "__main__":

    parser = argparse.ArgumentParser(
        description="Candidate search performance benchmark"
    )

    parser.add_argument(
        "--requests",
        type=int,
        default=100,
        help="Total number of search requests",
    )

    parser.add_argument(
        "--workers",
        type=int,
        default=10,
        help="Number of concurrent workers",
    )

    args = parser.parse_args()

    if args.requests < 1 or args.workers < 1:
        parser.error("Requests and workers must be positive.")

    email = input("Enter performance test email: ")
    password = getpass.getpass("Enter performance test password: ")

    try:
        token = login(email, password)

        run_benchmark(
            token,
            args.requests,
            args.workers,
        )

    except requests.RequestException as error:
        print("\nAPI connection or login failed:", error)

    except (KeyError, ValueError) as error:
        print("\nUnexpected API response:", error)
