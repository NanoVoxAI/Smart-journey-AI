from datetime import datetime
from typing import Any
from uuid import uuid4


def create_mock_booking(
    trip_id: str,
    station_name: str,
    recommendation: dict[str, Any]
) -> dict[str, Any]:
    booking_id = (
        f"FOOD-{uuid4().hex[:8].upper()}"
    )

    return {
        "status": "FOOD_BOOKING_AVAILABLE",
        "trip_id": trip_id,
        "booking_id": booking_id,
        "delivery_station": station_name,
        "restaurant": recommendation[
            "restaurant_name"
        ],
        "selected_items": [
            {
                "item": recommendation["item"],
                "quantity": 1,
                "price": recommendation["price"]
            }
        ],
        "total_amount": recommendation["price"],
        "booking_status": "MOCK_BOOKED",
        "booked_at": datetime.now().isoformat()
    }