from sqlalchemy.orm import Session
from fastapi import HTTPException,status
from src.models.account import Account
from src.models.beneficiary import Beneficiary
from src.repository.account_repository import AccountRepository
from src.repository.beneficiary_repository import BeneficiaryRepository


class BeneficiaryService:
    def __init__(self, db: Session):
        self.db = db

        self.beneficiary_repository = BeneficiaryRepository(db)
        self.account_repository = AccountRepository(db)

    def get_beneficiaries(self, user_id) -> list[Beneficiary]:
        account = self.account_repository.get_by_user_id(user_id)
        return self.beneficiary_repository.get_by_account_id(account.id)

    def get_beneficiary(self, user_id:str, id: int) -> Beneficiary:
        account = self.account_repository.get_by_user_id(user_id)
        return self.beneficiary_repository.get_by_id_and_account_id(account_id=account.id, beneficiary_id=id)

    def add_beneficiary(self, user_id: str, beneficiary: Beneficiary):
        account: Account | None = self.account_repository.get_by_user_id(user_id)

        if beneficiary.account_number:
            beneficiary_account = (
                self.account_repository.get_by_username_or_account_number(
                    account_number=beneficiary.account_number,
                    username=None
                )
            )

        if beneficiary.username:
            beneficiary_account = (
                self.account_repository.get_by_username_or_account_number(
                    account_number=None,
                    username=beneficiary.username
                )
            )
        return self.beneficiary_repository.add_beneficiary(account,beneficiary_account,beneficiary)
