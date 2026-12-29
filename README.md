# OfferPath

OfferPath is a job application tracker built with Python, FastAPI, MySQL, and React. Save a posting, move it through the hiring process, and see which companies and sources make up your current pipeline.

- Create an account and manage your own applications.
- Drag a card between board columns or use the status menu to update it.
- Open Interviews to see applications currently at the interview stage.
- Compare current stages and sources in Analytics. Counts reflect the latest status of each application, not a history of transitions.

## Local setup

### FastAPI backend

Create an empty MySQL database. In your shell, set DATABASE_URL to a SQLAlchemy connection URL using the mysql+pymysql driver and SECRET_KEY to a private random JWT signing key. Keep both values out of Git.

From the repository root, activate a Python virtual environment and run the following commands.

```sh
cd backend-python
python -m pip install -r requirements.txt
python -m uvicorn app.main:app --reload
```

The API creates missing tables on startup. Open [Swagger UI](http://127.0.0.1:8000/docs) to inspect the endpoints.

### React frontend

Follow the [frontend setup instructions](frontend/README.md) in a second terminal. The development proxy expects the API on port 8000.
