from graph.state import GraphState
from src.database import SessionLocal
from src.services.account_service import AccountService
from src.services.beneficiary_service import BeneficiaryService
from fastapi import HTTPException,status


def transfer_node(state: GraphState):
    pin = state.get("pin")
    amount = state.get("amount")
    user_id = state.get("user_id")

    username = state.get("username")
    account_number = state.get("account_number")
    beneficiary_id = state.get("beneficiary_id")

    if amount is None or pin is None:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="The amount and PIN are required"
        )

    if amount <= 0:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="The amount must be greater than zero"
        )

    if not beneficiary_id and not username and not account_number:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="You must provide a username, account number, or beneficiary ID"
        )

    db = SessionLocal()
    try:
        account_service = AccountService(db=db)

        # If transferring via beneficiary, resolve the beneficiary first
        if beneficiary_id is not None:
            beneficiary_service = BeneficiaryService(db=db)
            beneficiary = beneficiary_service.get_beneficiary(
                user_id=user_id, id=beneficiary_id
            )
            username = beneficiary.username
            account_number = beneficiary.account_number

        result = account_service.transfer(
            amount=amount,
            pin=int(pin),
            user_id=user_id,
            username=username,
            account_number=account_number,
        )

        return {
            "transfer_result": {
                "id": result.id,
                "amount": str(result.amount),
                "type": result.type.value if hasattr(result.type, "value") else str(result.type),
            },
            "tools_type": "transfer"
        }
        
    finally:
        db.close()
