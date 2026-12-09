# CareerBridge — Job Portal System

A full-stack Job Portal connecting **Job Seekers** and **Recruiters**, built with **Java 25**, **Spring Boot 4.2**, **Spring Security (JWT)**, **React**, **Vite**, and **MySQL**.

## Architecture

- `jobportal/jobportal/` — Spring Boot REST API (`com.luis.jobportal`)
  - Stateless JWT authentication (HMAC-SHA256 via Spring Security OAuth2 Resource Server)
  - Role-based access control (`JOB_SEEKER`, `RECRUITER`)
  - JPA/Hibernate entities (`User`, `Job`, `Application`) backed by MySQL
  - Dynamic search & filtering (`q`, `location`, `employmentType`, `workMode`, `experienceLevel`, pagination)
- `frontend/` — React + Vite SPA
  - Public job board with keyword & multi-facet search and pagination
  - Job Seeker workflow: browse roles, apply with cover letter/resume URL, track status, withdraw applications, update profile
  - Recruiter workflow: publish/edit/close/delete jobs, inspect candidate profiles & cover letters, update applicant hiring status
- `db/schema.sql` — MySQL DDL reference script
- `docker-compose.yml` — Optional local MySQL 8.4 container setup

## Running Locally

### 1. Start MySQL
Use your local MySQL server on `localhost:3306` (default credentials in `application.properties`: `root` / `root`, database `jobportal` auto-created), or start Docker MySQL:

```bash
docker compose up -d
```

You can override connection settings with environment variables: `MYSQL_HOST`, `MYSQL_PORT`, `MYSQL_DB`, `MYSQL_USER`, `MYSQL_PASSWORD`.

### 2. Start the Spring Boot Backend
```bash
cd jobportal/jobportal
./mvnw spring-boot:run
```
API runs at `http://localhost:8080`. On first launch against an empty database, `DataSeeder` creates sample demo accounts and open roles.

### 3. Start the React Frontend
```bash
cd frontend
npm install
npm run dev
```
Frontend runs at `http://localhost:5173` and proxies `/api` requests to `http://localhost:8080`.

## Demo Accounts (Seeded Automatically on Empty DB)
- **Job Seeker:** `seeker@demo.dev` / `Password123!`
- **Recruiter:** `recruiter@acme.dev` / `Password123!`

## Key REST Endpoints

| Method | Path | Access | Description |
| --- | --- | --- | --- |
| `POST` | `/api/auth/register` | Public | Register a Job Seeker or Recruiter |
| `POST` | `/api/auth/login` | Public | Authenticate and receive JWT |
| `GET` | `/api/auth/me` | Authenticated | Current user profile |
| `PUT` | `/api/users/me` | Authenticated | Update user profile |
| `GET` | `/api/jobs` | Public | Browse & filter open jobs (paginated) |
| `GET` | `/api/jobs/{id}` | Public | View job details |
| `GET` | `/api/jobs/my` | Recruiter | List recruiter's posted jobs |
| `POST` | `/api/jobs` | Recruiter | Publish a new job |
| `PUT` | `/api/jobs/{id}` | Recruiter (owner) | Edit job details |
| `PATCH` | `/api/jobs/{id}/status` | Recruiter (owner) | Open or close a job |
| `DELETE` | `/api/jobs/{id}` | Recruiter (owner) | Delete a job |
| `POST` | `/api/jobs/{jobId}/applications` | Job Seeker | Apply to an open job |
| `GET` | `/api/applications/me` | Job Seeker | View submitted applications |
| `DELETE` | `/api/applications/{id}` | Job Seeker (owner) | Withdraw application |
| `GET` | `/api/jobs/{jobId}/applications` | Recruiter (owner) | View applicants for a job |
| `PATCH` | `/api/applications/{id}/status` | Recruiter (owner) | Update applicant status |
