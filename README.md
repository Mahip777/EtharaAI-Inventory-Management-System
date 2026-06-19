# Ethara AI Inventory Management System

A full-stack inventory and order management application with a FastAPI backend, PostgreSQL database, and React/Vite frontend.

## Tech Stack

- Backend: FastAPI, SQLAlchemy, Pydantic, PostgreSQL
- Frontend: React, Vite, Axios
- Containerization: Docker, Docker Compose
- Deployment: Render for backend, Vercel for frontend

## Project Structure

```text
backend/      FastAPI backend
frontend/     React/Vite frontend
docker-compose.yml
.env.example
```

## Local Setup With Docker

Create a `.env` file in the project root:

```env
POSTGRES_DB=inventory_db
POSTGRES_USER=inventory_user
POSTGRES_PASSWORD=your_password
DATABASE_URL=postgresql://inventory_user:your_password@db:5432/inventory_db
VITE_API_URL=http://localhost:8000
```

Build and start the app:

```bash
docker compose up -d --build
```

Open the app:

```text
Frontend: http://localhost:3000
Backend API: http://localhost:8000
API Docs: http://localhost:8000/docs
Health Check: http://localhost:8000/health
```

Stop the app:

```bash
docker compose down
```

Reset local database data:

```bash
docker compose down -v
```

## Local Frontend Setup

```bash
cd frontend
npm install
npm run dev
```

The frontend runs on:

```text
http://localhost:5173
```

## Local Backend Setup

Create and activate a Python virtual environment, then install dependencies:

```bash
cd backend
pip install -r requirements.txt
```

Set `DATABASE_URL`, then run:

```bash
uvicorn app.main:app --reload
```

The backend runs on:

```text
http://localhost:8000
```

## Docker Hub Backend Image

Build the backend image:

```bash
docker build -t <dockerhub-username>/inventory-backend:latest ./backend
```

Push the backend image:

```bash
docker push <dockerhub-username>/inventory-backend:latest
```

## Backend Deployment On Render

1. Push the backend Docker image to Docker Hub.
2. Create a PostgreSQL database on Render or another hosted Postgres provider.
3. Create a new Render Web Service.
4. Select existing Docker image.
5. Use this image:

```text
docker.io/<dockerhub-username>/inventory-backend:latest
```

6. Add environment variable:

```env
DATABASE_URL=<production-postgres-url>
```

7. Leave the Docker command blank if using the included backend Dockerfile.
8. Set health check path:

```text
/health
```

9. Deploy and verify:

```text
https://<render-backend-url>/health
https://<render-backend-url>/docs
```

## Frontend Deployment On Vercel

1. Import the GitHub repository into Vercel.
2. Configure the project:

```text
Framework Preset: Vite
Root Directory: frontend
Install Command: npm install
Build Command: npm run build
Output Directory: dist
```

3. Add environment variable:

```env
VITE_API_URL=https://<render-backend-url>
```

4. Deploy.
5. Verify the live frontend can load data from the backend.

## API Endpoints

```text
GET    /health
GET    /products
POST   /products
GET    /customers
POST   /customers
GET    /orders
POST   /orders
```

Full interactive API documentation is available at:

```text
/docs
```

## Submission Checklist

Submit the following:

```text
GitHub repository link:
Docker Hub backend image link:
Live frontend deployment URL:
Live backend API URL:
```

## Notes

- Do not commit `.env` files.
- Use `VITE_API_URL` for the frontend backend URL.
- If a Vercel environment variable changes, redeploy the frontend.
- If backend code or Dockerfile changes, rebuild and push the Docker image again.
