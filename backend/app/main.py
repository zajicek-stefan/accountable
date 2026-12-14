"""The FastAPI app and its /api routes."""

from contextlib import asynccontextmanager
from datetime import date, datetime
from pathlib import Path

from fastapi import Depends, FastAPI, HTTPException, Request
from fastapi.responses import RedirectResponse
from sqlalchemy import Engine, exists, insert, select

from . import schemas
from .dashboard import compute_dashboard
from .db import contacts, create_tables, deals, is_empty, make_engine, organizations
from .seed import seed


def create_app(db_file: str | Path | None = None, seed_if_new: bool = True) -> FastAPI:
    @asynccontextmanager
    async def lifespan(app: FastAPI):
        engine = make_engine(db_file)
        create_tables(engine)
        if seed_if_new and is_empty(engine):
            seed(engine)
        app.state.engine = engine
        yield
        engine.dispose()

    app = FastAPI(title="Accountable", lifespan=lifespan)

    def get_engine(request: Request) -> Engine:
        return request.app.state.engine

    def organization_not_found() -> HTTPException:
        return HTTPException(
            status_code=422,
            detail=[
                {
                    "type": "value_error",
                    "loc": ["body", "organization_id"],
                    "msg": "Organization not found",
                }
            ],
        )

    def check_organization(conn, organization_id: int | None) -> None:
        if organization_id is None:
            return
        found = conn.execute(select(exists().where(organizations.c.id == organization_id))).scalar()
        if not found:
            raise organization_not_found()

    newest_first = lambda table: (table.c.created_at.desc(), table.c.id.desc())  # noqa: E731

    contact_query = select(
        contacts, organizations.c.name.label("organization_name")
    ).select_from(contacts.outerjoin(organizations))
    deal_query = select(deals, organizations.c.name.label("organization_name")).select_from(
        deals.join(organizations)
    )

    @app.get("/", include_in_schema=False)
    def root():
        # The backend has no pages of its own; send visitors to the API docs.
        return RedirectResponse("/docs")

    # Organizations

    @app.get("/api/organizations", response_model=list[schemas.Organization])
    def list_organizations(engine: Engine = Depends(get_engine)):
        with engine.connect() as conn:
            rows = conn.execute(select(organizations).order_by(*newest_first(organizations)))
            return [row._mapping for row in rows]

    @app.post("/api/organizations", response_model=schemas.Organization, status_code=201)
    def create_organization(body: schemas.OrganizationIn, engine: Engine = Depends(get_engine)):
        with engine.begin() as conn:
            new_id = conn.execute(
                insert(organizations).values(**body.model_dump(), created_at=datetime.now())
            ).inserted_primary_key[0]
            return conn.execute(select(organizations).where(organizations.c.id == new_id)).one()._mapping

    # Contacts

    @app.get("/api/contacts", response_model=list[schemas.Contact])
    def list_contacts(engine: Engine = Depends(get_engine)):
        with engine.connect() as conn:
            rows = conn.execute(contact_query.order_by(*newest_first(contacts)))
            return [row._mapping for row in rows]

    @app.post("/api/contacts", response_model=schemas.Contact, status_code=201)
    def create_contact(body: schemas.ContactIn, engine: Engine = Depends(get_engine)):
        with engine.begin() as conn:
            check_organization(conn, body.organization_id)
            new_id = conn.execute(
                insert(contacts).values(**body.model_dump(), created_at=datetime.now())
            ).inserted_primary_key[0]
            return conn.execute(contact_query.where(contacts.c.id == new_id)).one()._mapping

    # Deals

    @app.get("/api/deals", response_model=list[schemas.Deal])
    def list_deals(engine: Engine = Depends(get_engine)):
        with engine.connect() as conn:
            rows = conn.execute(deal_query.order_by(*newest_first(deals)))
            return [row._mapping for row in rows]

    @app.post("/api/deals", response_model=schemas.Deal, status_code=201)
    def create_deal(body: schemas.DealIn, engine: Engine = Depends(get_engine)):
        with engine.begin() as conn:
            check_organization(conn, body.organization_id)
            new_id = conn.execute(
                insert(deals).values(**body.model_dump(), created_at=datetime.now())
            ).inserted_primary_key[0]
            return conn.execute(deal_query.where(deals.c.id == new_id)).one()._mapping

    # Dashboard

    @app.get("/api/dashboard", response_model=schemas.Dashboard)
    def get_dashboard(engine: Engine = Depends(get_engine)):
        with engine.connect() as conn:
            rows = conn.execute(select(deals.c.stage, deals.c.value, deals.c.close_date)).all()
        return compute_dashboard(rows, date.today())

    return app


app = create_app()
