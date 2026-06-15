import json
from typing import Any

from .data_collector import (
    validate_sos_input,
    validate_trip_input
)
from .safety_scoring_engine import (
    calculate_safety_score
)
from .sos_handler import handle_sos


def process_request(
    input_data: dict[str, Any]
) -> dict[str, Any]:
    try:
        event = str(
            input_data.get("event", "")
        ).upper()

        if event == "SOS":
            validated_sos = validate_sos_input(
                input_data
            )

            return handle_sos(validated_sos)

        validated_trip = validate_trip_input(
            input_data
        )

        return calculate_safety_score(
            validated_trip
        )

    except (
        ValueError,
        TypeError,
        KeyError
    ) as error:
        return {
            "status": "ERROR",
            "message": str(error)
        }


def process_request_json(
    json_input: str
) -> str:
    try:
        input_data = json.loads(json_input)

        if not isinstance(input_data, dict):
            raise ValueError(
                "Input JSON must be an object"
            )

        output_data = process_request(input_data)

    except json.JSONDecodeError:
        output_data = {
            "status": "ERROR",
            "message": "Invalid JSON input"
        }

    except ValueError as error:
        output_data = {
            "status": "ERROR",
            "message": str(error)
        }

    return json.dumps(
        output_data,
        indent=2
    )