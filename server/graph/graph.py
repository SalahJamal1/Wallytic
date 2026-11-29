from langgraph.graph import StateGraph, END

from graph.consts import GENERATE, DEPOSIT, TRANSFER, GENERAL_CHAT
from graph.nodes.deposit_node import deposit_node
from graph.nodes.generation_node import generation_node
from graph.nodes.hallucination_node import hallucination_node
from graph.nodes.router_node import router_node
from graph.nodes.transfer_node import transfer_node
from graph.state import GraphState

workflow = StateGraph(GraphState)

workflow.set_conditional_entry_point(
    router_node,
    {
        DEPOSIT: DEPOSIT,
        TRANSFER: TRANSFER,
        GENERAL_CHAT: GENERAL_CHAT,
    },
)

workflow.add_node(GENERATE, generation_node)

workflow.add_node(DEPOSIT, deposit_node)
workflow.add_node(TRANSFER, transfer_node)

# General chat goes straight to generation (no tool execution)
workflow.add_node(GENERAL_CHAT, generation_node)
workflow.add_edge(GENERAL_CHAT, END)

workflow.add_edge(DEPOSIT, GENERATE)
workflow.add_edge(TRANSFER, GENERATE)

# Generation -> hallucination evaluation
# workflow.add_node("hallucination", hallucination_node)
# workflow.add_edge(GENERATE, "hallucination")

# Conditional routing after evaluation
workflow.add_conditional_edges(GENERATE,
    hallucination_node,
    {
        "useful": END,
        "not useful": GENERATE,
        "failed": END,
    }
)

app = workflow.compile()

if __name__ == "__main__":
    app.get_graph().draw_mermaid_png(output_file_path="graph.png")
