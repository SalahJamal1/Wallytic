from graph.chains.router_chain import router, RouteQuery
from graph.consts import DEPOSIT, TRANSFER, GENERAL_CHAT
from graph.state import GraphState
import re


TRANSFER_PATTERNS = (
    r"\b(?:transfer|send|remit|pay|wire)\b",
    r"\b(?:give|send)\s+(?:money|funds?|cash)\b",
    r"\b(?:recipient|beneficiar(y|ies))\b",
    r"\b(?:to\s+(?:him|her|them)|to\s+@[a-z0-9_-]+)\b",
)

DEPOSIT_PATTERNS = (
    r"\b(?:deposit|top\s*up|add|fund|recharge)\b",
)


def _classify_intent(question: str) -> str | None:
    normalized = re.sub(r"\s+", " ", question.lower()).strip()

    # Explicit transfer language takes precedence over generic money words.
    if any(re.search(pattern, normalized) for pattern in TRANSFER_PATTERNS):
        return "transfer"

    if any(re.search(pattern, normalized) for pattern in DEPOSIT_PATTERNS):
        return "deposit"

    return None


def router_node(state: GraphState):
    question = state.get("question")
    if not question:
        raise ValueError("Question is required")

    deterministic_intent = _classify_intent(question)
    if deterministic_intent == "transfer":
        return TRANSFER
    if deterministic_intent == "deposit":
        return DEPOSIT

    query: RouteQuery = router.invoke({"question": question})

    if query.datasource == "deposit":
        return DEPOSIT
    elif query.datasource == "transfer":
        return TRANSFER

    return GENERAL_CHAT
