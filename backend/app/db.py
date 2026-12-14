"""Database engine and the three tables, using SQLAlchemy Core."""

import os
from pathlib import Path

from sqlalchemy import (
    Column,
    Date,
    DateTime,
    Engine,
    ForeignKey,
    Integer,
    MetaData,
    String,
    Table,
    create_engine,
    event,
    func,
    select,
)

REPO_ROOT = Path(__file__).resolve().parents[2]
DEFAULT_DB_PATH = REPO_ROOT / "accountable.db"

CONTACT_STATUSES = ("Lead", "Qualified", "Customer")
DEAL_STAGES = ("New", "Qualified", "Proposal", "Negotiation", "Won", "Lost")
OPEN_STAGES = ("New", "Qualified", "Proposal", "Negotiation")

metadata = MetaData()

organizations = Table(
    "organizations",
    metadata,
    Column("id", Integer, primary_key=True),
    Column("name", String, nullable=False),
    Column("industry", String),
    Column("website", String),
    Column("created_at", DateTime, nullable=False),
)

contacts = Table(
    "contacts",
    metadata,
    Column("id", Integer, primary_key=True),
    Column("name", String, nullable=False),
    Column("email", String, nullable=False),
    Column("organization_id", Integer, ForeignKey("organizations.id")),
    Column("status", String, nullable=False),
    Column("created_at", DateTime, nullable=False),
)

deals = Table(
    "deals",
    metadata,
    Column("id", Integer, primary_key=True),
    Column("name", String, nullable=False),
    Column("organization_id", Integer, ForeignKey("organizations.id"), nullable=False),
    Column("stage", String, nullable=False),
    Column("value", Integer, nullable=False),
    Column("close_date", Date, nullable=False),
    Column("created_at", DateTime, nullable=False),
)


def db_path() -> Path:
    """The database file: ACCOUNTABLE_DB if set, otherwise accountable.db at the repo root."""
    return Path(os.environ.get("ACCOUNTABLE_DB") or DEFAULT_DB_PATH).resolve()


def make_engine(path: str | Path | None = None) -> Engine:
    engine = create_engine(f"sqlite:///{Path(path or db_path())}")

    @event.listens_for(engine, "connect")
    def _enable_foreign_keys(dbapi_connection, _record):
        dbapi_connection.execute("PRAGMA foreign_keys = ON")

    return engine


def create_tables(engine: Engine) -> None:
    metadata.create_all(engine)


def is_empty(engine: Engine) -> bool:
    with engine.connect() as conn:
        return conn.execute(select(func.count()).select_from(organizations)).scalar_one() == 0
