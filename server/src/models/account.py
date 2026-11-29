from datetime import datetime,timezone

from sqlalchemy import Integer, String, DateTime, Numeric, Boolean
from src.database import Base
from sqlalchemy.orm import Mapped, mapped_column, relationship
from decimal import Decimal
from src.models.beneficiary import Beneficiary
from typing import TYPE_CHECKING

if TYPE_CHECKING:
    from server.src.models.transactions import Transaction


class Account(Base):
    __tablename__ = "account"
    id:Mapped[int] = mapped_column(Integer,primary_key=True,autoincrement=True)
    username:Mapped[str] = mapped_column(String(255),index=True,nullable=False,unique=True)
    account_name:Mapped[str] = mapped_column(String(255),nullable=False)
    account_number:Mapped[str] = mapped_column(String(255),index=True,nullable=False,unique=True)
    user_id:Mapped[str] = mapped_column(String(255),nullable=False)
    pin:Mapped[int] = mapped_column(Integer,nullable=False)
    balance:Mapped[Decimal] = mapped_column(Numeric(18,2),nullable=False,default=0.00)
    is_active:Mapped[bool] = mapped_column(Boolean,nullable=False,default=True)

    beneficiary:Mapped[list["Beneficiary"]]=relationship("Beneficiary",foreign_keys="Beneficiary.account_id")

    sent_transactions: Mapped[list["Transaction"]] = relationship(
        "Transaction",
        foreign_keys="Transaction.sender_id"
    )

    received_transactions: Mapped[list["Transaction"]] = relationship(
        "Transaction",
        foreign_keys="Transaction.receiver_id"
    )
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True),default=datetime.now(timezone.utc))




    def get_balance(self):
        income= sum((transaction.amount for transaction in self.received_transactions),Decimal("0.00"))
        outcome= sum((transaction.amount for transaction in self.sent_transactions),Decimal("0.00"))

        return self.balance+income-outcome
