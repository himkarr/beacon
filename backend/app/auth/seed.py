import logging

from sqlalchemy import select

from app.auth.security import hash_password
from app.core.config import settings
from app.db import SessionLocal
from app.models.user import User

logger = logging.getLogger(__name__)

DEMO_EMAIL = "demo@beacon.local"
DEMO_PASSWORD = "demo1234"


def seed_demo_user() -> None:
    """Create a known account so reviewers can log in without registering."""
    if not settings.seed_demo_account:
        return

    with SessionLocal() as db:
        if db.scalar(select(User).where(User.email == DEMO_EMAIL)) is not None:
            return

        db.add(User(email=DEMO_EMAIL, password_hash=hash_password(DEMO_PASSWORD)))
        db.commit()
        logger.info("Seeded demo account %s", DEMO_EMAIL)
