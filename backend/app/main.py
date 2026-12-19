from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.auth.api import router as auth_router
from app.auth.seed import seed_demo_user
from app.db import init_db
from app.repository.api import router as repository_router
from app.shared.job_store import recover_stale_scans


@asynccontextmanager
async def lifespan(app: FastAPI):
    init_db()
    recover_stale_scans()
    seed_demo_user()
    yield


app = FastAPI(
    title="Beacon",
    version="1.0.0",
    description="AI Powered Application Security Platform",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth_router)
app.include_router(repository_router)


@app.get("/")
async def root():
    return {"message": "Beacon Backend Running"}
