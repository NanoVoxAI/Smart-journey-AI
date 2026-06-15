# route_finder.py

import json
import os


def load_routes():

    current_dir = os.path.dirname(__file__)

    json_path = os.path.join(
        current_dir,
        "data",
        "routes.json"
    )

    with open(json_path, "r") as file:
        return json.load(file)


def find_routes(source, destination):

    routes_data = load_routes()

    for route in routes_data:

        match_forward = (
            route["source"].lower() == source.lower()
            and
            route["destination"].lower() == destination.lower()
        )
        match_reverse = (
            route["source"].lower() == destination.lower()
            and
            route["destination"].lower() == source.lower()
        )

        if match_forward or match_reverse:

            distance = route["distance"]

            return {

                "distance": distance,

                "train": {
                    "cost": round(distance * 2),
                    "duration": f"{round(distance / 50)}h",
                    "comfort": 8
                },

                "bus": {
                    "cost": round(distance * 3),
                    "duration": f"{round(distance / 60)}h",
                    "comfort": 7
                },

                "flight": {
                    "cost": round(distance * 8),
                    "duration": f"{max(1, round(distance / 500))}h",
                    "comfort": 9
                }

            }

    return None