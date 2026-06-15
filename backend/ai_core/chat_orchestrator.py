from __future__ import annotations

import json
import os
import re
from typing import Any

from ai_core.llm.qwen_service import QwenService
from ai_core.orchestrator import JourneyOrchestrator

# Load known cities from boarding_points.json dynamically
BOARDING_POINTS = {}
try:
    current_dir = os.path.dirname(__file__)
    parent_dir = os.path.dirname(current_dir)
    json_path = os.path.join(parent_dir, "travel_agent", "data", "boarding_points.json")
    if os.path.exists(json_path):
        with open(json_path, "r", encoding="utf-8") as f:
            BOARDING_POINTS = json.load(f)
except Exception:
    pass

KNOWN_CITIES = {city.lower(): city for city in BOARDING_POINTS.keys()} if BOARDING_POINTS else {}
# Ensure basic list of default cities are loaded if json fails to load
if not KNOWN_CITIES:
    for city in ["Bangalore", "Bengaluru", "Chennai", "Mumbai", "Delhi", "Hyderabad", "Goa", "Mysore", "Madurai", "Coimbatore", "Kochi", "Salem"]:
        KNOWN_CITIES[city.lower()] = city
else:
    # Always normalize aliases
    KNOWN_CITIES["bengaluru"] = "Bangalore"
    KNOWN_CITIES["bangalore"] = "Bangalore"
    KNOWN_CITIES["cochin"] = "Kochi"
    KNOWN_CITIES["kochi"] = "Kochi"


CHAT_SYSTEM = """You are Smart Journey AI, a concise and friendly Indian travel assistant.
You can converse naturally and help plan trips using the application's verified travel, safety,
food, wallet and booking modules. Never invent live prices or claim that a booking was completed.
When trip details are missing, ask only for the missing detail. Keep replies under 100 words."""

INTENT_SYSTEM = """Extract the user's travel intent. Return ONLY valid JSON with these keys:
action: one of plan_trip, general_chat, help
source: city string or null
destination: city string or null
budget: integer or null
priority: one of balanced, budget, fastest, comfortable, safety
Use prior trip_context to resolve follow-up messages. Do not guess a city. A user can state details
in any natural style, not only 'from X to Y'. If the user is discussing or modifying a journey,
action is plan_trip. If they are greeting or asking a general capability question, use general_chat."""

CITY_ALIASES = {"bengaluru": "Bangalore", "bangalore": "Bangalore", "cochin": "Kochi"}


