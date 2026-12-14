"""The dashboard figures, as plain functions of the deals and a date for "today"."""

from collections.abc import Iterable
from datetime import date
from typing import Protocol

from .db import OPEN_STAGES


class DealLike(Protocol):
    stage: str
    value: int
    close_date: date


def last_six_months(today: date) -> list[tuple[int, int]]:
    """(year, month) for the last six calendar months, oldest first, ending with today's month."""
    months = []
    year, month = today.year, today.month
    for _ in range(6):
        months.append((year, month))
        year, month = (year - 1, 12) if month == 1 else (year, month - 1)
    return list(reversed(months))


def compute_dashboard(deals: Iterable[DealLike], today: date) -> dict:
    deals = list(deals)
    open_deals = [d for d in deals if d.stage in OPEN_STAGES]
    won = [d for d in deals if d.stage == "Won"]

    won_totals: dict[tuple[int, int], int] = {}
    won_counts: dict[tuple[int, int], int] = {}
    for d in won:
        key = (d.close_date.year, d.close_date.month)
        won_totals[key] = won_totals.get(key, 0) + d.value
        won_counts[key] = won_counts.get(key, 0) + 1
    this_month = (today.year, today.month)

    return {
        "open_deal_count": len(open_deals),
        "open_pipeline_value": sum(d.value for d in open_deals),
        "won_this_month": won_totals.get(this_month, 0),
        "won_this_month_count": won_counts.get(this_month, 0),
        "pipeline_by_stage": [
            {
                "stage": s,
                "value": sum(d.value for d in open_deals if d.stage == s),
                "count": sum(1 for d in open_deals if d.stage == s),
            }
            for s in OPEN_STAGES
        ],
        "won_by_month": [
            {"month": f"{y:04d}-{m:02d}", "value": won_totals.get((y, m), 0)}
            for y, m in last_six_months(today)
        ],
    }
