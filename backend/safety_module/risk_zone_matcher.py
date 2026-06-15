import json
from pathlib import Path
from typing import Any


DATA_FILE = (
    Path(__file__).resolve().parent
    / "data"
    / "risk_zones.json"
)


def load_risk_data() -> dict[str, Any]:
    with open(DATA_FILE, "r", encoding="utf-8") as file:
        return json.load(file)


def normalize_text(value: str) -> str:
    return " ".join(
        str(value).strip().lower().split()
    )


def get_route_transport_risk(
    source: str,
    destination: str,
    transport_mode: str
) -> dict[str, Any]:
    risk_data = load_risk_data()

    normalized_source = normalize_text(source)
    normalized_destination = normalize_text(destination)
    normalized_transport = normalize_text(transport_mode)

    for route in risk_data.get("routes", []):
        stored_source = normalize_text(
            route.get("source", "")
        )

        stored_destination = normalize_text(
            route.get("destination", "")
        )

        route_matches = (
            stored_source == normalized_source
            and stored_destination == normalized_destination
        )

        if not route_matches:
            continue

        transport_risks = route.get(
            "transport_risks",
            {}
        )

        for mode, risk_information in transport_risks.items():
            if normalize_text(mode) == normalized_transport:
                return {
                    "matched": True,
                    "source": source,
                    "destination": destination,
                    "transport_mode": transport_mode,
                    "penalty": int(
                        risk_information.get("penalty", 0)
                    ),
                    "risk_level": str(
                        risk_information.get(
                            "risk_level",
                            "LOW"
                        )
                    ).upper()
                }

        return {
            "matched": True,
            "source": source,
            "destination": destination,
            "transport_mode": transport_mode,
            "penalty": 5,
            "risk_level": "MODERATE"
        }

    default_risk = risk_data.get(
        "default_route_risk",
        {
            "risk_level": "LOW",
            "penalty": 0
        }
    )

    return {
        "matched": False,
        "source": source,
        "destination": destination,
        "transport_mode": transport_mode,
        "penalty": int(
            default_risk.get("penalty", 0)
        ),
        "risk_level": str(
            default_risk.get("risk_level", "LOW")
        ).upper()
    }