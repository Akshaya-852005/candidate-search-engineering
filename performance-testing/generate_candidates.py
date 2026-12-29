
import argparse
import random
from datetime import datetime, timedelta, timezone
import os
import psycopg

# Database connection
DB_CONFIG = {
    "host": "localhost",
    "port": 5432,
    "dbname": "CandidateSearch_Performance",
    "user": "postgres",
    "password": os.environ.get("PERF_DB_PASSWORD"),
}

# Reproducible random data
FIRST_NAMES = [
    "Aarav", "Ananya", "Rahul", "Priya", "Arjun",
    "Diya", "Vishnu", "Meera", "Aditya", "Sneha",
    "Rohan", "Kavya", "Akhil", "Nisha", "Kiran"
]

LAST_NAMES = [
    "Sharma", "Nair", "Menon", "Kumar", "Patel",
    "Reddy", "Das", "Iyer", "Thomas", "Joseph"
]

GENDERS = ["Male", "Female", "Other"]

LOCATIONS = [
    "Kerala", "Bangalore", "Chennai", "Mumbai",
    "Hyderabad", "Delhi", "Pune", "Kochi",
    "Thrissur", "Palakkad"
]

EDUCATIONS = [
    "B.Tech", "M.Tech", "B.Sc", "M.Sc",
    "MBA", "BCA", "MCA", "PhD"
]

ANCHOR_DATE = datetime(2026, 12, 29, tzinfo=timezone.utc)


def generate_candidates(total_records, batch_size, seed):
    if not DB_CONFIG["password"]:
        raise ValueError(
            "Set the PERF_DB_PASSWORD environment variable first."
        )

    rng = random.Random(seed)

    print("Connecting to performance database...")

    with psycopg.connect(**DB_CONFIG) as conn:

        # Safety check: never truncate another database
        with conn.cursor() as cur:
            cur.execute("SELECT current_database();")
            database_name = cur.fetchone()[0]

            if database_name != "CandidateSearch_Performance":
                raise RuntimeError(
                    f"Wrong database: {database_name}"
                )

            cur.execute('SELECT "Id" FROM "Tenants" ORDER BY "Id";')
            tenant_ids = [row[0] for row in cur.fetchall()]

            if not tenant_ids:
                raise RuntimeError("No tenants found.")

            print("Connected to:", database_name)
            print("Tenant IDs:", tenant_ids)

            # This is a dedicated performance database.
            # Remove previous benchmark candidates only.
            cur.execute('TRUNCATE TABLE "Candidates" RESTART IDENTITY;')

        insert_sql = """
            COPY "Candidates"
            (
                "Name",
                "Age",
                "Gender",
                "Location",
                "Education",
                "CreatedAt",
                "LastLoginAt",
                "TenantId",
                "UserId"
            )
            FROM STDIN
        """

        inserted = 0

        with conn.cursor() as cur:
            with cur.copy(insert_sql) as copy:
                for i in range(total_records):

                    first = rng.choice(FIRST_NAMES)
                    last = rng.choice(LAST_NAMES)

                    # Unique candidate names
                    name = f"{first} {last} {i + 1}"

                    age = rng.randint(21, 60)
                    gender = rng.choice(GENDERS)
                    location = rng.choice(LOCATIONS)
                    education = rng.choice(EDUCATIONS)

                    created_at = ANCHOR_DATE - timedelta(
                        days=rng.randint(0, 1500)
                    )

                    max_login_days = (ANCHOR_DATE - created_at).days

                    last_login_at = (
                        created_at + timedelta(
                            days=rng.randint(0, max_login_days)
                        )
                        if rng.random() < 0.8
                        else None
                    )

                    tenant_id = tenant_ids[i % len(tenant_ids)]

                    copy.write_row((
                        name,
                        age,
                        gender,
                        location,
                        education,
                        created_at,
                        last_login_at,
                        tenant_id,
                        None
                    ))

                    inserted += 1

                    if inserted % batch_size == 0:
                        print(
                            f"Generated {inserted:,} / "
                            f"{total_records:,} records"
                        )

            conn.commit()

        print("\nData generation completed!")

        with conn.cursor() as cur:
            cur.execute('SELECT COUNT(*) FROM "Candidates";')
            count = cur.fetchone()[0]

            print(f"Verified candidate count: {count:,}")


if __name__ == "__main__":
    parser = argparse.ArgumentParser()

    parser.add_argument(
        "--count", type=int, default=100000
    )

    parser.add_argument(
        "--batch-size", type=int, default=10000
    )

    parser.add_argument(
        "--seed", type=int, default=42
    )

    args = parser.parse_args()

    generate_candidates(
        args.count,
        args.batch_size,
        args.seed
    )