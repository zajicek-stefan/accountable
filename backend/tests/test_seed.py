from collections import Counter
from datetime import date

from fastapi.testclient import TestClient
from sqlalchemy import func, select

from backend.app.dashboard import last_six_months
from backend.app.db import CONTACT_STATUSES, DEAL_STAGES, contacts, deals, organizations
from backend.app.main import create_app
from backend.app.seed import reset, seed

TODAY = date(2026, 1, 20)


def count(engine, table):
    with engine.connect() as conn:
        return conn.execute(select(func.count()).select_from(table)).scalar_one()


def test_seed_counts(engine):
    seed(engine, TODAY)
    assert count(engine, organizations) == 10
    assert count(engine, contacts) == 20
    assert count(engine, deals) == 20


def test_seed_covers_every_status_and_stage(engine):
    seed(engine, TODAY)
    with engine.connect() as conn:
        statuses = {row.status for row in conn.execute(select(contacts.c.status))}
        stages = {row.stage for row in conn.execute(select(deals.c.stage))}
    assert statuses == set(CONTACT_STATUSES)
    assert stages == set(DEAL_STAGES)


def test_seed_has_a_won_deal_in_each_of_the_last_six_months(engine):
    seed(engine, TODAY)
    with engine.connect() as conn:
        won = conn.execute(select(deals.c.close_date).where(deals.c.stage == "Won")).all()
    months = Counter((row.close_date.year, row.close_date.month) for row in won)
    for month in last_six_months(TODAY):
        assert months[month] >= 1, month
    assert all(row.close_date <= TODAY for row in won)


def test_reset_replaces_existing_data(engine):
    seed(engine, TODAY)
    reset(engine, TODAY)
    assert count(engine, organizations) == 10
    assert count(engine, deals) == 20


def test_app_seeds_a_new_database_once(db_file):
    with TestClient(create_app(db_file)) as client:
        assert len(client.get("/api/organizations").json()) == 10
        dashboard = client.get("/api/dashboard").json()
        assert dashboard["open_deal_count"] == 12
        assert all(month["value"] > 0 for month in dashboard["won_by_month"])
    with TestClient(create_app(db_file)) as client:
        assert len(client.get("/api/organizations").json()) == 10
