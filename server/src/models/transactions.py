from datetime import datetime,timezone

from sqlalchemy import Integer, ForeignKey, Enum as MappedEnum, DateTime, BigInteger,String
from sqlalchemy.orm import Mapped, mapped_column, relationship
from enum import Enum
from src.database import Base
from src.models.account import Account



class TransactionType(str,Enum):
    DEPOSIT = "deposit"
    WITHDRAWAL = "withdrawal"
    TRANSFER = "transfer"


class Transaction(Base):
    __tablename__ = "transaction"
    id:Mapped[int] = mapped_column(Integer,primary_key=True,autoincrement=True)
    sender_id:Mapped[int|None] = mapped_column(ForeignKey("account.id"),nullable=True)
    receiver_id:Mapped[int|None] = mapped_column(ForeignKey("account.id"),nullable=True)
    stripe_session_id:Mapped[str]=mapped_column(String(255),nullable=True)
    type:Mapped[TransactionType] = mapped_column(MappedEnum(TransactionType),nullable=False)
    amount:Mapped[int] = mapped_column(BigInteger,nullable=False)
    created_at:Mapped[datetime]=mapped_column(DateTime,default=lambda: datetime.now(timezone.utc))
    sender: Mapped["Account | None"] = relationship(
    "Account",
    foreign_keys=[sender_id],
    back_populates="sent_transactions"
    )

    receiver: Mapped["Account | None"] = relationship(
        "Account",
        foreign_keys=[receiver_id],
        back_populates="received_transactions"
    )