class ChatOrchestrator:
    def __init__(self) -> None:
        self.qwen = QwenService()
        self.journey = JourneyOrchestrator()

    def handle(self, message: str, history: list[dict[str, str]], trip_context: dict[str, Any]) -> dict[str, Any]:
        intent, used_fallback = self._extract_intent(message, history, trip_context)
        action = intent.get("action", "general_chat")

        if action == "plan_trip":
            merged = self._merge_context(intent, trip_context)
            missing = [key for key in ("source", "destination") if not merged.get(key)]
            if missing:
                label = "starting city" if missing[0] == "source" else "destination city"
                return {
                    "reply": f"Sure — what is your {label}?",
                    "action": "need_details",
                    "trip_context": merged,
                    "missing": missing,
                    "ai": {"model": self.qwen.model, "fallback": used_fallback},
                }

            merged["budget"] = int(merged.get("budget") or 10000)
            merged["priority"] = merged.get("priority") or "balanced"
            try:
                result = self.journey.plan_trip(
                    source=self._city(merged["source"]),
                    destination=self._city(merged["destination"]),
                    budget=merged["budget"],
                    priority=merged["priority"],
                    auto_book=False,
                )
            except (TypeError, KeyError, ValueError, AttributeError):
                return {
                    "reply": (
                        f"I understood the trip from {self._city(merged['source'])} to "
                        f"{self._city(merged['destination'])}, but this route is not yet available "
                        "in the local route dataset. Try another nearby city or add the route to routes.json."
                    ),
                    "action": "need_details",
                    "trip_context": merged,
                    "missing": [],
                    "ai": {"model": self.qwen.model, "fallback": used_fallback},
                }
            return {
                "reply": result["assistant_response"],
                "action": "trip_planned",
                "trip_context": merged,
                "plan": result,
                "ai": result.get("ai", {"model": self.qwen.model}),
            }

        reply = self._general_reply(message, history, trip_context)
        return {
            "reply": reply,
            "action": action,
            "trip_context": trip_context,
            "ai": {"model": self.qwen.model, "fallback": False},
        }

    def _extract_intent(self, message: str, history: list[dict[str, str]], context: dict[str, Any]) -> tuple[dict[str, Any], bool]:
        prompt = f"""User Message: {message}

Recent History:
{json.dumps(history[-6:], indent=2, ensure_ascii=False)}

Current Trip Context:
{json.dumps(context, indent=2, ensure_ascii=False)}

Extract the travel intent from the User Message and the context. You must return ONLY a valid JSON object matching the keys specified in your system instructions."""
        try:
            data = self.qwen.generate_json(prompt, system=INTENT_SYSTEM)
            # Post-process with regex to fill missing fields if any known city was mentioned
            regex_data = self._regex_intent(message, context)
            for key in ("source", "destination"):
                if not data.get(key) and regex_data.get(key):
                    data[key] = regex_data[key]
            # Ensure action is plan_trip if we now have source/destination
            if (data.get("source") or data.get("destination")) and data.get("action") == "general_chat":
                data["action"] = "plan_trip"
            return data, False
        except RuntimeError:
            return self._regex_intent(message, context), True

    def _general_reply(self, message: str, history: list[dict[str, str]], context: dict[str, Any]) -> str:
        messages = [{"role": "system", "content": CHAT_SYSTEM}]
        messages.extend(history[-8:])
        messages.append({"role": "user", "content": message})
        try:
            return self.qwen.chat(messages)
        except RuntimeError:
            return (
                "I can plan and compare journeys, check route safety, suggest food during train travel, "
                "and prepare a booking for your confirmation. Tell me the cities naturally, such as "
                "‘I need to reach Bengaluru from Chennai tomorrow within ₹5,000.’"
            )

    @staticmethod
    def _merge_context(intent: dict[str, Any], context: dict[str, Any]) -> dict[str, Any]:
        merged = dict(context)
        for key in ("source", "destination", "budget", "priority"):
            value = intent.get(key)
            if value not in (None, "", 0):
                merged[key] = value
        return merged

    @staticmethod
    def _city(value: str) -> str:
        cleaned = " ".join(str(value).strip().split())
        return CITY_ALIASES.get(cleaned.lower(), cleaned.title())

    @staticmethod
    def _regex_intent(text: str, context: dict[str, Any]) -> dict[str, Any]:
        lower = text.lower()
        source = destination = None

        # 1. Search for direct "from X to Y" patterns
        route = re.search(r"from\s+([a-zA-Z ]+?)\s+to\s+([a-zA-Z ]+?)(?:\s+(?:under|within|for|tomorrow|today)|[,.!?]|$)", text, re.I)
        if route:
            source, destination = route.group(1).strip(), route.group(2).strip()

        to_route = re.search(r"(?:go|travel|reach)\s+(?:to\s+)?([a-zA-Z ]+?)\s+from\s+([a-zA-Z ]+?)(?:[,.!?]|$)", text, re.I)
        if to_route:
            destination, source = to_route.group(1).strip(), to_route.group(2).strip()

        # 2. Extract single city names mentioned in the text
        mentioned_cities = []
        # Sort known cities by length descending to match longer names first
        sorted_known = sorted(KNOWN_CITIES.keys(), key=len, reverse=True)
        for city_key in sorted_known:
            if re.search(r"\b" + re.escape(city_key) + r"\b", lower):
                # Store normalized name
                mentioned_cities.append(KNOWN_CITIES[city_key])
                # Replace with spaces to prevent double matching
                lower = re.sub(r"\b" + re.escape(city_key) + r"\b", " ", lower)

        # 3. Handle explicit prepositions for destination/source
        to_matches = re.findall(r"(?:to|reach|into|heading\s+to|destination\s+(?:city\s+)?is|going\s+to)\s+([a-zA-Z ]+)", text, re.I)
        from_matches = re.findall(r"(?:from|in|starting\s+(?:city\s+)?is|starting\s+from|source\s+(?:city\s+)?is|departing\s+from|start\s+at|start\s+from)\s+([a-zA-Z ]+)", text, re.I)

        for city in list(mentioned_cities):
            if any(city.lower() in m.lower() for m in to_matches):
                destination = city
                if city in mentioned_cities:
                    mentioned_cities.remove(city)
            elif any(city.lower() in m.lower() for m in from_matches):
                source = city
                if city in mentioned_cities:
                    mentioned_cities.remove(city)

        # 4. Contextual assignment if cities are still unassigned but mentioned
        if mentioned_cities:
            if context.get("source") and not context.get("destination"):
                destination = mentioned_cities[0]
            elif context.get("destination") and not context.get("source"):
                source = mentioned_cities[0]
            elif not context.get("source") and not context.get("destination"):
                if len(mentioned_cities) >= 2:
                    source = mentioned_cities[0]
                    destination = mentioned_cities[1]
                else:
                    # Default to source if only one city is mentioned and no context exists
                    source = mentioned_cities[0]

        # 5. Preserve existing context values if not overwritten
        final_source = source if source else context.get("source")
        final_dest = destination if destination else context.get("destination")

        # Normalize aliases
        if final_source and final_source.lower() in CITY_ALIASES:
            final_source = CITY_ALIASES[final_source.lower()]
        if final_dest and final_dest.lower() in CITY_ALIASES:
            final_dest = CITY_ALIASES[final_dest.lower()]

        # 6. Action classification
        is_planning = any(w in text.lower() for w in ("plan", "trip", "travel", "go", "reach", "journey", "train", "flight", "bus", "book", "cost", "cheap", "fare", "price", "budget"))
        has_cities = bool(final_source or final_dest)
        in_planning_flow = bool(context.get("source") or context.get("destination"))

        action = "plan_trip" if (is_planning or has_cities or in_planning_flow) else "general_chat"

        budget_match = re.search(r"(?:₹|rs\.?|inr|under|within|budget(?:\s+of)?)\s*([0-9,]+)", text.lower())
        priority = "balanced"
        if any(w in text.lower() for w in ("cheap", "budget", "lowest cost")): priority = "budget"
        elif any(w in text.lower() for w in ("fast", "quick", "earliest")): priority = "fastest"
        elif "comfort" in text.lower(): priority = "comfortable"
        elif "safe" in text.lower(): priority = "safety"

        return {
            "action": action,
            "source": final_source,
            "destination": final_dest,
            "budget": int(budget_match.group(1).replace(",", "")) if budget_match else (context.get("budget") or None),
            "priority": priority if priority != "balanced" else (context.get("priority") or "balanced"),
        }
