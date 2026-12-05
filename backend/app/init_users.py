import logging
from sqlalchemy import select
from sqlalchemy.orm import Session
from .config import DATA
from .models import User
from .security import hash_password

logger = logging.getLogger("moonlight.users")

DEFAULT_ACCOUNTS = [
    ("master", "419811@", "master"),
    ("admin", "123456", "admin"),
    ("client", "09876", "client"),
]

LEGACY_EXTRA_ACCOUNTS = ["client1", "client2", "client3"]

def init_system_users(db: Session):
    """Guarantees that the 3 core logins (master, admin, client) exist with verified roles & passwords."""
    sync_marker = DATA / ".credentials_sync_v3_done"
    force_password_sync = not sync_marker.exists()

    for username, password, role in DEFAULT_ACCOUNTS:
        user = db.scalar(select(User).where(User.username == username))
        if not user:
            user = User(
                username=username,
                password_hash=hash_password(password),
                role=role,
                is_active=True
            )
            db.add(user)
            logger.info("Initialized system account: %s (role=%s)", username, role)
        else:
            changed = False
            if user.role != role or not user.is_active:
                user.role = role
                user.is_active = True
                changed = True
            if force_password_sync:
                user.password_hash = hash_password(password)
                changed = True
            if changed:
                logger.info("Synchronized system account: %s (role=%s)", username, role)

    if force_password_sync:
        for legacy_username in LEGACY_EXTRA_ACCOUNTS:
            legacy = db.scalar(select(User).where(User.username == legacy_username))
            if legacy:
                db.delete(legacy)
        db.commit()
        sync_marker.touch(exist_ok=True)
    else:
        db.commit()

