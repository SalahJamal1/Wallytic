from graph.chains.answer_chain import answer_chain, GradAnswer
from graph.chains.hallucination_chain import hallucination_chain, HallucinationAnswer
from graph.state import GraphState


def hallucination_node(state: GraphState):
    question = state.get("question")
    generation = state.get("generation")
    retry_count = state.get("retry_count", 0)
    if retry_count >= 1:
        return "failed"

    score: HallucinationAnswer = hallucination_chain.invoke({"question": question, "generation": generation})
    if not score.binary_score:
        return "not useful"

    answer_score: GradAnswer = answer_chain.invoke({"question": question, "generation": generation})
    if answer_score.binary_score:
        return "useful"

    return "not useful"
