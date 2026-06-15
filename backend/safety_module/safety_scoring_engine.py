import json
import re
from datetime import datetime
from pathlib import Path
from typing import Any

from .risk_zone_matcher import get_route_transport_risk


RULES_FILE = (
    Path(__file__).resolve().parent
    / "data"
    / "scoring_rules.json"
)


def load_scoring_rules() -> dict[str, Any]:
    with open(
        RULES_FILE,
        "r",
        encoding="utf-8"
    ) as file:
        return json.load(file)


def parse_duration_hours(duration: str) -> float:
    text = str(duration).strip().lower()

    hour_match = re.search(
        r"(\d+(?:\.\d+)?)\s*h",
        text
    )

    minute_match = re.search(
        r"(\d+)\s*m",
        text
    )

    hours = (
        float(hour_match.group(1))
        if hour_match
        else 0.0
    )

    minutes = (
        float(minute_match.group(1))
        if minute_match
        else 0.0
    )

    if hours == 0 and minutes == 0:
        raise ValueError(
            f"Unsupported duration format: {duration}"
        )

    return hours + (minutes / 60)


def parse_time(time_string: str) -> datetime:
    supported_formats = [
        "%I:%M %p",
        "%H:%M"
    ]

    cleaned_time = str(
        time_string
    ).strip().upper()

    for time_format in supported_formats:
        try:
            return datetime.strptime(
                cleaned_time,
                time_format
            )

        except ValueError:
            continue

    raise ValueError(
        f"Unsupported time format: {time_string}"
    )


def is_night_time(time_string: str) -> bool:
    parsed_time = parse_time(time_string)
    hour = parsed_time.hour

    return hour >= 21 or hour < 6


def get_itinerary_time(
    itinerary: list[dict[str, Any]],
    position: str
) -> str:
    if not itinerary:
        raise ValueError(
            "itinerary cannot be empty"
        )

    if position == "first":
        selected_item = itinerary[0]

    else:
        selected_item = itinerary[-1]

    if "time" not in selected_item:
        raise ValueError(
            "Itinerary item must contain time"
        )

    return str(selected_item["time"])


def determine_risk_level(
    score: int,
    risk_levels: dict[str, Any]
) -> str:
    for risk_level, limits in risk_levels.items():
        minimum = int(limits["minimum"])
        maximum = int(limits["maximum"])

        if minimum <= score <= maximum:
            return risk_level

    return "CRITICAL"


def calculate_safety_score(
    trip_data: dict[str, Any]
) -> dict[str, Any]:
    rules = load_scoring_rules()

    score = int(
        rules.get("starting_score", 100)
    )

    source = str(
        trip_data["source"]
    ).strip()

    destination = str(
        trip_data["destination"]
    ).strip()

    transport_mode = str(
        trip_data["transport"]["mode"]
    ).strip().title()

    duration = str(
        trip_data["transport"]["duration"]
    ).strip()

    itinerary = trip_data["itinerary"]

    # -----------------------------------------
    # 1. General transport penalty
    # -----------------------------------------

    general_transport_penalties = rules.get(
        "general_transport_penalties",
        {}
    )

    general_transport_penalty = int(
        general_transport_penalties.get(
            transport_mode,
            general_transport_penalties.get(
                "Unknown",
                5
            )
        )
    )

    score -= general_transport_penalty

    # -----------------------------------------
    # 2. Route + transport-specific penalty
    # -----------------------------------------

    route_transport_risk = (
        get_route_transport_risk(
            source=source,
            destination=destination,
            transport_mode=transport_mode
        )
    )

    route_penalty = int(
        route_transport_risk.get(
            "penalty",
            0
        )
    )

    score -= route_penalty

    # -----------------------------------------
    # 3. Departure and arrival time penalties
    # -----------------------------------------

    departure_time = get_itinerary_time(
        itinerary,
        "first"
    )

    arrival_time = get_itinerary_time(
        itinerary,
        "last"
    )

    time_penalties = rules.get(
        "time_penalties",
        {}
    )

    if is_night_time(departure_time):
        score -= int(
            time_penalties.get(
                "night_start",
                10
            )
        )

    if is_night_time(arrival_time):
        score -= int(
            time_penalties.get(
                "night_arrival",
                8
            )
        )

    # -----------------------------------------
    # 4. Long-duration penalty
    # -----------------------------------------

    duration_hours = parse_duration_hours(
        duration
    )

    long_duration_limit = float(
        rules.get(
            "long_duration_hours",
            10
        )
    )

    if duration_hours > long_duration_limit:
        score -= int(
            time_penalties.get(
                "long_duration",
                3
            )
        )

    # -----------------------------------------
    # 5. Restrict score between 0 and 100
    # -----------------------------------------

    score = max(
        0,
        min(100, score)
    )

    # -----------------------------------------
    # 6. Convert score into risk level
    # -----------------------------------------

    risk_level = determine_risk_level(
        score,
        rules["risk_levels"]
    )

    return {
        "safety_score": score,
        "risk_level": risk_level
    }