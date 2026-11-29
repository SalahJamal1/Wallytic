from datetime import datetime,timezone
from decimal import Decimal

from pydantic import BaseModel, Field, model_validator,field_validator

from src.models.transactions import TransactionType
from src.models.schemas.account import AccountInfo

class TransactionRead(BaseModel):
    id: int
    type: TransactionType
    sender:AccountInfo | None = None
    receiver:AccountInfo | None= None
    amount: int
    created_at: datetime

    @field_validator("created_at", mode="after")
    @classmethod
    def ensure_utc(cls, value: datetime) -> datetime:
        if value.tzinfo is None:
            return value.replace(tzinfo=timezone.utc)

        return value.astimezone(timezone.utc)


class TransferCreate(BaseModel):
    amount: Decimal = Field(gt=0)
    pin: int
    username: str | None = None
    account_number: str | None = None

    @model_validator(mode="after")
    def check_recipient(self):
        self.username = (self.username or "").strip() or None
        self.account_number = (self.account_number or "").strip() or None
        if not self.username and not self.account_number:
            raise ValueError("Provide a username or an account number")
        return self

class PaymentCreate(BaseModel):
    amount: Decimal = Field(gt=0)
    pin: int