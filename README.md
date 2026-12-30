# Candidate Search Engine

A multi-tenant candidate search application designed to help recruiters manage candidate information and efficiently search, filter, and paginate candidate records.

The application is built using React and TypeScript for the frontend, ASP.NET Core Web API for the backend, and PostgreSQL for data storage. It also includes Python-based scripts for generating large datasets and benchmarking search performance.

## Features

### 1. Authentication and Multi-Tenancy

- Recruiter registration and login.
- JWT-based authentication.
- Organization-based tenant management.
- Tenant-level data isolation.
- Authenticated access to candidate operations.

### 2. Candidate Management

- Add new candidate records through the application.
- Retrieve candidate records.
- Update candidate information through the backend API.
- Delete candidate records through the backend API.
- Store candidate information with organization-specific ownership.

### 3. Candidate Search and Filtering

- Search candidates by name.
- Filter by age range.
- Filter by gender.
- Filter by location.
- Filter by education.
- Filter by candidate creation date.
- Last login date filtering implemented in the application; full behavior requires further verification.
- Pagination with page navigation.
- Display total candidate count and page information.

### 4. Performance Testing

- Bulk candidate data generation.
- Search performance benchmarking.
- Concurrent search and insertion workload testing.
- Average response time measurement.
- P95 latency measurement.
- Requests-per-second and insertion-throughput reporting.
- Success and failure tracking.

## Technology Stack

| Component | Technology |
|---|---|
| Frontend | React, TypeScript, CSS |
| Backend | ASP.NET Core Web API, C# |
| Framework | .NET 11 |
| Database | PostgreSQL |
| ORM | Entity Framework Core |
| Authentication | JWT |
| Performance Testing | Python |
| Version Control | Git and GitHub |

## Project Structure

```text
candidate-search-engineering/
│
├── backend/
│   └── CandidateSearch.Api/
│       ├── Controllers/
│       ├── Data/
│       ├── DTOs/
│       ├── Migrations/
│       ├── Models/
│       ├── Properties/
│       └── Services/
│
├── frontend/
│   └── src/
│       ├── assets/
│       ├── components/
│       ├── pages/
│       ├── services/
│       └── types/
│
├── performance-testing/
│   ├── generate_candidates.py
│   ├── benchmark_search.py
│   └── benchmark_concurrent.py
│
├── docs/
├── scripts/
├── CandidateSearch.slnx
└── README.md
```

## Prerequisites

Install the following before running the application:

- .NET SDK 11 (tested with version 11.0.101).
- Node.js and npm.
- PostgreSQL.
- Python 3.
- Git.

## Getting Started

### 1. Clone the Repository

```bash
git clone https://github.com/Akshaya-852005/candidate-search-engineering.git
cd candidate-search-engineering
```

### 2. Backend Setup

Navigate to the backend project:

```bash
cd backend/CandidateSearch.Api
```

Restore the project dependencies:

```bash
dotnet restore
```

#### Configure PostgreSQL Connection

Initialize .NET User Secrets:

```bash
dotnet user-secrets init
```

Run this command only if User Secrets have not already been initialized for the project. If a `UserSecretsId` is already present in the project file, skip this command.

Configure the PostgreSQL connection string using your local PostgreSQL credentials:

```bash
dotnet user-secrets set "ConnectionStrings:DefaultConnection" "Host=localhost;Port=5432;Database=CandidateSearchDB;Username=postgres;Password=YOUR_POSTGRES_PASSWORD"
```

Replace `YOUR_POSTGRES_PASSWORD` with the password created for your local PostgreSQL installation.

Do not commit database passwords or other sensitive credentials to GitHub.

#### Configure JWT Settings

Configure the JWT settings required by the application using .NET User Secrets. Use a strong signing key and keep it private.

Use the configuration keys and values expected by the application's JWT configuration.

#### Apply Database Migrations

```bash
dotnet ef database update
```

#### Run the Backend

```bash
dotnet run
```

The API is configured to run locally at:

```text
http://localhost:5181
```

Use the actual URL and port displayed in the terminal if your local launch settings differ.

### 3. Frontend Setup

Open another terminal and navigate to the frontend directory from the repository root:

