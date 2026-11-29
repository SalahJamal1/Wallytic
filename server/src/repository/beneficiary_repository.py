from sqlalchemy.orm import Session
from fastapi import HTTPException,status
from src.models.account import Account
from src.models.beneficiary import Beneficiary
from src.repository.generic_repository import GenericRepository
from sqlalchemy import or_

class BeneficiaryRepository(GenericRepository[Beneficiary]):
    def __init__(self, db: Session):
        super().__init__(db, Account)

    def get_by_account_id(self, account_id: int):
        return (
            self.db.query(Beneficiary)
            .filter(Beneficiary.account_id == account_id)
            .all()
        )

    def get_by_id_and_account_id(
            self,
            beneficiary_id: int,
            account_id: int
    ) -> Beneficiary | None:
        beneficiary = self.db.query(Beneficiary).filter(Beneficiary.id == beneficiary_id,
                                                        Beneficiary.account_id == account_id).first()
        if beneficiary is None:
            raise HTTPException(detail="Beneficiary not found",status_code=status.HTTP_404_NOT_FOUND)
        return beneficiary
    
    def is_exist_beneficiary(
            self,
            account_id:int,
            username: str,
            account_number: str
    ) -> Beneficiary | None:
        beneficiary = self.db.query(Beneficiary).filter(Beneficiary.account_id == account_id,or_(Beneficiary.account_number==account_number,Beneficiary.username==username)).first()
        return beneficiary

    def add_beneficiary(self, account:Account,beneficiary_account:Account,beneficiary: Beneficiary):
        
            if beneficiary_account is None:
                raise HTTPException(detail="Beneficiary not found",status_code=status.HTTP_400_BAD_REQUEST)
    
            if beneficiary_account.id == account.id:
                raise HTTPException(detail="Cannot add yourself as a beneficiary",status_code=status.HTTP_400_BAD_REQUEST)

            if self.is_exist_beneficiary(account.id,beneficiary.username,beneficiary.account_number):
                raise HTTPException(detail="The beneficiary is already exists",status_code=status.HTTP_400_BAD_REQUEST)

            
    
            try:
                beneficiary.account_name=account.account_name
                beneficiary.account_id = account.id
                beneficiary.username = beneficiary_account.username
                beneficiary.account_number=beneficiary_account.account_number
                beneficiary = super().create(beneficiary)
                return beneficiary
            except Exception:
                self.db.rollback()
                raise
    
