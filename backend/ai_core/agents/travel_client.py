from travel_agent.travel_agent import generate_plan

from ai_core.config import USE_MOCK_TRAVEL


def get_travel_plan(payload=None):

    if payload is None:
        raise ValueError(
            "Travel payload cannot be None"
        )

    return generate_plan(
        source=payload["source"],
        destination=payload["destination"],
        budget=payload["budget"],
        preference=payload["priority"]
    )