```bash
cd frontend
```

Install the dependencies:

```bash
npm install
```

Start the frontend development server:

```bash
npm run dev
```

Open the local URL displayed by Vite in your browser.

## API Endpoints

The backend exposes the following main endpoints:

| HTTP Method | Endpoint | Description |
|---|---|---|
| POST | `/api/auth/register` | Register an organization and user |
| POST | `/api/auth/login` | Authenticate a user |
| POST | `/api/candidates` | Create a candidate |
| GET | `/api/candidates` | Retrieve candidates |
| GET | `/api/candidates/search` | Search and filter candidates |
| PUT | `/api/candidates/{id}` | Update a candidate |
| DELETE | `/api/candidates/{id}` | Delete a candidate |

Candidate endpoints require JWT authentication.

Candidate operations use the tenant information associated with the authenticated user to restrict access to organization-specific records.

## Performance Testing

The `performance-testing` directory contains Python scripts for generating candidate records and evaluating API performance.

A separate PostgreSQL database is used for performance testing to avoid affecting the application's normal database.

### 1. Install Python Dependencies

From the repository root:

```bash
pip install requests psycopg[binary]
```

### 2. Create the Performance Database

Create a separate PostgreSQL database named:

```text
CandidateSearch_Performance
```

Configure the backend to use this database when running performance tests.

In PowerShell, set the connection string:

```powershell
$env:ConnectionStrings__DefaultConnection = "Host=localhost;Port=5432;Database=CandidateSearch_Performance;Username=postgres;Password=YOUR_POSTGRES_PASSWORD"
```

Replace the password placeholder with your local PostgreSQL password. Do not commit this value.

Apply the migrations from the backend project directory:

```powershell
dotnet ef database update
```

Start the backend in the same terminal session with the performance database connection configured.

**Important:** The performance benchmark scripts authenticate through the backend API. Use the appropriate test account and ensure that the backend is connected to the performance database before executing the scripts.

### 3. Generate Candidate Records

From the repository root, run the following commands.

Generate 100,000 records:

```bash
python performance-testing/generate_candidates.py --count 100000 --batch-size 10000 --seed 42
```

Generate 1 million records:

```bash
python performance-testing/generate_candidates.py --count 1000000 --batch-size 10000 --seed 42
```

The script supports configurable record counts and batch sizes.

**Warning:** The data generation script truncates the existing Candidates table before generating a new dataset. Run it only against the intended performance database and only when replacing its existing candidate data is acceptable.

### 4. Run Search Benchmark

With the backend running against the performance database:

```bash
python performance-testing/benchmark_search.py
```

This script evaluates search performance across different search and filter scenarios.

### 5. Run Concurrent Workload Benchmark

```bash
python performance-testing/benchmark_concurrent.py
```

This script submits search and insertion tasks as a concurrent workload and reports the results for both operations.

### 6. Performance Metrics

The benchmark scripts report:

- Total requests.
- Successful and failed requests.
- Average response time.
- P95 response time.
- Requests per second.
- Insertion throughput.

## Performance Test Results

Performance testing was conducted using approximately **1 million candidate records** in a separate PostgreSQL performance database.

### Test Environment

| Specification | Configuration |
|---|---|
| Processor | Intel Core i3-1315U |
| CPU cores | 6 cores, 8 logical processors |
| RAM | 7.75 GB |
| Operating System | Windows 11 Home Single Language |
| Windows Version | 25H2 |
| OS Build | 26200.9974 |
| .NET SDK Version | 11.0.101 |
| PostgreSQL Version | 19.0 |
| Storage | C drive: approximately 275.37 GB free before performance testing |

### 1. Standalone Search Benchmark

Latest recorded benchmark:

| Metric | Result |
|---|---:|
| Total candidate records in database | 1,000,021 |
| Candidate records accessible to benchmark tenant | 200,021 |
| Total search requests | 100 |
| Concurrent workers | 10 |
| Successful requests | 100 |
| Failed requests | 0 |
| Total execution time | 4.01 seconds |
| Average response time | 354.21 ms |
| P95 response time | 947.76 ms |
| Throughput | 24.96 requests/second |

