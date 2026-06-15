from ai_core.llm.intent_parser import IntentParser

parser = IntentParser()

result = parser.parse(
    "Plan a safe trip from Coimbatore to Bangalore under 5000"
)

print(result)