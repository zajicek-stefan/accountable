import pytest
from fastapi.testclient import TestClient

from backend.app.db import create_tables, make_engine
from backend.app.main import create_app


@pytest.fixture
def db_file(tmp_path, monkeypatch):
    """A temporary database, also set as ACCOUNTABLE_DB so nothing touches the real one."""
    path = tmp_path / "test.db"
    monkeypatch.setenv("ACCOUNTABLE_DB", str(path))
    return path


@pytest.fixture
def engine(db_file):
    engine = make_engine(db_file)
    create_tables(engine)
    yield engine
    engine.dispose()


@pytest.fixture
def client(db_file):
    """An API client on an empty database (no sample data)."""
    with TestClient(create_app(db_file, seed_if_new=False)) as client:
        yield client
