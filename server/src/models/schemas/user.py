from pydantic import BaseModel


class User(BaseModel):
    id: str
    username: str | None = None
    first_name: str | None = None
    last_name: str | None = None
    email: str | None = None
    roles: str = ""