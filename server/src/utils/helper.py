import string,secrets
from sqlalchemy.orm import Session
from src.repository.account_repository import AccountRepository
class Helper:

    def __init__(self,db:Session) -> None:
        self.account_repository=AccountRepository(db)
        


    def generate_account_number(self)->str:
        c=string.ascii_uppercase+string.digits
        while True:
            account_number="".join(secrets.choice(c) for _ in range(8))
            is_exist=self.account_repository.get_by_username_or_account_number(account_number=account_number)
            if not is_exist:
                return account_number