# OfferPath

OfferPath tracks job applications from the first submission through interviews and offers. The FastAPI service stores applications in MySQL. A separate Chrome extension previews job details from the current tab.

## Run the API locally

You need Python 3.14, MySQL, and Git. From a terminal, clone the repository and install the backend dependencies.

```sh
git clone https://github.com/msjhenkar/lets-track.git
cd lets-track/backend
python -m venv .venv
```

Activate the environment with `.venv\Scripts\Activate.ps1` in PowerShell or `source .venv/bin/activate` in Bash, then run `python -m pip install -r requirements.txt`.

In a MySQL session, create the database.

```sql
CREATE DATABASE IF NOT EXISTS job_tracker CHARACTER SET utf8mb4;
```

Use a local MySQL account with permission to create tables and read and write records in this database. Configure these values in your local checkout.

| File relative to `backend/` | Setting | Value |
| --- | --- | --- |
| `app/database/connection.py` | `DATABASE_URL` | `mysql+pymysql://USER:PASSWORD@localhost:3306/job_tracker` |
| `app/utils/security.py` | `SECRET_KEY` | A fresh key generated with `python -c "import secrets; print(secrets.token_urlsafe(32))"` |

Keep local credentials out of commits. The current code reads these settings directly from Python files.

Start the server from `backend/`. SQLAlchemy creates missing tables on startup.

```sh
python -m uvicorn app.main:app --reload
```

Open [the API root](http://127.0.0.1:8000/) to check that the server responds, then open [Swagger UI](http://127.0.0.1:8000/docs) to try the endpoints.

## Track your first application

1. Use `POST /auth/register` with a name, email, and password of 8–128 characters.
2. Send the same email and password to `POST /auth/login`. Copy the returned `access_token`.
3. In Swagger UI, select **Authorize** and paste the token. For other HTTP clients, send `Authorization: Bearer <access_token>`.
4. Use `POST /applications` with the following example and note the returned `id`.

```json
{
  "company": "Example Labs",
  "job_title": "Backend Engineer",
  "location": "Remote",
  "job_url": "https://example.com/jobs/42",
  "source": "Company careers page",
  "job_description": "Build and maintain Python APIs.",
  "status": "Applied"
}
```

Call `GET /applications` to see your list. When you schedule an interview, send `{"status": "Interview"}` to `PATCH /applications/{id}`, replacing `{id}` with the saved ID.

Supported statuses are `Applied`, `Screening`, `Interview`, `Offer`, `Rejected`, and `Withdrawn`.

> **Local development only.** Creating and listing applications requires authentication. The individual record routes for reading, updating, and deleting applications lack ownership checks. Keep the API private and use sample data until those checks are in place.

## Try the Chrome extension

1. Open `chrome://extensions` and enable **Developer mode**.
2. Select **Load unpacked** and choose [backend/extension](backend/extension).
3. Open or refresh a job posting and click **Job Tracker** in the extensions menu.

The popup shows the job title, company, location, and URL. Detection depends on the site's HTML. Missing fields appear as **Not detected**. The popup only previews details, so use the API to save an application.
