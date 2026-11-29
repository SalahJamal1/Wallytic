import os

from fastapi import APIRouter, status,Request,HTTPException
import stripe
from stripe import error
from src.models.schemas.transaction import TransactionRead,PaymentCreate
from src.api.deps import user_dependency, transaction_service_dependency,payment_dependency

router = APIRouter(
    tags=["transactions"],
    prefix="/api/v1/transaction",
    
)



STRIPE_WEBHOOK_SECRET = os.environ.get("STRIPE_WEBHOOK_SECRET")

@router.get("/", response_model=list[TransactionRead], status_code=status.HTTP_200_OK)
def get_transactions_by_user_id(user: user_dependency, transaction_service: transaction_service_dependency):
    user_id = user.id

    return transaction_service.get_transactions(user_id=user_id)

@router.post("/deposit", status_code=status.HTTP_201_CREATED)
def deposit(user: user_dependency, payment_service: payment_dependency,payment:PaymentCreate):
    user_id = user.id
    return payment_service.deposit(user_id=user_id,amount=payment.amount,pin=payment.pin)

@router.post("/webhook")
async def stripe_webhook(
    request: Request,
    payment_service: payment_dependency
):
    payload = await request.body()
    webhook_secret = STRIPE_WEBHOOK_SECRET


    signature = request.headers.get("stripe-signature")

    if not signature:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Missing Stripe signature",
        )

    try:
        event = stripe.Webhook.construct_event(
            payload=payload,
            sig_header=signature,
            secret=webhook_secret,
        )

    except ValueError:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid payload",
        )

    except error.SignatureVerificationError:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid Stripe signature",
        )

    event_type = event["type"]
    session = event["data"]["object"]

    if event_type in (
        "checkout.session.completed",
        "checkout.session.async_payment_succeeded",
    ):
        if session.payment_status == "paid":
            payment_service.complete_deposit(session)

    return {"status": "success"}



@router.get("/{id}", response_model=TransactionRead, status_code=status.HTTP_200_OK)
def get_beneficiary_by_user_id(user: user_dependency, transactions_service: transaction_service_dependency, id: int):
    user_id = user.id
    return transactions_service.get_transaction(user_id=user_id, id=id)
