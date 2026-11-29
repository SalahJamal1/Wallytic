from src.repository.transaction_repository import TransactionRepository
from src.repository.account_repository import AccountRepository
from sqlalchemy.orm import Session
from src.models.transactions import Transaction
from src.models.schemas.transaction import TransactionRead

class TransactionServices:
    def __init__(self,db:Session) -> None:
        self.transaction_repository=TransactionRepository(db)
        self.account_repository=AccountRepository(db)

    
    def get_transactions(self, user_id) -> list[Transaction]:
        account = self.account_repository.get_by_user_id(user_id)
        return self.transaction_repository.get_by_account_id(account.id)

    def get_transaction(self, user_id:str, id: int) -> Transaction:
        account = self.account_repository.get_by_user_id(user_id)
        transaction= self.transaction_repository.get_by_id_and_account_id(account_id=account.id, id=id)
        
        return transaction

    