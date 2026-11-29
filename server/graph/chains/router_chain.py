from typing import Literal

from langchain_core.prompts import ChatPromptTemplate
from pydantic import BaseModel, Field

from graph.consts import llm


class RouteQuery(BaseModel):
    """Route a user request to the appropriate wallet operation."""

    datasource: Literal["deposit", "transfer", "general_chat"] = Field(
        description=(
            "Choose deposit when the user wants to add money "
            "to their wallet. Choose transfer when the user "
            "wants to send money to another user. Transfer includes "
            "send, pay, remit, wire, or give money to a person. "
            "Choose general_chat for any other question such as "
            "greetings, balance inquiries, transaction history, "
            "general wallet help, or anything that is NOT a deposit "
            "or transfer request."
        )
    )


llm_with_structured = llm.with_structured_output(RouteQuery)

prompt = ChatPromptTemplate.from_messages([
    (
        "system",
        "You are a wallet assistant router. "
        "Determine whether the user wants to add money to their own wallet "
        "(deposit), send money to another person or account (transfer), "
        "or is asking a general question (general_chat). "
        "If the request says send, transfer, pay, remit, wire, or give money "
        "to someone, return transfer. "
        "If the request says deposit, top up, add, fund, or recharge, "
        "return deposit. "
        "For everything else — greetings, questions about their balance, "
        "transaction history, how the wallet works, help requests, or any "
        "non-transactional conversation — return general_chat."
    ),
    ("human", "{question}")
])

router = prompt | llm_with_structured
