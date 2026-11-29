from pydantic import BaseModel, model_validator


class BeneficiaryCreate(BaseModel):
    account_name: str
    # Identify the beneficiary by one of these; the other is filled in server-side.
    account_number: str | None = None
    username: str | None = None

    @model_validator(mode="after")
    def check_identifier(self):
        self.account_name = self.account_name.strip()
        self.username = (self.username or "").strip().lstrip("@") or None
        self.account_number = (self.account_number or "").strip() or None
        if not self.account_name:
            raise ValueError("Provide a name")
        if not self.username and not self.account_number:
            raise ValueError("Provide a username or an account number")
        return self


class BeneficiaryRead(BaseModel):
    id: int
    account_name: str
    account_number: str
    username: str
