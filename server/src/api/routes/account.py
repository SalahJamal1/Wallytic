from decimal import Decimal
from fastapi import APIRouter, status
from src.models.schemas.account import AccountRead
from src.models.schemas.transaction import TransactionRead, TransferCreate
from src.api.deps import user_dependency, account_service_dependency,beneficiary_service_dependency,helper_dependency
from src.models.schemas.account import AccountCreate

router = APIRouter(
    tags=["account"],
    prefix="/api/v1/account",
)


@router.post("/transfer", response_model=TransactionRead, status_code=status.HTTP_201_CREATED)
def transfer(user: user_dependency, account_service: account_service_dependency, body: TransferCreate):
    return account_service.transfer(amount=body.amount, username=body.username, pin=body.pin,
                                    account_number=body.account_number, user_id=user.id)

@router.post("/transfer/{beneficiary_id}", response_model=TransactionRead, status_code=status.HTTP_201_CREATED)
def transfer_by_beneficiary(user: user_dependency, account_service: account_service_dependency,beneficiary_service:beneficiary_service_dependency ,amount: Decimal,pin:int,
             beneficiary_id:int):
    user_id=user.id
    beneficiary=beneficiary_service.get_beneficiary(user_id=user_id,id=beneficiary_id)

    return account_service.transfer(amount=amount, username=beneficiary.username,pin=pin, account_number=beneficiary.account_number,
                                    user_id=user_id)


@router.post("/new-account", response_model=AccountRead, status_code=status.HTTP_201_CREATED)
def open_new_account(user: user_dependency, account_service: account_service_dependency, account_create: AccountCreate):
    return account_service.open_new_account(account_create,user=user)#type:ignore

@router.get("/my-account", response_model=AccountRead, status_code=status.HTTP_200_OK)
def my_account(user: user_dependency, account_service: account_service_dependency):
    
    return account_service.my_account(user_id=user.id)
