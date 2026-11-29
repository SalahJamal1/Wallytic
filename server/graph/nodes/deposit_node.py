from graph.state import GraphState
from src.database import SessionLocal
from src.services.payment_service import PaymentService
from fastapi import HTTPException,status

def deposit_node(state: GraphState):
    pin = state.get("pin")
    amount = state.get("amount")
    user_id = state.get("user_id")
    

    if pin is None or amount is None:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="The amount and PIN are required"
        )

    if amount <= 0:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="The amount must be greater than zero"
        )

    db = SessionLocal()
    try:
        payment_service = PaymentService(db=db)
        result = payment_service.deposit(
            amount=amount,
            pin=int(pin),
            user_id=user_id,
        )
        return {
            "checkout_url": result.get("checkout_url"),
            "tools_type": "deposit",
        }
    finally:
        db.close()
