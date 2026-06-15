import json
from typing import Any

from .booking_service import create_mock_booking
from .data_collector import validate_food_input
from .food_recommender import recommend_food
from .restaurant_finder import (
    find_restaurants_at_station
)
from .station_finder import find_next_station


def process_food_request(
    input_data: dict[str, Any]
) -> dict[str, Any]:
    try:
        food_data = validate_food_input(
            input_data
        )

        transport_mode = str(
            food_data["transport"]["mode"]
        ).strip().lower()

        if transport_mode != "train":
            return {
                "status": "FOOD_BOOKING_NOT_AVAILABLE",
                "reason": (
                    "This feature is currently available "
                    "only for train journeys"
                )
            }

        next_station = find_next_station(
            food_data["transport"]
        )

        if not next_station:
            return {
                "status": "FOOD_BOOKING_NOT_AVAILABLE",
                "reason": "Next station could not be identified"
            }

        station_name = next_station[
            "station_name"
        ]

        restaurants = find_restaurants_at_station(
            station_name
        )

        if not restaurants:
            return {
                "status": "NO_RESTAURANTS_FOUND",
                "delivery_station": station_name
            }

        recommendation = recommend_food(
            restaurants,
            food_data["food_preferences"]
        )

        if not recommendation:
            return {
                "status": "NO_MATCHING_FOOD_FOUND",
                "delivery_station": station_name
            }

        return create_mock_booking(
            trip_id=food_data["trip_id"],
            station_name=station_name,
            recommendation=recommendation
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


def process_food_request_json(
    json_input: str
) -> str:
    try:
        input_data = json.loads(json_input)

        if not isinstance(input_data, dict):
            raise ValueError(
                "Input JSON must be an object"
            )

        output = process_food_request(input_data)

    except json.JSONDecodeError:
        output = {
            "status": "ERROR",
            "message": "Invalid JSON input"
        }

    except ValueError as error:
        output = {
            "status": "ERROR",
            "message": str(error)
        }

    return json.dumps(
        output,
        indent=2
    )