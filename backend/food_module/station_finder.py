import json
from pathlib import Path
from typing import Any


STATIONS_FILE = (
    Path(__file__).resolve().parent
    / "data"
    / "stations.json"
)


def load_stations() -> list[dict[str, Any]]:
    with open(
        STATIONS_FILE,
        "r",
        encoding="utf-8"
    ) as file:
        data = json.load(file)

    return data.get("stations", [])


def find_next_station(
    transport_data: dict[str, Any]
) -> dict[str, Any] | None:
    if transport_data.get("next_station"):
        return {
            "station_name": transport_data["next_station"],
            "arrival_time": transport_data.get(
                "next_station_arrival",
                "UNKNOWN"
            )
        }

    current_station = str(
        transport_data.get("current_station", "")
    ).strip().lower()

    for station in load_stations():
        stored_station = str(
            station.get("station_name", "")
        ).strip().lower()

        if stored_station == current_station:
            next_stations = station.get(
                "next_stations",
                []
            )

            if next_stations:
                return next_stations[0]

    return None