from sqlalchemy.orm import Mapped,mapped_column
from sqlalchemy import Integer, String, ForeignKey

from src.database import Base

class Beneficiary(Base):
    __tablename__ = "beneficiary"
    id:Mapped[int]=mapped_column(Integer,primary_key=True,autoincrement=True)
    account_name:Mapped[str]=mapped_column(String(255),nullable=False)
    account_number:Mapped[str]=mapped_column(String(255),nullable=False)
    username:Mapped[str]=mapped_column(String(255),nullable=False)
    account_id:Mapped[int]=mapped_column(Integer,ForeignKey("account.id"),nullable=False)
