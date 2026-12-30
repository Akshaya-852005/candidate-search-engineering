# Candidate Search Engine

A multi-tenant candidate search application that enables recruiters to manage candidate information and efficiently search, filter, and paginate candidate records.

The application is built using React and TypeScript for the frontend, ASP.NET Core Web API for the backend, and PostgreSQL for database management. Python scripts are included for generating large candidate datasets and evaluating search performance under concurrent workloads.

## 1. Features

### Authentication and Multi-Tenancy
- Recruiter registration and login.
- JWT-based authentication.
- Organization-based tenant management.
- Tenant-level data isolation.
- Authenticated access to candidate operations.

### Candidate Management
- Add candidate records through the application.
- Retrieve candidate records.
- Update candidate information through the backend API.
- Delete candidate records through the backend API.
- Associate candidates with their respective organizations.

### Candidate Search and Filtering
- Search candidates by name.
- Filter by minimum and maximum age.
- Filter by gender.
- Filter by location.
- Filter by education qualification.
- Filter by candidate creation date.
- Last login date filtering implemented; full behaviour requires further verification.
- Pagination and page navigation.
- Display total matching candidate count.

### Performance Testing
- Bulk candidate data generation.
- Search performance benchmarking.
- Concurrent search and insertion workload testing.
- Average response time and P95 latency measurement.
- Requests-per-second and insertion-throughput reporting.
- Successful and failed request tracking.

## 2. Technology Stack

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

## 3. Project Structure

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

## 4. Prerequisites

Install the following software:

- Git
- .NET SDK 11
- Node.js and npm
- PostgreSQL
- Python 3

The project was developed and tested using .NET SDK 11.0.101 and PostgreSQL 19.0.

## 5. Clone the Repository

Open a terminal and execute:

```powershell
git clone https://github.com/Akshaya-852005/candidate-search-engineering.git

cd candidate-search-engineering
```

## 6. Database and Backend Setup

### 6.1 Create the PostgreSQL Database

Open pgAdmin and connect to your local PostgreSQL server.

Open the Query Tool while connected to the default `postgres` database and execute:

```sql
CREATE DATABASE "CandidateSearchDB";
```

This database will be used for normal application testing.

### 6.2 Configure the Backend Connection

Navigate to the backend project:

```powershell
cd backend/CandidateSearch.Api
```

Restore the project dependencies:

```powershell
dotnet restore
```

Initialize .NET User Secrets if they have not already been initialized:

```powershell
dotnet user-secrets init
```

If a `UserSecretsId` is already present in the project file, skip this initialization command.

Configure the PostgreSQL connection string:

```powershell
dotnet user-secrets set "ConnectionStrings:DefaultConnection" "Host=localhost;Port=5432;Database=CandidateSearchDB;Username=postgres;Password=YOUR_POSTGRES_PASSWORD"
```

Replace `YOUR_POSTGRES_PASSWORD` with your local PostgreSQL password.

### 6.3 Configure JWT Authentication

The application uses JWT authentication to protect candidate endpoints.

Configure the JWT signing key and any other required JWT settings using .NET User Secrets.

Use the configuration key names defined in the backend JWT configuration. Do not put actual signing keys in `appsettings.json` or commit them to GitHub.

### 6.4 Install Entity Framework Core CLI

If the EF Core command-line tool is not already installed:

```powershell
dotnet tool install --global dotnet-ef
```

### 6.5 Apply Database Migrations

From the backend project directory, execute:

```powershell
dotnet ef database update
```

This applies the existing Entity Framework Core migrations and creates the required database tables.

### 6.6 Run the Backend

Execute:

```powershell
dotnet run
```

The API is configured to run locally at:

```text
http://localhost:5181
```

Keep this terminal running while testing the application.

## 7. Frontend Setup

Open a second terminal from the repository root.

Navigate to the frontend directory:

```powershell
cd frontend
```

Install the dependencies:

```powershell
npm install
```

Start the frontend:

