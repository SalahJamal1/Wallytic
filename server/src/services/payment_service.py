import os

import stripe
from sqlalchemy.orm import Session
from src.repository.transaction_repository import TransactionRepository
from src.repository.account_repository import AccountRepository
from decimal import Decimal
from fastapi import HTTPException,status
from src.models.account import Account
from src.models.transactions import Transaction,TransactionType


STRIPE_API_KEY = os.environ.get("STRIPE_API_KEY","")
class PaymentService:

    def __init__(self,db:Session) -> None:
        self.db=db
        self.transaction_repository=TransactionRepository(db)
        self.account_repository=AccountRepository(db) 
        self.client = stripe.StripeClient(STRIPE_API_KEY)


    def complete_deposit(self,session):
        print(session)

        metadata = session.metadata or {}
        account_id = metadata.account_id

        amount_total = session.amount_total

        session_id = session["id"]

        if not account_id or amount_total is None:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Invalid payment metadata",
            )
        amount = Decimal(amount_total) / Decimal("100")

        if amount <= 0:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Invalid payment amount",
            )
        try:
            current_account=self.account_repository.get_by_id(account_id)
            transaction = Transaction(receiver_id=account_id,
                                                      amount=amount,
                                                      type=TransactionType.DEPOSIT,
                                                      stripe_session_id=session_id
                                                      )
            self.db.add(transaction)
            current_account.balance += amount
                            
            self.db.commit()
            self.db.refresh(transaction)
                
            return transaction
        except Exception as e:
            self.db.rollback()
            raise

    

    def deposit(
        self,
        amount: Decimal,
        pin: int,
        user_id: str,
    ):

        if amount <= 0:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Amount must be positive",
            )

        current_account: Account | None = (
            self.account_repository.get_by_user_id(user_id)
        )

        
        print(pin,current_account.pin)
        if pin != current_account.pin:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Incorrect PIN",
            )

        # EUR uses two decimal places.
        amount = amount.quantize(Decimal("0.01"))

        if amount <= 0:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Invalid amount",
            )

        amount_in_cents = int(amount * 100)

        try:
            session = self.client.v1.checkout.sessions.create(
                params={
                    "success_url": (
                        "http://localhost:3000/payment/success"
                        "?session_id={CHECKOUT_SESSION_ID}"
                    ),
                    "cancel_url": (
                        "http://localhost:3000/payment/cancel"
                    ),
                    "mode": "payment",
                    "line_items": [
                        {
                            "price_data": {
                                "currency": "eur",
                                "product_data": {
                                    "name": "Wallet Deposit",
                                },
                                "unit_amount": amount_in_cents,
                            },
                            "quantity": 1,
                        }
                    ],
                    "metadata": {
                        "account_id": str(current_account.id),
                        "user_id": str(user_id),
                        "deposit_amount": str(amount),
                    },
                }
            )

            return {
                "checkout_url": session.url,
                "session_id": session.id,
            }

        except stripe.StripeError:
            raise HTTPException(
                status_code=status.HTTP_502_BAD_GATEWAY,
                detail="Payment provider error",
            )
   