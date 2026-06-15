from typing import Any


def validate_trip_input(
    data: dict[str, Any]
) -> dict[str, Any]:
    required_fields = [
        "trip_id",
        "transport",
        "source",
        "destination",
        "itinerary"
    ]

    missing_fields = [
        field
        for field in required_fields
        if field not in data
    ]

    if missing_fields:
        raise ValueError(
            f"Missing trip fields: {', '.join(missing_fields)}"
        )

    if not isinstance(data["transport"], dict):
        raise ValueError(
            "transport must be a JSON object"
        )

    if "mode" not in data["transport"]:
        raise ValueError(
            "transport.mode is required"
        )

    if "duration" not in data["transport"]:
        raise ValueError(
            "transport.duration is required"
        )

    if not isinstance(data["itinerary"], list):
        raise ValueError(
            "itinerary must be a JSON array"
        )

    if not data["itinerary"]:
        raise ValueError(
            "itinerary cannot be empty"
        )

    source = str(data["source"]).strip()
    destination = str(data["destination"]).strip()
    transport_mode = str(
        data["transport"]["mode"]
    ).strip()

    duration = str(
        data["transport"]["duration"]
    ).strip()

    if not source:
        raise ValueError(
            "source cannot be empty"
        )

    if not destination:
        raise ValueError(
            "destination cannot be empty"
        )

    if not transport_mode:
        raise ValueError(
            "transport.mode cannot be empty"
        )

    if not duration:
        raise ValueError(
            "transport.duration cannot be empty"
        )

    for index, item in enumerate(data["itinerary"]):
        if not isinstance(item, dict):
            raise ValueError(
                f"itinerary item {index} must be a JSON object"
            )

        if "time" not in item:
            raise ValueError(
                f"itinerary item {index} is missing time"
            )

        if "activity" not in item:
            raise ValueError(
                f"itinerary item {index} is missing activity"
            )

    return {
        "trip_id": str(data["trip_id"]).strip(),
        "transport": {
            "mode": transport_mode,
            "duration": duration
        },
        "source": source,
        "destination": destination,
        "itinerary": data["itinerary"]
    }


def validate_sos_input(
    data: dict[str, Any]
) -> dict[str, Any]:
    required_fields = [
        "event",
        "trip_id",
        "current_location",
        "transport_mode",
        "destination"
    ]

    missing_fields = [
        field
        for field in required_fields
        if field not in data
    ]

    if missing_fields:
        raise ValueError(
            f"Missing SOS fields: {', '.join(missing_fields)}"
        )

    if str(data["event"]).strip().upper() != "SOS":
        raise ValueError(
            "event must be SOS"
        )

    location = data["current_location"]

    if not isinstance(location, dict):
        raise ValueError(
            "current_location must be a JSON object"
        )

    if "lat" not in location:
        raise ValueError(
            "current_location.lat is required"
        )

    if "lon" not in location:
        raise ValueError(
            "current_location.lon is required"
        )

    try:
        latitude = float(location["lat"])
        longitude = float(location["lon"])

    except (TypeError, ValueError):
        raise ValueError(
            "lat and lon must be valid numbers"
        )

    if not -90 <= latitude <= 90:
        raise ValueError(
            "latitude must be between -90 and 90"
        )

    if not -180 <= longitude <= 180:
        raise ValueError(
            "longitude must be between -180 and 180"
        )

    return {
        "event": "SOS",
        "trip_id": str(data["trip_id"]).strip(),
        "current_location": {
            "lat": latitude,
            "lon": longitude
        },
        "transport_mode": str(
            data["transport_mode"]
        ).strip(),
        "destination": str(
            data["destination"]
        ).strip()
    }