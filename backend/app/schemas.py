"""Pydantic input and output models."""

from datetime import date, datetime
from typing import Annotated, Literal

from pydantic import BaseModel, EmailStr, Field, StringConstraints

Name = Annotated[str, StringConstraints(strip_whitespace=True, min_length=1)]
OptionalText = Annotated[str | None, StringConstraints(strip_whitespace=True)]

ContactStatus = Literal["Lead", "Qualified", "Customer"]
DealStage = Literal["New", "Qualified", "Proposal", "Negotiation", "Won", "Lost"]


class OrganizationIn(BaseModel):
    name: Name
    industry: OptionalText = None
    website: OptionalText = None


class Organization(OrganizationIn):
    id: int
    created_at: datetime


class ContactIn(BaseModel):
    name: Name
    email: EmailStr
    organization_id: int | None = None
    status: ContactStatus


class Contact(ContactIn):
    id: int
    organization_name: str | None
    created_at: datetime


class DealIn(BaseModel):
    name: Name
    organization_id: int
    stage: DealStage
    value: int = Field(ge=0)
    close_date: date


class Deal(DealIn):
    id: int
    organization_name: str
    created_at: datetime


class StageValue(BaseModel):
    stage: str
    value: int
    count: int


class MonthValue(BaseModel):
    month: str  # "YYYY-MM"
    value: int


class Dashboard(BaseModel):
    open_deal_count: int
    open_pipeline_value: int
    won_this_month: int
    won_this_month_count: int
    pipeline_by_stage: list[StageValue]
    won_by_month: list[MonthValue]
