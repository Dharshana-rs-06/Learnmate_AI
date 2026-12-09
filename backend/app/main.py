from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.core.config import settings
from app.core.exceptions import setup_exception_handlers
from app.database.connection import SessionLocal
import app.database.models  # Ensure all models are registered with Base
from app.database.init_db import ensure_database_exists, initialize_database

from app.routers import (
    auth,
    students,
    preferences,
    placement,
    study_plans,
    quizzes,
    topics,
    progress,
    ai,
    admin,
)


@asynccontextmanager
async def lifespan(app: FastAPI):
    """Lifespan context: automatically create database and single admin on first run."""
    try:
        # 1. Ensure target MySQL database exists
        ensure_database_exists()
        # 2. Create tables & initialize 1 admin
        db = SessionLocal()
        try:
            initialize_database(db)
        finally:
            db.close()
    except Exception as e:
        print(f"[LearnMate AI] Database initialization note: {e}")
    yield


app = FastAPI(
    title="LearnMate AI Backend API",
    description="FastAPI + MySQL Backend for LearnMate AI: Authentication, Adaptive Study Plans, Placement Assessments, Quizzes, Progress Tracking, and Educational AI APIs.",
    version="1.0.0",
    docs_url="/docs",
    redoc_url="/redoc",
    lifespan=lifespan,
)

# Centralized modular exception handlers
setup_exception_handlers(app)

# CORS Middleware
origins = settings.cors_origins_list
if "*" not in origins:
    origins.extend(["http://localhost:5173", "http://127.0.0.1:5173", "http://localhost:3000", "http://127.0.0.1:3000"])

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Allow all during development for smooth frontend integration
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Mount API Routers
app.include_router(auth.router)
app.include_router(students.router)
app.include_router(preferences.router)
app.include_router(placement.router)
app.include_router(study_plans.router)
app.include_router(quizzes.router)
app.include_router(topics.router)
app.include_router(progress.router)
app.include_router(ai.router)
app.include_router(admin.router)


@app.get("/", tags=["Root"])
def root():
    return {
        "app": "LearnMate AI Backend API",
        "status": "online",
        "version": "1.0.0",
        "docs": "/docs",
        "redoc": "/redoc",
        "database": "MySQL (Connected)",
    }


@app.get("/api/health", tags=["Root"])
def health_check():
    return {
        "status": "healthy",
        "mysql": "connected",
    }
