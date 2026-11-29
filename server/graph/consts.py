import os

from langchain_ollama import ChatOllama

GENERATE = "generate"
DEPOSIT = "deposit"
TRANSFER = "transfer"
GENERAL_CHAT = "general_chat"

OLLAMA_BASE_URL = os.getenv("OLLAMA_BASE_URL", "http://localhost:11434")

llm = ChatOllama(model="qwen3:1.7b", temperature=0, base_url=OLLAMA_BASE_URL)