```powershell
npm run dev
```

Open the local URL displayed by Vite in your browser.

## 8. Register and Log In

The application does not require predefined recruiter credentials.

Each evaluator can create their own recruiter account.

### 8.1 Register a Recruiter Account

1. Open the frontend application in your browser.
2. Select the recruiter registration option.
3. Enter the following information:
   - Organization name
   - Email address
   - Password
4. Submit the registration form.

The application creates a new organization (tenant) and its initial recruiter account.

### 8.2 Log In

1. Return to the login page.
2. Enter the email address and password used during registration.
3. Submit the login form.
4. After successful authentication, the application redirects to the candidate dashboard.

The authenticated recruiter can access candidate records belonging to their organization.

**Note:** Credentials are created by the evaluator during registration. No predefined email addresses or passwords are required.

## 9. Using the Candidate Search Application

### 9.1 Candidate Dashboard

After login, the recruiter is redirected to the candidate dashboard.

The dashboard displays candidate records associated with the authenticated organization.

### 9.2 Add a Candidate

1. Open the candidate creation option from the dashboard navigation.
2. Enter the candidate details.
3. Submit the form.
4. The newly created candidate is associated with the authenticated tenant.

### 9.3 Search and Filter Candidates

The dashboard supports the following search and filter options:

| Filter | Description |
|---|---|
| Name | Search candidates using their names |
| Age | Filter using minimum and maximum age |
| Gender | Filter by gender |
| Location | Filter by candidate location |
| Education | Select one or more education qualifications |
| Created Date | Filter candidates using a creation-date range |
| Last Login Date | Filter using last-login dates; requires further functional verification |

Recruiters can combine available filters to narrow down search results.

### 9.4 Pagination

- Navigate between result pages using the pagination controls.
- View the total number of matching candidate records.
- Change pages while retaining the selected search criteria.

### 9.5 Tenant Isolation Testing

To verify multi-tenant behaviour:

1. Register the first recruiter using one organization name and email.
2. Add some candidate records.
3. Log out.
4. Register another recruiter using a different organization name and email.
5. Add different candidate records.
6. Log out and log in using the first recruiter account.
7. Verify that the first recruiter can access only their organization's records.
8. Log in using the second recruiter account and verify that its records are isolated.

Tenant identification is obtained from the authenticated JWT rather than trusting tenant IDs supplied by the frontend.

## 10. API Endpoints

The backend exposes the following main endpoints:

| HTTP Method | Endpoint | Description |
|---|---|---|
| POST | `/api/auth/register` | Register an organization and recruiter |
| POST | `/api/auth/login` | Authenticate a recruiter |
| POST | `/api/candidates` | Create a candidate |
| GET | `/api/candidates` | Retrieve candidates |
| GET | `/api/candidates/search` | Search and filter candidates |
| PUT | `/api/candidates/{id}` | Update a candidate |
| DELETE | `/api/candidates/{id}` | Delete a candidate |

Candidate endpoints require JWT authentication.

## 11. Performance Testing Setup

The repository includes Python scripts to generate large datasets and benchmark search performance.

A separate PostgreSQL database is used for performance testing so that performance experiments do not affect the normal application database.

### 11.1 Create the Performance Database

Open pgAdmin and connect to PostgreSQL.

Execute:

```sql
CREATE DATABASE "CandidateSearch_Performance";
```

### 11.2 Configure the Backend for Performance Testing

Open a new PowerShell terminal and navigate to the backend project:

```powershell
cd backend/CandidateSearch.Api
```

Set the performance database connection string:

```powershell
$env:ConnectionStrings__DefaultConnection = "Host=localhost;Port=5432;Database=CandidateSearch_Performance;Username=postgres;Password=YOUR_POSTGRES_PASSWORD"
```

Replace the password placeholder with your local PostgreSQL password.

Apply migrations:

```powershell
dotnet ef database update
```

Start the backend:

```powershell
dotnet run
```

