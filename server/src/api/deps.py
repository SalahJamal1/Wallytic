from typing import Annotated

from fastapi import Depends
from sqlalchemy.orm import Session

from src.database import SessionLocal
from src.security.auth import get_current_user
from src.services.account_service import AccountService
from src.services.beneficiary_service import BeneficiaryService
from src.services.transaction_services import TransactionServices
from src.services.auth_service import AuthService
from src.services.payment_service import PaymentService
from src.utils.helper import Helper

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


def get_account_service(db: Session = Depends(get_db)) -> AccountService:
    return AccountService(db=db)


def get_beneficiary_service(db: Session = Depends(get_db)) -> BeneficiaryService:
    return BeneficiaryService(db=db)

def get_transactions_service(db:Session=Depends(get_db))->TransactionServices:
    return TransactionServices(db=db)

def get_payment_service(db:Session=Depends(get_db))->PaymentService:
    return PaymentService(db=db)

def get_auth_service()->AuthService:
    return AuthService()
def get_helper(db:Session=Depends(get_db))->Helper:
    return Helper(db)


db_dependency = Annotated[Session, Depends(get_db)]

user_dependency = Annotated[dict, Depends(get_current_user)]

account_service_dependency = Annotated[
    AccountService,
    Depends(get_account_service)
]

beneficiary_service_dependency = Annotated[
    BeneficiaryService,
    Depends(get_beneficiary_service)
]
transaction_service_dependency = Annotated[
    TransactionServices,
    Depends(get_transactions_service)
]
auth_service_dependency = Annotated[
    AuthService,
    Depends(get_auth_service)
]

helper_dependency = Annotated[
    Helper,
    Depends(get_helper)
]

payment_dependency = Annotated[
    PaymentService,
    Depends(get_payment_service)
]
