from __future__ import annotations

import json
from typing import Any


SYSTEM_PROMPT = """You are NanoGen Smart Journey AI, an Indian travel assistant.
Use only the supplied tool results. Never invent live prices, availability, booking IDs,
or safety facts. Explain the best option clearly in simple language. Use Indian Rupees.
A recommendation is not a confirmed booking unless booking.status is SUCCESS.
Keep the response below 120 words."""


class PromptBuilder:
    def build_trip_summary(self, context: dict[str, Any]) -> str:
        compact = {
            "request": context.get("user_request"),
            "decision": context.get("decision"),
            "recommended_plan": context.get("travel_plan", {}).get("recommended_plan"),
            "alternatives": context.get("travel_plan", {}).get("alternative_plans", []),
            "wallet": context.get("wallet"),
            "safety": context.get("safety"),
            "booking": context.get("booking"),
        }
        return (
            "Explain this journey result and state why the recommended mode was selected. "
            "Mention total cost, safety score, and whether the user still needs to confirm booking.\n\n"
            + json.dumps(compact, ensure_ascii=False, default=str)
        )

    def build_intent_prompt(self, message: str) -> str:
        return f"""Extract a travel request from the message below.
Return JSON only with these keys:
intent, source, destination, budget, priority, auto_book.
intent must be one of plan_trip, book_trip, sos, general.
priority must be one of balanced, budget, fastest, comfortable, safety.
Use null when a value is absent. auto_book must be a boolean.
Message: {message}"""
