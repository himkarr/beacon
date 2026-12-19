import os
from pathlib import Path

from sqlalchemy import create_engine
from sqlalchemy.orm import DeclarativeBase, sessionmaker

# Store the SQLite file next to the backend package so it doesn't depend on
# the directory uvicorn happens to be started from.
DB_PATH = Path(__file__).resolve().parents[1] / "beacon.db"
DATABASE_URL = os.getenv("DATABASE_URL", f"sqlite:///{DB_PATH}")

engine = create_engine(
    DATABASE_URL,
    connect_args={"check_same_thread": False} if DATABASE_URL.startswith("sqlite") else {},
)

SessionLocal = sessionmaker(bind=engine, autoflush=False, expire_on_commit=False)


class Base(DeclarativeBase):
    pass


def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


def init_db() -> None:
    # Importing the models registers them on Base.metadata.
    from app.models import scan, user  # noqa: F401

    Base.metadata.create_all(bind=engine)
    _add_missing_columns()


def _add_missing_columns() -> None:
    """Tiny SQLite-only migration for databases created before Phase 2.

    A real deployment should use Alembic. For a local project this keeps the
    upgrade path from Phase 1 to Phase 2 painless.
    """
    if not DATABASE_URL.startswith("sqlite"):
        return

    with engine.begin() as conn:
        columns = {row[1] for row in conn.exec_driver_sql("PRAGMA table_info(scans)")}
        if columns and "user_id" not in columns:
            conn.exec_driver_sql(
                "ALTER TABLE scans ADD COLUMN user_id VARCHAR(36) REFERENCES users(id)"
            )
