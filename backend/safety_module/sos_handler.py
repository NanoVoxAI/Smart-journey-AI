from typing import Any

from .alert_service import send_emergency_alerts
from .nearby_service_finder import (
    find_nearby_emergency_services
)


def handle_sos(
    sos_data: dict[str, Any]
) -> dict[str, Any]:
    location = sos_data["current_location"]

    latitude = float(location["lat"])
    longitude = float(location["lon"])

    nearby_services = (
        find_nearby_emergency_services(
            latitude,
            longitude
        )
    )

    police = nearby_services.get(
        "nearest_police"
    )

    hospital = nearby_services.get(
        "nearest_hospital"
    )

    alert_result = send_emergency_alerts(
        trip_id=sos_data["trip_id"],
        latitude=latitude,
        longitude=longitude,
        destination=sos_data["destination"]
    )

    return {
        "status": "SOS_TRIGGERED",
        "nearest_police": (
            police["name"]
            if police
            else "NOT_FOUND"
        ),
        "nearest_hospital": (
            hospital["name"]
            if hospital
            else "NOT_FOUND"
        ),
        "alert_sent": alert_result["alert_sent"]
    }