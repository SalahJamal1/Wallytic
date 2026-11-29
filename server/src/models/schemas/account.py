from datetime import datetime
from decimal import Decimal
from pydantic import BaseModel,Field,model_validator


class AccountRead(BaseModel):
    username: str
    account_name: str
    account_number: str
    balance: Decimal
    created_at: datetime

class AccountInfo(BaseModel):
    username: str
    account_number: str
    


class AccountCreate(BaseModel):
    username: str
    pin: int = Field(ge=1000, le=9999)
    confirm_pin: int = Field(ge=1000, le=9999)

    @model_validator(mode="after")
    def check_pin(self):
        if(self.pin!=self.confirm_pin):
            raise ValueError("Pin do not match")
        return self
