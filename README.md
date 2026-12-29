# OfferPath

OfferPath is a job application tracker built with Kotlin, Spring Boot, MySQL, and React. Save a posting, move it through the hiring process, and see which companies and sources make up your current pipeline.

- Create an account and manage your own applications.
- Drag a card between board columns or use the status menu to update it.
- Open Interviews to see applications currently at the interview stage.
- Compare current stages and sources in Analytics. Counts reflect the latest status of each application, not a history of transitions.

## Project structure

| Directory | What runs there |
| --- | --- |
| [backend-kotlin](backend-kotlin/README.md) | Spring Boot REST API with Spring Data JPA, MySQL, and JWT authentication |
| [frontend](frontend/README.md) | React 19 client with TypeScript, Vite, and Tailwind CSS |

## Local setup

Install JDK 21 or 25, Node.js 24 with npm, and MySQL. Set `JAVA_HOME` to your JDK directory. The backend includes a Maven wrapper. The commands below use PowerShell.

```powershell
git clone https://github.com/msjhenkar/lets-track.git
cd lets-track
```

### 1. Create a database

Run this in MySQL and give your local application account permission to create tables and read and write records in the new database.

```sql
CREATE DATABASE offerpath CHARACTER SET utf8mb4;
```

### 2. Start the Kotlin API

From the repository root, provide your MySQL credentials and generate a temporary signing key.

```powershell
cd backend-kotlin
$env:DB_URL = 'jdbc:mysql://localhost:3306/offerpath'
$env:DB_USER = Read-Host 'MySQL username'
$env:DB_PASSWORD = (Get-Credential -UserName $env:DB_USER -Message 'MySQL credentials').GetNetworkCredential().Password
$key = New-Object byte[] 32
[Security.Cryptography.RandomNumberGenerator]::Create().GetBytes($key)
$env:JWT_SECRET = [Convert]::ToBase64String($key)
$env:DB_INIT = 'always'
.\mvnw.cmd spring-boot:run
```

Use `DB_INIT=always` only on the first start with an empty database. Before restarting in the same terminal, run `$env:DB_INIT = 'never'`. By default, Hibernate validates the existing schema. See the [backend guide](backend-kotlin/README.md) for configuration and API details.

Changing `JWT_SECRET` invalidates existing tokens. Keep the signing key and database credentials on the server and out of version control.

### 3. Start the React client

In a second terminal at the repository root, run the following commands.

```powershell
cd frontend
npm ci
npm run dev
```

Open [OfferPath](http://127.0.0.1:5173) or the URL printed by Vite. Register, add a sample application, move it to **Interview**, and check that it appears in Interviews after refreshing.

Vite forwards `/api/*` requests to `http://127.0.0.1:8000` and removes the `/api` prefix. If you change `SERVER_PORT`, update [vite.config.ts](frontend/vite.config.ts) to match. For production, configure the same routing on the web server hosting the built client.

## Tests and builds

Run each command from the directory shown.

| Directory | Command | Result |
| --- | --- | --- |
| `backend-kotlin` | `.\mvnw.cmd test` | Runs API tests against in-memory H2 |
| `backend-kotlin` | `.\mvnw.cmd clean package` | Tests and builds the executable JAR in `target/` |
| `frontend` | `npm run build` | Type-checks the client and writes production assets to `dist/` |

On macOS or Linux, use `./mvnw` in place of `.\mvnw.cmd` and export the same environment variables in your shell.


## Original Python API

The [original FastAPI backend](backend-python/) uses SQLAlchemy and MySQL. The current React client targets the Kotlin API. To run the earlier API separately, set DATABASE_URL to a SQLAlchemy URL for a separate MySQL database and SECRET_KEY to a private JWT signing key. From backend-python, install dependencies with python -m pip install -r requirements.txt and start the API with python -m uvicorn app.main:app.
