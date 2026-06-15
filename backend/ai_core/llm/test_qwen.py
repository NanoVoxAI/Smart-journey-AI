from ai_core.llm.qwen_service import QwenService

qwen = QwenService()

response = qwen.generate(
    "What is the capital of India?"
)

print(response)