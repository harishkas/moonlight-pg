import logging
from pathlib import Path
from sqlalchemy.orm import Session

logger = logging.getLogger("moonlight.seed")
SEED_MARKER = Path(__file__).resolve().parent.parent / "data" / ".seeded"

def seed_initial_data(db: Session):
    """
    Clean zero baseline: Moon Light PG starts with 0 rooms, 0 beds, and 0 tenants.
    Master Control has sole authority to add and manage rooms, beds, and tenants.
    """
    try:
        SEED_MARKER.touch(exist_ok=True)
    except Exception:
        pass
    return
