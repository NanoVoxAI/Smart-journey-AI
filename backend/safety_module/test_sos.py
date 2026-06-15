import json

from safety_module.safety_agent import (
    process_request_json
)


sos_input = {
    "event": "SOS",
    "trip_id": "TRIP001",
    "current_location": {
        "lat": 12.0168,
        "lon": 70.9558
    },
    "transport_mode": "Bike",
    "destination": "Bangalore"
}


sos_json = json.dumps(sos_input)

result = process_request_json(sos_json)

print(result)