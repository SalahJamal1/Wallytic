from graph.chains.generation_chain import generation_chain
from graph.state import GraphState


def generation_node(state: GraphState):
    question = state.get("question")
    retry_count = state.get("retry_count", 0) + 1

    generation = generation_chain.invoke({"question": question})
    return {"retry_count": retry_count, "generation": generation}
