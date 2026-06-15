from __future__ import annotations

from typing import Any

from ai_core.agents.booking_client import create_booking
from ai_core.agents.risk_monitor import RiskMonitor
from ai_core.agents.safety_client import get_safety_score
from ai_core.agents.travel_client import get_travel_plan
from ai_core.agents.wallet_client import check_wallet
from ai_core.llm.prompt_builder import PromptBuilder, SYSTEM_PROMPT
from ai_core.llm.qwen_service import QwenService
from ai_core.llm.response_generator import ResponseGenerator
from ai_core.memory.conversation_memory import ConversationMemory


class JourneyOrchestrator:
    """Single coordinator for every journey module.

    Qwen explains and interprets. Deterministic Python modules remain responsible
    for prices, routes, safety calculations, wallet checks, and bookings.
    """

    def __init__(self) -> None:
        self.qwen = QwenService()
        self.prompts = PromptBuilder()
        self.fallback_generator = ResponseGenerator()
        self.risk_monitor = RiskMonitor()

    def plan_trip(
        self,
        source: str,
        destination: str,
        budget: int,
        priority: str = "balanced",
        auto_book: bool = False,
    ) -> dict[str, Any]:
        travel_plan = get_travel_plan(
            {
                "source": source,
                "destination": destination,
                "budget": budget,
                "priority": priority,
            }
        )
        if not travel_plan:
            raise ValueError(f"No route data is available from {source} to {destination}")

        recommended = travel_plan["recommended_plan"]
        total_cost = recommended["total_cost"]
        wallet = check_wallet(total_cost)

        safety = get_safety_score(
            {
                "trip_id": travel_plan["trip_id"],
                "transport": {
                    "mode": recommended["transport"]["mode"],
                    "duration": recommended["transport"]["duration"],
                },
                "source": source,
                "destination": destination,
                "itinerary": travel_plan.get("itinerary", []),
            }
        )

        risk_analysis = self.risk_monitor.analyze(
            safety["safety_score"], safety["risk_level"]
        )

        decision = self._make_decision(
            total_cost=total_cost,
            requested_budget=budget,
            wallet=wallet,
            safety=safety,
        )

        booking: dict[str, Any] = {
            "status": "AWAITING_CONFIRMATION" if decision["approved"] else "NOT_BOOKED",
            "reason": "User confirmation required" if decision["approved"] else decision["reason"],
        }
        if auto_book and decision["approved"]:
            booking = create_booking(total_cost)

        result: dict[str, Any] = {
            "user_request": {
                "source": source,
                "destination": destination,
                "budget": budget,
                "priority": priority,
                "auto_book": auto_book,
            },
            "decision": decision,
            "travel_plan": travel_plan,
            "wallet": wallet,
            "safety": safety,
            "risk_analysis": risk_analysis,
            "booking": booking,
        }

        result["assistant_response"], result["ai"] = self._generate_explanation(result)
        ConversationMemory.add_message("user", f"Plan a trip from {source} to {destination}")
        ConversationMemory.add_message("assistant", result["assistant_response"])
        return result

    @staticmethod
    def _make_decision(
        total_cost: float,
        requested_budget: float,
        wallet: dict[str, Any],
        safety: dict[str, Any],
    ) -> dict[str, Any]:
        if total_cost > requested_budget:
            return {"approved": False, "reason": "Recommended trip exceeds the requested budget"}
        if not wallet["can_afford"]:
            return {"approved": False, "reason": "Insufficient demo wallet balance"}
        if str(safety.get("risk_level", "")).upper() == "CRITICAL":
            return {"approved": False, "reason": "Route has a critical safety risk"}
        return {"approved": True, "reason": "Trip is within budget and passed safety checks"}

    def _generate_explanation(self, result: dict[str, Any]) -> tuple[str, dict[str, Any]]:
        try:
            prompt = self.prompts.build_trip_summary(result)
            text = self.qwen.generate(prompt=prompt, system=SYSTEM_PROMPT)
            return text, {"provider": "ollama", "model": self.qwen.model, "fallback": False}
        except (RuntimeError, ValueError) as exc:
            text = self.fallback_generator.generate(
                result["travel_plan"], result["safety"], result["decision"], result["booking"]
            )
            return text, {
                "provider": "deterministic-fallback",
                "model": self.qwen.model,
                "fallback": True,
                "reason": str(exc),
            }
