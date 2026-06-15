import json

from safety_module.safety_agent import (
    process_request_json
)


trip_input = {
    "trip_id": "TRIP003",
    "transport": {
        "mode": "Bike",
        "duration": "7h"
    },
    "source": "Visakhapatnam",
    "destination": "Ahmedabad",
    "itinerary": [
        {
            "time": "06:30 AM",
            "activity": "Board"
        },
        {
            "time": "01:30 PM",
            "activity": "Reach"
        }
    ]
}


result = process_request_json(
    json.dumps(trip_input)
)

print(result)