import pytest

from graph.nodes.router_node import _classify_intent


@pytest.mark.parametrize(
    ("question", "expected"),
    [
        ("Please transfer 50 euros to him", "transfer"),
        ("Send money to @salah", "transfer"),
        ("Pay this beneficiary", "transfer"),
        ("I want to deposit 100 euros", "deposit"),
        ("Top up my wallet", "deposit"),
        # General chat - should return None (falls through to LLM)
        ("Hello", None),
        ("What is my balance?", None),
        ("How does the wallet work?", None),
        ("Show my transaction history", None),
        ("Help me", None),
    ],
)
def test_classify_wallet_intent(question: str, expected: str):
    assert _classify_intent(question) == expected
