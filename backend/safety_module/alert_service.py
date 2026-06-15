import json
from pathlib import Path
from typing import Any


CONTACTS_FILE = (
    Path(__file__).resolve().parent
    / "data"
    / "emergency_contacts.json"
)


def load_emergency_contacts(
    user_id: str = "DEMO_USER"
) -> list[dict[str, Any]]:
    with open(
        CONTACTS_FILE,
        "r",
        encoding="utf-8"
    ) as file:
        data = json.load(file)

    for user in data.get("users", []):
        if user.get("user_id") == user_id:
            return user.get(
                "emergency_contacts",
                []
            )

    return []


def create_google_maps_url(
    latitude: float,
    longitude: float
) -> str:
    return (
        "https://www.google.com/maps/search/"
        f"?api=1&query={latitude},{longitude}"
    )


def send_emergency_alerts(
    trip_id: str,
    latitude: float,
    longitude: float,
    destination: str,
    user_id: str = "DEMO_USER"
) -> dict[str, Any]:
    contacts = load_emergency_contacts(user_id)

    maps_url = create_google_maps_url(
        latitude,
        longitude
    )

    message = (
        f"SOS alert for trip {trip_id}. "
        f"Destination: {destination}. "
        f"Current location: {maps_url}"
    )

    delivery_results = []

    for contact in contacts:
        delivery_results.append({
            "name": contact.get("name"),
            "phone": contact.get("phone"),
            "status": "SIMULATED_SENT"
        })

    alert_sent = (
        len(delivery_results) > 0
        and all(
            result["status"] == "SIMULATED_SENT"
            for result in delivery_results
        )
    )

    return {
        "alert_sent": alert_sent,
        "message": message,
        "google_maps_url": maps_url,
        "delivery_results": delivery_results
    }