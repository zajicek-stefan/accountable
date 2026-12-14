from datetime import date
from types import SimpleNamespace

from backend.app.dashboard import compute_dashboard, last_six_months

TODAY = date(2026, 3, 10)


def deal(stage, value, close_date):
    return SimpleNamespace(stage=stage, value=value, close_date=close_date)


DEALS = [
    deal("New", 1000, date(2026, 5, 1)),
    deal("New", 500, date(2026, 6, 1)),
    deal("Qualified", 2000, date(2026, 4, 1)),
    deal("Proposal", 3000, date(2026, 4, 15)),
    deal("Negotiation", 4000, date(2026, 3, 30)),
    deal("Won", 7000, date(2026, 3, 2)),  # this month
    deal("Won", 800, date(2026, 3, 9)),  # this month
    deal("Won", 6000, date(2026, 1, 20)),
    deal("Won", 5000, date(2025, 10, 5)),  # oldest month shown
    deal("Won", 9999, date(2025, 9, 30)),  # just outside the six months
    deal("Won", 4444, date(2025, 3, 10)),  # same month, a year earlier
    deal("Lost", 50000, date(2026, 3, 5)),
]


def test_open_figures():
    figures = compute_dashboard(DEALS, TODAY)
    assert figures["open_deal_count"] == 5
    assert figures["open_pipeline_value"] == 10500
    assert figures["won_this_month"] == 7800
    assert figures["won_this_month_count"] == 2


def test_pipeline_by_stage_in_stage_order():
    figures = compute_dashboard(DEALS, TODAY)
    assert figures["pipeline_by_stage"] == [
        {"stage": "New", "value": 1500, "count": 2},
        {"stage": "Qualified", "value": 2000, "count": 1},
        {"stage": "Proposal", "value": 3000, "count": 1},
        {"stage": "Negotiation", "value": 4000, "count": 1},
    ]


def test_won_by_month_is_six_months_oldest_first():
    figures = compute_dashboard(DEALS, TODAY)
    assert figures["won_by_month"] == [
        {"month": "2025-10", "value": 5000},
        {"month": "2025-11", "value": 0},
        {"month": "2025-12", "value": 0},
        {"month": "2026-01", "value": 6000},
        {"month": "2026-02", "value": 0},
        {"month": "2026-03", "value": 7800},
    ]


def test_won_and_lost_are_left_out_of_open_figures():
    figures = compute_dashboard(
        [deal("Won", 100, date(2026, 3, 1)), deal("Lost", 200, date(2026, 3, 1))], TODAY
    )
    assert figures["open_deal_count"] == 0
    assert figures["open_pipeline_value"] == 0
    assert all(s["value"] == 0 and s["count"] == 0 for s in figures["pipeline_by_stage"])
    assert figures["won_this_month"] == 100
    assert figures["won_this_month_count"] == 1


def test_no_deals():
    figures = compute_dashboard([], TODAY)
    assert figures["open_deal_count"] == 0
    assert figures["won_this_month"] == 0
    assert len(figures["won_by_month"]) == 6


def test_last_six_months_crosses_the_year():
    assert last_six_months(date(2026, 2, 28)) == [
        (2025, 9), (2025, 10), (2025, 11), (2025, 12), (2026, 1), (2026, 2)
    ]
