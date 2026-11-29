from pydantic import BaseModel, Field, StringConstraints
from typing import Annotated, Literal
from decimal import Decimal

class ChatRequest(BaseModel):
    message: str = Field(
        min_length=1,
        max_length=4000,
        description="User message",
    )
    amount: Decimal | None = Field(
        default=None,
        gt=0,
        max_digits=18,
        decimal_places=2,
    )
    pin: Annotated[str, StringConstraints(pattern=r"^\d{4}$")] | None = None
    username: str| None = None
    account_number:str| None = None
    beneficiary_id: str | None = None



class ChatResponse(BaseModel):
    answer: str | None = None
    checkout_url: str | None = None
    status: str = "success"
    tools_type: Literal["deposit", "transfer"] | None = None
