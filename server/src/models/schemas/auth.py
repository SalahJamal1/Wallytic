from pydantic import BaseModel,model_validator
from typing import Self

class LoginRequest(BaseModel):
    email:str
    password:str


class LogoutRequest(BaseModel):
    refresh_token:str

class RegisterRequest(BaseModel):
    email:str
    password:str
    confirm_password:str
    first_name:str
    last_name:str

    @model_validator(mode="after")
    def check_password(self)->Self:
        if self.password!=self.confirm_password:
            raise ValueError("Passwords do not match")
        return self
