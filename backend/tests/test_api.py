import pytest


def add_org(client, name="Acme"):
    response = client.post("/api/organizations", json={"name": name})
    assert response.status_code == 201
    return response.json()


def error_fields(response):
    return [error["loc"][-1] for error in response.json()["detail"]]


# Validation


@pytest.mark.parametrize("path", ["/api/organizations", "/api/contacts", "/api/deals"])
def test_missing_name_is_rejected(client, path):
    response = client.post(path, json={})
    assert response.status_code == 422
    assert "name" in error_fields(response)


@pytest.mark.parametrize("path", ["/api/organizations", "/api/contacts", "/api/deals"])
def test_blank_name_is_rejected(client, path):
    response = client.post(path, json={"name": "   "})
    assert response.status_code == 422
    assert "name" in error_fields(response)


def test_contact_with_bad_email_is_rejected(client):
    response = client.post(
        "/api/contacts", json={"name": "Ann", "email": "not-an-email", "status": "Lead"}
    )
    assert response.status_code == 422
    assert error_fields(response) == ["email"]


def test_deal_with_negative_value_is_rejected(client):
    org = add_org(client)
    response = client.post(
        "/api/deals",
        json={
            "name": "Big one",
            "organization_id": org["id"],
            "stage": "New",
            "value": -1,
            "close_date": "2026-06-01",
        },
    )
    assert response.status_code == 422
    assert error_fields(response) == ["value"]


def test_deal_with_unknown_stage_is_rejected(client):
    org = add_org(client)
    response = client.post(
        "/api/deals",
        json={
            "name": "Big one",
            "organization_id": org["id"],
            "stage": "Maybe",
            "value": 10,
            "close_date": "2026-06-01",
        },
    )
    assert response.status_code == 422
    assert error_fields(response) == ["stage"]


def test_unknown_organization_is_rejected(client):
    response = client.post(
        "/api/contacts",
        json={"name": "Ann", "email": "ann@example.com", "organization_id": 999, "status": "Lead"},
    )
    assert response.status_code == 422
    assert error_fields(response) == ["organization_id"]


# Lists


def test_organizations_newest_first(client):
    add_org(client, "First")
    add_org(client, "Second")
    names = [o["name"] for o in client.get("/api/organizations").json()]
    assert names == ["Second", "First"]


def test_contacts_newest_first_with_organization_name(client):
    org = add_org(client, "Acme")
    client.post(
        "/api/contacts",
        json={"name": "Ann", "email": "ann@example.com", "organization_id": org["id"], "status": "Lead"},
    )
    created = client.post(
        "/api/contacts", json={"name": "Bob", "email": "bob@example.com", "status": "Customer"}
    )
    assert created.status_code == 201
    assert created.json()["organization_name"] is None

    contacts = client.get("/api/contacts").json()
    assert [c["name"] for c in contacts] == ["Bob", "Ann"]
    assert contacts[1]["organization_name"] == "Acme"


def test_deals_newest_first_with_organization_name(client):
    org = add_org(client, "Acme")
    for name in ["Old deal", "New deal"]:
        response = client.post(
            "/api/deals",
            json={
                "name": name,
                "organization_id": org["id"],
                "stage": "Negotiation",
                "value": 12000,
                "close_date": "2026-06-01",
            },
        )
        assert response.status_code == 201
        assert response.json()["organization_name"] == "Acme"

    deals = client.get("/api/deals").json()
    assert [d["name"] for d in deals] == ["New deal", "Old deal"]
    assert deals[0]["value"] == 12000
    assert deals[0]["close_date"] == "2026-06-01"


def test_adding_an_open_deal_raises_the_pipeline(client):
    before = client.get("/api/dashboard").json()["open_pipeline_value"]
    org = add_org(client)
    client.post(
        "/api/deals",
        json={
            "name": "Deal",
            "organization_id": org["id"],
            "stage": "Proposal",
            "value": 2500,
            "close_date": "2026-06-01",
        },
    )
    after = client.get("/api/dashboard").json()
    assert after["open_pipeline_value"] == before + 2500
    assert after["open_deal_count"] == 1


def test_root_redirects_to_api_docs(client):
    response = client.get("/", follow_redirects=False)
    assert response.status_code == 307
    assert response.headers["location"] == "/docs"
