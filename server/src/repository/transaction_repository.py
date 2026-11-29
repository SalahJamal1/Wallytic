from sqlalchemy.orm import Session

from src.models.transactions import Transaction
from src.models.account import Account
from src.repository.generic_repository import GenericRepository
from fastapi import HTTPException,status
from sqlalchemy import or_

class TransactionRepository(GenericRepository[Transaction]):
    def __init__(self, db: Session):
        super().__init__(db,Transaction)

    def get_by_account_id(self,account_id:int):
        return (self.db.query(Transaction).filter(or_(Transaction.sender_id==account_id,Transaction.receiver_id==account_id)).order_by(Transaction.created_at.desc()).all())
    
    def get_by_id_and_account_id(self,account_id:int,id:int):
        obj= self.db.query(Transaction).filter(Transaction.id==id,or_(Transaction.sender_id==account_id,Transaction.receiver_id==account_id)).first()
        if obj is None:
            raise HTTPException(detail="Transaction not found",status_code=status.HTTP_404_NOT_FOUND)
        return obj