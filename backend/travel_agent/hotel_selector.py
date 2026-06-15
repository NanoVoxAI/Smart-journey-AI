import json
import os


def load_hotels():

    current_dir = os.path.dirname(__file__)

    json_path = os.path.join(
        current_dir,
        "data",
        "hotels.json"
    )

    with open(json_path, "r") as file:
        return json.load(file)


def get_hotels(city):

    hotels = load_hotels()

    return hotels.get(city, [])

def select_hotel(
    city,
    hotel_budget,
    preference="balanced"
):

    hotels = get_hotels(city)

    if not hotels:
        return None

    affordable_hotels = [

        hotel

        for hotel in hotels

        if hotel["cost"] <= hotel_budget    

    ]

    if not affordable_hotels:
        return min(
            hotels,
            key=lambda x: x["cost"]
        )

    if preference == "budget":

        return min(
            affordable_hotels,
            key=lambda x: x["cost"]
        )

    elif preference == "comfortable":

        return max(
            affordable_hotels,
            key=lambda x: x["rating"]
        )

    else:

        return max(
            affordable_hotels,
            key=lambda x: x["rating"]
        )