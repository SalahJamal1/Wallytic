from sqlalchemy.orm import Session

from src.models.account import Account
from src.repository.generic_repository import GenericRepository
from fastapi import HTTPException,status
from decimal import Decimal
from src.models.transactions import Transaction, TransactionType

class AccountRepository(GenericRepository[Account]):
    def __init__(self, db: Session):
        super().__init__(db,Account)

    def get_by_username_or_account_number(self, username: str|None=None,account_number:str|None=None) -> Account :
        if username :
            return self.db.query(Account).filter(Account.username == username).first()
        elif account_number :
            return self.db.query(Account).filter(Account.account_number == account_number).first()

        raise HTTPException(detail="Account number or username not provided",status_code=status.HTTP_400_BAD_REQUEST)

    def get_by_user_id(self, user_id:str) -> Account:
        account=self.db.query(Account).filter(Account.user_id == user_id).first()
        if account is None :
            raise HTTPException(detail="Account not found",status_code=status.HTTP_400_BAD_REQUEST)
        return account
    
    def is_account_exists(self, user_id:str) -> Account|None:
        account=self.db.query(Account).filter(Account.user_id == user_id).first()
        
        return account
    
    def transfer(self, amount: Decimal,pin:int, user_id, account_number: str | None = None,
                     username: str | None = None) -> Transaction:
            if amount <= 0:
                raise HTTPException(detail="Amount must be positive",status_code=status.HTTP_400_BAD_REQUEST)
            current_account: Account = self.get_by_user_id(user_id)
            receiver_account: Account = self.get_by_username_or_account_number(username,account_number)
            print(pin,current_account.pin)
            if pin!=current_account.pin:
                raise HTTPException(detail="Incorrect Pin",status_code=status.HTTP_400_BAD_REQUEST)
    
            if receiver_account is None or current_account is None:
                raise HTTPException(detail="Account number or username not provided",status_code=status.HTTP_400_BAD_REQUEST)
    
            if current_account.id == receiver_account.id:
                raise HTTPException(detail="Cannot transfer to your own account",status_code=status.HTTP_400_BAD_REQUEST)
    
            if current_account.balance < amount:
                raise HTTPException(detail="Insufficient balance",status_code=status.HTTP_400_BAD_REQUEST)
            try:
                transaction = Transaction(sender_id=current_account.id,
                                          receiver_id=receiver_account.id,
                                          amount=amount,
                                          type=TransactionType.TRANSFER,
                                          )
                self.db.add(transaction)
                current_account.balance -= amount
                receiver_account.balance += amount
                self.db.commit()
                self.db.refresh(transaction)
    
                return transaction
            except Exception as e:
                self.db.rollback()
                raise
