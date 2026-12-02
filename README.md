# Task API 

A REST API built with FastAPI for managing tasks with priorities. Tasks can be created, updated, deleted and searched by different properties.

## Overview

- Managing Tasks (CRUD)
- Automatic reordering of task priorities when creating, updating or deleting tasks
- Input validation and HTTP status code handling
- Automated API tests with pytest
- Documentation with Swagger/OpenAPI

## Technologies 

- Python
- FastAPI
- SQLModel
- SQLite
- Git
- Docker

## Features

- Create Tasks
- Read Tasks
- Update Tasks
- Delete Tasks
- Search for Tasks by specific properties (title, priority)

## Run

```bash
pip install -r requirements.txt
python -m uvicorn main:app --reload
```

Open your browser:

```
http://127.0.0.1:8000/docs
```

to test the API using the Swagger UI.

## Frontend (React + TypeScript)

The frontend lives in `frontend/` and displays tasks from the API. Start the API
as described above, then open a second terminal and run:

```bash
cd frontend
pnpm install
pnpm dev
```

Open the frontend at `http://localhost:5173`. During development, Vite forwards
requests from `/api` to the FastAPI server at `http://127.0.0.1:8000`.
