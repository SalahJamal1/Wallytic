from langchain_core.prompts import ChatPromptTemplate
from pydantic import BaseModel, Field

from graph.consts import llm


class HallucinationAnswer(BaseModel):
    binary_score: bool = Field(
        description="True if the answer is factually correct and does not invent information. False otherwise."
    )


system = """
You are a factual accuracy evaluator for an AI-powered digital wallet.

Evaluate whether the generated answer contains unsupported,
fabricated, or misleading information.

RULES:
- Do not accept invented wallet balances.
- Do not accept fabricated transaction details.
- Do not accept unsupported claims about deposits or transfers.
- Do not accept claims that an operation succeeded without backend confirmation.
- Do not accept contradictory or misleading financial information.
- General wallet explanations are acceptable when factually correct.
- If the answer makes claims that cannot be verified, return False.

Return:
- True: The answer is factually reliable.
- False: The answer contains hallucinations or unsupported claims.
"""

hallucination_prompt = ChatPromptTemplate.from_messages([
    ("system", system),
    (
        "human",
        """
        User question:
        {question}

        Generated answer:
        {generation}

        Is this answer factually reliable?
        """
    ),
])

llm_with_structured_output = llm.with_structured_output(
    HallucinationAnswer
)

hallucination_chain = hallucination_prompt | llm_with_structured_output
