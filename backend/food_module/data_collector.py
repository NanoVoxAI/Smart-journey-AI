from typing import Any


def validate_food_input(
    data: dict[str, Any]
) -> dict[str, Any]:
    required_fields = [
        "trip_id",
        "transport",
        "source",
        "destination",
        "food_preferences"
    ]

    missing_fields = [
        field
        for field in required_fields
        if field not in data
    ]

    if missing_fields:
        raise ValueError(
            f"Missing food fields: {', '.join(missing_fields)}"
        )

    transport = data["transport"]

    if not isinstance(transport, dict):
        raise ValueError(
            "transport must be a JSON object"
        )

    if "mode" not in transport:
        raise ValueError(
            "transport.mode is required"
        )

    preferences = data["food_preferences"]

    if not isinstance(preferences, dict):
        raise ValueError(
            "food_preferences must be a JSON object"
        )

    return {
        "trip_id": str(data["trip_id"]),
        "transport": transport,
        "source": str(data["source"]),
        "destination": str(data["destination"]),
        "food_preferences": preferences
    }