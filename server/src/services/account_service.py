
from sqlalchemy.orm import Session
from fastapi import HTTPException, status

from src.models.account import Account
from src.models.schemas.account import AccountCreate
from src.models.schemas.user import User
from decimal import Decimal
from src.models.transactions import Transaction, TransactionType
from src.repository.account_repository import AccountRepository
from src.repository.beneficiary_repository import BeneficiaryRepository
from src.repository.transaction_repository import TransactionRepository
from src.utils.helper import Helper


class AccountService:
    def __init__(self, db: Session):
        self.db = db
        self.account_repository = AccountRepository(db)
        self.transaction_repository = TransactionRepository(db)
        self.beneficiary_repository = BeneficiaryRepository(db)
        self.helper=Helper(db)

    def open_new_account(self, account: AccountCreate,user:User):
        
        data = Account()
        data.account_number=self.helper.generate_account_number()
        data.user_id = user.id
        data.pin=account.pin
        data.account_name=f"{user.first_name} {user.last_name}"
        data.username=account.username

        is_has_account=self.account_repository.is_account_exists(data.user_id)
    

        if is_has_account:
            raise HTTPException(detail="The user already has an account",status_code=status.HTTP_409_CONFLICT)

        if self.account_repository.get_by_username_or_account_number(username=data.username):
            raise HTTPException(detail="Username is already taken",status_code=status.HTTP_409_CONFLICT)
        
        return self.account_repository.create(data)

    def my_account(self, user_id: str):
        account=self.account_repository.is_account_exists(user_id)
        if not account:
            raise HTTPException(detail="No account, please open an account",status_code=status.HTTP_404_NOT_FOUND)
        
        return account
    

    def transfer(self, amount: Decimal,pin:int, user_id, account_number: str | None = None,
                 username: str | None = None) -> Transaction:
        return self.account_repository.transfer(amount=amount,pin=pin,user_id=user_id,account_number=account_number,username=username)