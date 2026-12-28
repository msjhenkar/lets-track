# OfferPath API

Open pom.xml as a Maven project in IntelliJ. Use JDK 21 or 25 and set JAVA_HOME to the JDK directory. From backend-kotlin in PowerShell, run `.\mvnw.cmd clean package` to test and build the executable jar. Tests use in-memory H2 in MySQL mode.

## Persistence

Controllers use DTOs and services under src/main/kotlin/dev/offerpath. Spring Data JPA repositories load User and Application entities. Hibernate validates the schema on startup. Schema initialization stays off unless DB_INIT is set to always. Application.user maps the existing user_id foreign key without cascade deletion. The database stores uppercase status names and the API uses title case.

## Start locally

Choose a fresh MySQL database or a copy of your FastAPI database. Set DB_URL to its JDBC URL and supply your MySQL credentials. The following generates a temporary signing key for local use.

```powershell
$env:DB_URL = 'jdbc:mysql://localhost:3306/offerpath'
$env:DB_USER = 'offerpath'
$env:DB_PASSWORD = Read-Host 'Database password'
$key = New-Object byte[] 32
[Security.Cryptography.RandomNumberGenerator]::Create().GetBytes($key)
$env:JWT_SECRET = [Convert]::ToBase64String($key)
# Only for a fresh database, uncomment the next line to create tables.
# $env:DB_INIT = 'always'
.\mvnw.cmd spring-boot:run
```

The database must already exist. Schema initialization defaults to off. For deployment, store a stable random JWT_SECRET securely. Changing it invalidates tokens. Stop FastAPI before using port 8000 or set SERVER_PORT to 8080 for side-by-side checks.

## Check the migration

On a copy, log in with an existing Argon2 account and compare its application list with FastAPI. Check timestamps and status labels. Test an edit and verify the uppercase status in MySQL. Back up the original database before switching. Retire the old API at cutover because it permits unauthenticated access by application ID.

- POST /auth/register accepts name, email and password. POST /auth/login accepts email and password. Use access_token as a Bearer token for GET /auth/test-auth and all application requests. Tokens expire after 30 minutes.
- GET /applications lists your records. Add ?job_title=Developer for exact title filtering under the database collation.
- POST /applications and PUT /applications/{id} require company, job_title, location, job_url, source, job_description and status. Status accepts Applied, Screening, Interview, Offer, Rejected or Withdrawn.
- GET, PATCH and DELETE /applications/{id} return 404 for another user's record. PATCH ignores nulls and omitted fields.
- Validation errors use HTTP 422 with a short detail string. FastAPI's generated documentation routes are absent.

## Configured Windows workstation

From the project root, run `.\backend-kotlin\run-local.ps1` to start against job_tracker. The script loads the connection and signing key from %LOCALAPPDATA%\OfferPath\mysql.xml, encrypted for this Windows user on this computer. Set JAVA_HOME to your JDK if needed.

Run `.\backend-kotlin\run-local.ps1 -Verify` for an explicit MySQL check. This compares profiles and applications using test-only tokens in a read-only transaction. It compares API responses with direct SQL reads without inserting test records. Regular Maven tests use H2.

## Frontend

After starting Spring Boot, open http://localhost:8000/tracker/ (adjust the port if configured). The HTML, CSS and JavaScript live in src/main/resources/static/tracker and require no Node build. Sign in with your existing account or register. The bearer token is stored in sessionStorage for this tab. Select any application to edit or delete it.