#### Search Scenario Results

| Search Scenario | Requests | Average Response Time |
|---|---:|---:|
| Default Search | 17 | 63.40 ms |
| Name Filter | 17 | 554.92 ms |
| Age Filter | 17 | 236.44 ms |
| Gender Filter | 17 | 370.68 ms |
| Location Filter | 16 | 403.39 ms |
| Education Filter | 16 | 508.42 ms |

### 2. Concurrent Search and Insert Benchmark

Latest recorded benchmark:

| Metric | Search | Insert |
|---|---:|---:|
| Total requests | 100 | 20 |
| Successful requests | 100 | 20 |
| Failed requests | 0 | 0 |
| Average response time | 507.97 ms | 17.05 ms |
| P95 response time | 1,712.89 ms | 49.64 ms |
| Throughput | 17.50 requests/sec | 3.50 inserts/sec |

The benchmark submits search and insertion tasks through a shared thread pool as a concurrent workload. Results may vary between runs depending on system resources and database load.

### Performance Observations

- All requests completed successfully in the recorded standalone and concurrent benchmark runs.
- Search response times increased under the concurrent workload.
- Filtered searches showed varying response times depending on the search criteria.
- Tenant-level isolation ensures that each organization accesses only its own candidate records.

## Testing and Verification

The following areas were tested:

- Recruiter registration and login.
- JWT-based authentication.
- Candidate retrieval.
- Candidate creation through the frontend.
- Candidate search and filtering.
- Pagination and page navigation.
- Tenant-level candidate visibility and isolation.
- Backend candidate deletion through the API.
- Backend build.
- Frontend production build.
- Standalone search performance.
- Concurrent search and insertion workload.

**Note:** Candidate update and delete operations are implemented in the backend API, but corresponding frontend interfaces are not currently implemented. Cross-tenant update and delete behavior has not been fully verified through direct API testing. Last login date filtering also requires further functional verification.

## Demo Accounts and Test Data

### Multi-Tenant Demo Setup

The application is configured with six active tenants in the PostgreSQL performance database.

For demonstration and testing purposes, recruiter login accounts are available for Tenant 1 and Tenant 6.

| Tenant ID | Recruiter Email | Approximate Candidate Records |
|---|---|---:|
| 1 | performance.test@example.com | 200,000 |
| 6 | tenant2.test@example.com | 200,000 |

### Testing Instructions

1. Start the backend and frontend using the setup instructions above.
2. Log in using one of the available demo recruiter accounts.
3. Verify that the dashboard displays candidates belonging to the logged-in tenant.
4. Test candidate search using different filters and pagination.
5. Log in using the other tenant's account and verify that its candidate records are isolated.

**Note:** These demo accounts and candidate records exist in the prepared PostgreSQL performance database. They are not automatically created when the repository is cloned. Demo passwords are not included in this repository and can be shared separately for evaluation if required.

## Limitations and Future Improvements

- Performance testing was conducted with approximately 1 million records, not 10 million, due to available hardware resources.
- Search benchmarks are tenant-scoped, so each authenticated organization accesses only its own candidate records.
- Last login date filtering requires further functional verification.
- Candidate update and delete operations are available through the backend API; corresponding frontend interfaces are not currently implemented.
- Search latency may vary depending on system resources, database load, and concurrent operations.

Potential improvements include:

- Database indexing and query optimization.
- Caching frequently accessed search results.
- Improved frontend candidate management with update and delete interfaces.
- Larger-scale performance testing on higher-resource hardware.
- Further optimization of search operations under concurrent workloads.

## Security Considerations

- JWT authentication is used to protect candidate endpoints.
- Tenant information is obtained from the authenticated user's token.
- Candidate queries are restricted using tenant ownership.
- Database credentials and JWT signing keys must be configured locally using User Secrets or environment variables.
- Sensitive credentials must not be committed to the repository.

## Conclusion

The Candidate Search Engine provides a recruiter-focused, multi-tenant application for managing and searching candidate information. It supports authentication, organization-level data isolation, candidate search, filtering, pagination, and performance benchmarking with large datasets.

The project also includes reproducible Python scripts for evaluating search performance and concurrent database workloads.