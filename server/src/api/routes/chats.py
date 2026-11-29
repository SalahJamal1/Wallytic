from fastapi import APIRouter, HTTPException, Request, status

from graph.graph import app as wallet_graph
from src.api.deps import user_dependency
from src.models.schemas.chat import ChatRequest, ChatResponse


router = APIRouter(
    prefix="/api/v1/chats",
    tags=["chats"],
)

@router.post("/", response_model=ChatResponse)
def chat(
        payload: ChatRequest,
        request: Request,
        user: user_dependency,
        
):
    if payload.amount is not None and payload.amount <= 0:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Amount must be greater than zero",
        )

    authorization = request.headers.get("Authorization", "")
    
    scheme, _, access_token = authorization.partition(" ")

    if scheme.lower() != "bearer" or not access_token:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Authentication token is required",
        )

    try:
        graph_input = {
            "user_id": user.id,
            "question": payload.message,
            "access_token": access_token,
            "retry_count": 0,
        }

        # Only include transaction fields when they are provided
        if payload.amount is not None:
            graph_input["amount"] = payload.amount
        if payload.pin is not None:
            graph_input["pin"] = payload.pin
        if payload.username is not None:
            graph_input["username"] = payload.username
        if payload.account_number is not None:
            graph_input["account_number"] = payload.account_number
        if payload.beneficiary_id is not None:
            graph_input["beneficiary_id"] = payload.beneficiary_id

        result = wallet_graph.invoke(graph_input)
    except HTTPException:
        raise
    except Exception as error:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Unable to complete the wallet request",
        ) from error

    generation = result.get("generation")
    answer = getattr(generation, "content", None) or str(generation or "")
    checkout_url = result.get("checkout_url")
    
    return ChatResponse(
            answer=answer,
            checkout_url=checkout_url,
            tools_type=result.get("tools_type",None),
    )
