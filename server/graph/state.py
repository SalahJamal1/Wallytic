from decimal import Decimal
from typing import TypedDict, NotRequired


class GraphState(TypedDict):
    question: NotRequired[str]
    generation: NotRequired[str]
    retry_count: NotRequired[int]
    amount: NotRequired[Decimal]
    pin: NotRequired[int]
    beneficiary_id: NotRequired[int]
    username: NotRequired[str]
    account_number: NotRequired[str]
    access_token: NotRequired[str]
    checkout_url: NotRequired[str]
    transfer_result: NotRequired[str]
    user_id:str
    tools_type: NotRequired[str]
