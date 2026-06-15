import json
import math
from pathlib import Path
from typing import Any


SERVICES_FILE = (
    Path(__file__).resolve().parent
    / "data"
    / "emergency_services.json"
)


def load_emergency_services() -> list[dict[str, Any]]:
    with open(
        SERVICES_FILE,
        "r",
        encoding="utf-8"
    ) as file:
        data = json.load(file)

    return data.get("services", [])


def calculate_distance_km(
    latitude_1: float,
    longitude_1: float,
    latitude_2: float,
    longitude_2: float
) -> float:
    earth_radius = 6371.0

    lat_1 = math.radians(latitude_1)
    lat_2 = math.radians(latitude_2)

    delta_lat = math.radians(
        latitude_2 - latitude_1
    )

    delta_lon = math.radians(
        longitude_2 - longitude_1
    )

    value = (
        math.sin(delta_lat / 2) ** 2
        + math.cos(lat_1)
        * math.cos(lat_2)
        * math.sin(delta_lon / 2) ** 2
    )

    angular_distance = 2 * math.atan2(
        math.sqrt(value),
        math.sqrt(1 - value)
    )

    return earth_radius * angular_distance


def find_nearest_service(
    latitude: float,
    longitude: float,
    service_type: str
) -> dict[str, Any] | None:
    services = load_emergency_services()

    matching_services = [
        service
        for service in services
        if str(service.get("type", "")).upper()
        == service_type.upper()
    ]

    if not matching_services:
        return None

    nearest_service = None
    nearest_distance = float("inf")

    for service in matching_services:
        distance = calculate_distance_km(
            latitude,
            longitude,
            float(service["latitude"]),
            float(service["longitude"])
        )

        if distance < nearest_distance:
            nearest_distance = distance
            nearest_service = service.copy()

    if nearest_service is None:
        return None

    nearest_service["distance_km"] = round(
        nearest_distance,
        2
    )

    return nearest_service


def find_nearby_emergency_services(
    latitude: float,
    longitude: float
) -> dict[str, Any]:
    nearest_police = find_nearest_service(
        latitude,
        longitude,
        "POLICE"
    )

    nearest_hospital = find_nearest_service(
        latitude,
        longitude,
        "HOSPITAL"
    )

    return {
        "nearest_police": nearest_police,
        "nearest_hospital": nearest_hospital
    }