Keep this terminal running. The environment variable applies to this PowerShell session.

**Important:** Ensure that the backend is connected to `CandidateSearch_Performance` before creating performance-test accounts or generating performance data.

### 11.3 Register Performance-Test Recruiter Accounts

Use the frontend application to register one or more recruiter accounts while the backend is connected to the performance database.

These registrations create the tenant records required by the candidate generator.

The generator reads all existing tenant IDs from the `Tenants` table. At least one tenant must exist before generating candidate data.

Keep the registered recruiter credentials available because the benchmark scripts will request them.

### 11.4 Install Python Dependencies

Open another PowerShell terminal from the repository root:

```powershell
pip install requests "psycopg[binary]"
```

### 11.5 Configure the Performance Database Password

The candidate generator connects directly to PostgreSQL.

It reads the database password from the `PERF_DB_PASSWORD` environment variable.

Set it in PowerShell:

```powershell
$env:PERF_DB_PASSWORD = "YOUR_POSTGRES_PASSWORD"
```

Replace the placeholder with your local PostgreSQL password.

### 11.6 Generate Candidate Records

The generator is located at:

```text
performance-testing/generate_candidates.py
```

Generate 100,000 records:

```powershell
python performance-testing/generate_candidates.py --count 100000 --batch-size 10000 --seed 42
```

Generate 1 million records:

```powershell
python performance-testing/generate_candidates.py --count 1000000 --batch-size 10000 --seed 42
```

The generator:

- Connects to `CandidateSearch_Performance`.
- Retrieves the existing tenant IDs.
- Generates candidate information, including name, age, gender, location and education.
- Assigns candidates to existing tenants in round-robin order.
- Generates creation and last-login dates.
- Inserts candidate records using PostgreSQL bulk copy.

The generated candidate distribution depends on the number of tenants in the database.

For example, if five tenants exist and 1 million candidates are generated, approximately 200,000 records are assigned to each tenant.

**Important data warning:** The generator truncates the existing `Candidates` table and restarts its identity sequence before inserting new records. It does not create tenants or recruiter accounts. Run it only against the dedicated performance database when replacing its existing candidate data is acceptable.

### 11.7 Verify the Generated Data

Open pgAdmin and select the `CandidateSearch_Performance` database.

Execute:

```sql
SELECT
    "TenantId",
    COUNT(*) AS candidate_count
FROM "Candidates"
GROUP BY "TenantId"
ORDER BY "TenantId";
```

To check the total number of candidate records:

```sql
SELECT COUNT(*) AS total_candidates
FROM "Candidates";
```

## 12. Performance Benchmark Execution

Ensure that the backend is running against the performance database before running either benchmark script.

### 12.1 Search Benchmark

From the repository root:

```powershell
python performance-testing/benchmark_search.py
```

The script prompts for:

- Performance-test recruiter email.
- Performance-test recruiter password.

After successful login, the script executes 100 search requests using 10 concurrent workers by default.

The following scenarios are evaluated:

1. Default search.
2. Name search.
3. Age filter.
4. Gender filter.
5. Location filter.
6. Education filter.

Optional arguments:

```powershell
python performance-testing/benchmark_search.py --requests 100 --workers 10
```

### 12.2 Concurrent Search and Insertion Benchmark

Execute:

```powershell
python performance-testing/benchmark_concurrent.py
```

Enter the performance-test recruiter email and password when prompted.

Default workload:

- 100 search requests.
- 20 candidate insertion requests.
- 10 concurrent workers.

Optional arguments:

```powershell
python performance-testing/benchmark_concurrent.py --searches 100 --inserts 20 --workers 10
```

The script submits search and insertion tasks through a shared thread pool.

### 12.3 Performance Metrics

The benchmark scripts report:

- Total requests.
- Successful requests.
- Failed requests.
- Average response time.
- P95 response time.
- Requests per second.
- Insertions per second.

## 13. Performance Test Results

Performance testing was conducted using approximately 1 million candidate records in a separate PostgreSQL performance database.

