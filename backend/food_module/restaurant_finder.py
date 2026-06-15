import json
from pathlib import Path
from typing import Any


RESTAURANTS_FILE = (
    Path(__file__).resolve().parent
    / "data"
    / "restaurants.json"
)


def load_restaurants() -> list[dict[str, Any]]:
    with open(
        RESTAURANTS_FILE,
        "r",
        encoding="utf-8"
    ) as file:
        data = json.load(file)

    return data.get("restaurants", [])


def find_restaurants_at_station(
    station_name: str
) -> list[dict[str, Any]]:
    normalized_station = station_name.strip().lower()

    restaurants = []

    for restaurant in load_restaurants():
        restaurant_station = str(
            restaurant.get("station", "")
        ).strip().lower()

        if (
            restaurant_station == normalized_station
            and restaurant.get(
                "delivery_available",
                False
            )
        ):
            restaurants.append(restaurant)

    restaurants.sort(
        key=lambda item: float(
            item.get("rating", 0)
        ),
        reverse=True
    )

    return restaurants