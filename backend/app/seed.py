"""Sample data, with dates relative to today.

Run `python -m backend.app.seed` (or `npm run seed`) to reset the database named by
ACCOUNTABLE_DB (default: accountable.db at the repo root) to this data.
"""

from datetime import date, datetime, timedelta

from sqlalchemy import Engine, insert

from .dashboard import last_six_months
from .db import contacts, create_tables, db_path, deals, make_engine, metadata, organizations

ORGANIZATIONS = [
    ("Northwind Traders", "Wholesale", "northwind.example.com"),
    ("Bluefin Analytics", "Software", "bluefin.example.com"),
    ("Harbor & Pine", "Architecture", "harborpine.example.com"),
    ("Cobalt Freight", "Logistics", "cobaltfreight.example.com"),
    ("Meridian Health", "Healthcare", "meridianhealth.example.com"),
    ("Saltmarsh Coffee", "Food and drink", "saltmarsh.example.com"),
    ("Juniper Legal", "Legal services", None),
    ("Kestrel Robotics", "Manufacturing", "kestrel.example.com"),
    ("Lumen Studio", "Design", "lumenstudio.example.com"),
    ("Oakridge Schools", None, "oakridge.example.org"),
]

# (name, email, organization index or None, status)
CONTACTS = [
    ("Ava Thompson", "ava@northwind.example.com", 0, "Customer"),
    ("Liam Chen", "liam@northwind.example.com", 0, "Qualified"),
    ("Sofia Rossi", "sofia@bluefin.example.com", 1, "Customer"),
    ("Noah Patel", "noah@bluefin.example.com", 1, "Lead"),
    ("Mia Okafor", "mia@harborpine.example.com", 2, "Qualified"),
    ("Ethan Walsh", "ethan@cobaltfreight.example.com", 3, "Customer"),
    ("Isla Novak", "isla@cobaltfreight.example.com", 3, "Lead"),
    ("Lucas Ferreira", "lucas@meridianhealth.example.com", 4, "Qualified"),
    ("Amara Mensah", "amara@meridianhealth.example.com", 4, "Customer"),
    ("Oliver Kim", "oliver@saltmarsh.example.com", 5, "Lead"),
    ("Chloe Martin", "chloe@saltmarsh.example.com", 5, "Customer"),
    ("Mateo Garcia", "mateo@juniperlegal.example.com", 6, "Qualified"),
    ("Hana Sato", "hana@kestrel.example.com", 7, "Customer"),
    ("Jack O'Brien", "jack@kestrel.example.com", 7, "Lead"),
    ("Zara Ahmed", "zara@lumenstudio.example.com", 8, "Qualified"),
    ("Leo Schmidt", "leo@lumenstudio.example.com", 8, "Lead"),
    ("Grace Liu", "grace@oakridge.example.org", 9, "Customer"),
    ("Samuel Adeyemi", "samuel@oakridge.example.org", 9, "Qualified"),
    ("Freya Larsen", "freya@example.com", None, "Lead"),
    ("Daniel Cohen", "daniel@example.com", None, "Lead"),
]

# Open and Lost deals: (name, organization index, stage, value, days from today to close)
OTHER_DEALS = [
    ("Warehouse scanners", 0, "New", 12000, 75),
    ("Clinic scheduling pilot", 4, "New", 8500, 90),
    ("Studio rebrand", 8, "New", 6000, 60),
    ("Data platform upgrade", 1, "Qualified", 32000, 55),
    ("Fleet tracking", 3, "Qualified", 18500, 45),
    ("Campus Wi-Fi", 9, "Qualified", 14000, 70),
    ("Office fit-out design", 2, "Proposal", 27000, 35),
    ("Robot arm service plan", 7, "Proposal", 21000, 40),
    ("Wholesale bean contract", 5, "Proposal", 9500, 30),
    ("Analytics seats renewal", 1, "Negotiation", 48500, 14),
    ("Records system", 6, "Negotiation", 16000, 21),
    ("Cold chain expansion", 3, "Negotiation", 24000, 10),
    ("Cafe POS refresh", 5, "Lost", 7000, -40),
    ("Legal research tools", 6, "Lost", 11000, -75),
]

# Won deals, one closed in each of the last six months, oldest first: (name, organization index, value)
WON_DEALS = [
    ("Spring stock order", 0, 15000),
    ("Dashboard build", 1, 22000),
    ("Library extension plans", 2, 19500),
    ("Route optimisation", 3, 26000),
    ("Patient portal", 4, 31000),
    ("Factory line audit", 7, 17500),
]


def seed(engine: Engine, today: date | None = None) -> None:
    """Insert the sample data into empty tables."""
    today = today or date.today()
    now = datetime.combine(today, datetime.now().time())

    # Spread created_at over the past weeks so "newest first" has a clear order.
    def created(minutes_ago: int) -> datetime:
        return now - timedelta(minutes=minutes_ago)

    with engine.begin() as conn:
        org_ids = []
        for i, (name, industry, website) in enumerate(ORGANIZATIONS):
            result = conn.execute(
                insert(organizations).values(
                    name=name,
                    industry=industry,
                    website=website,
                    created_at=created((len(ORGANIZATIONS) - i) * 60 * 24 * 3),
                )
            )
            org_ids.append(result.inserted_primary_key[0])

        conn.execute(
            insert(contacts),
            [
                {
                    "name": name,
                    "email": email,
                    "organization_id": None if org is None else org_ids[org],
                    "status": status,
                    "created_at": created((len(CONTACTS) - i) * 60 * 24),
                }
                for i, (name, email, org, status) in enumerate(CONTACTS)
            ],
        )

        deal_rows = []
        for (year, month), (name, org, value) in zip(last_six_months(today), WON_DEALS):
            close = today if (year, month) == (today.year, today.month) else date(year, month, 15)
            deal_rows.append((name, org, "Won", value, close))
        # Lost deals first and open deals last, so the newest deals listed are open ones.
        for name, org, stage, value, days in sorted(OTHER_DEALS, key=lambda d: d[2] != "Lost"):
            deal_rows.append((name, org, stage, value, today + timedelta(days=days)))

        conn.execute(
            insert(deals),
            [
                {
                    "name": name,
                    "organization_id": org_ids[org],
                    "stage": stage,
                    "value": value,
                    "close_date": close,
                    "created_at": created((len(deal_rows) - i) * 60 * 12),
                }
                for i, (name, org, stage, value, close) in enumerate(deal_rows)
            ],
        )


def reset(engine: Engine, today: date | None = None) -> None:
    """Drop everything and refill with the sample data."""
    metadata.drop_all(engine)
    create_tables(engine)
    seed(engine, today)


def main() -> None:
    path = db_path()
    engine = make_engine(path)
    reset(engine)
    engine.dispose()
    print(f"Seeded {path} with sample data.")


if __name__ == "__main__":
    main()