### 13.1 Test Environment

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
| Storage | Approximately 275.37 GB free on C drive before performance testing |

### 13.2 Standalone Search Benchmark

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

### 13.3 Concurrent Search and Insert Benchmark

Latest recorded benchmark:

| Metric | Search | Insert |
|---|---:|---:|
| Total requests | 100 | 20 |
| Successful requests | 100 | 20 |
| Failed requests | 0 | 0 |
| Average response time | 507.97 ms | 17.05 ms |
| P95 response time | 1,712.89 ms | 49.64 ms |
| Throughput | 17.50 requests/sec | 3.50 inserts/sec |

### 13.4 Performance Observations

- All requests completed successfully in the recorded benchmark runs.
- Search response times increased under the concurrent workload.
- Filtered searches showed different response times depending on the search criteria.
- Search results are tenant-scoped.
- Results may vary depending on system resources and database load.

## 14. Testing and Verification

The following areas were tested during development:

- Recruiter registration and login.
- JWT-based authentication.
- Candidate retrieval.
- Candidate creation through the frontend.
- Candidate search and filtering.
- Pagination and page navigation.
- Tenant-level candidate visibility and isolation.
- Backend candidate deletion.
- Backend build.
- Frontend production build.
- Standalone search performance.
- Concurrent search and insertion workload.

### Known Implementation Limitations

- Candidate update and delete operations are implemented in the backend API, but corresponding frontend interfaces are not currently implemented.
- Cross-tenant update and delete behaviour has not been fully verified through direct API testing.
- Last login date filtering requires further functional verification.
- Performance testing was conducted with approximately 1 million records rather than 10 million due to available hardware resources.

## 15. Assumptions Made

- Each recruiter account belongs to one organization (tenant).
- Each candidate record is associated with a tenant.
- Recruiters can access only candidate records belonging to their authenticated tenant.
- Tenant identification is obtained from the authenticated JWT rather than trusting tenant IDs supplied by the client.
- Candidate creation and management operations require authentication.
- Performance data is generated independently from normal application data.
- A separate PostgreSQL database is used for performance testing.
- Generated candidate records do not require individual recruiter ownership and are associated with tenants for testing purposes.
- The candidate generator expects tenant records to exist before execution.

## 16. Security Considerations

- JWT authentication is used to protect candidate endpoints.
- Tenant information is obtained from the authenticated user's token.
- Candidate queries are restricted using tenant ownership.
- Database credentials and JWT signing keys must be configured locally using .NET User Secrets or environment variables.
- Sensitive credentials must not be committed to the repository.
- The Python benchmark scripts prompt for login credentials instead of storing passwords in source code.

## 17. Development Time

**Actual development time:** Approximately 6 days.

This includes backend development, frontend implementation, PostgreSQL integration, authentication, candidate search, testing, performance benchmarking and documentation.

## 18. Future Improvements

With additional development time, the following improvements could be made:

- Implement frontend interfaces for updating and deleting candidate records.
- Expand automated unit and integration testing.
- Improve date-filter validation and functional testing.
- Conduct larger-scale performance testing, including 10 million records, using higher-resource hardware.
- Introduce Docker Compose for easier application and database setup.
- Further optimize database indexes and search queries.
- Explore caching for frequently accessed search results.
- Improve monitoring and error logging.

## 19. Version Control and Commit History

The project was developed using Git with incremental commits throughout the implementation process.

Separate commits were made for different development stages, including backend implementation, frontend development, authentication, multi-tenant functionality, search and filtering, performance testing and documentation.

The repository history reflects the progression of the implementation rather than a single final submission commit.

## 20. Conclusion

The Candidate Search Engine provides a recruiter-focused, multi-tenant application for managing and searching candidate information.

It supports authentication, organization-level data isolation, candidate management, search, filtering, pagination and performance benchmarking using large datasets.

The repository includes setup instructions and Python scripts to help evaluators reproduce the application environment and test its functionality.