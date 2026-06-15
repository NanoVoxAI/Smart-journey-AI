import json
import os


def load_restaurants():

    current_dir = os.path.dirname(__file__)

    json_path = os.path.join(
        current_dir,
        "data",
        "restaurants.json"
    )

    with open(json_path, "r") as file:
        return json.load(file)


def get_restaurants(city):

    restaurants = load_restaurants()

    return restaurants.get(city, [])

def select_restaurants(
    city,
    food_preference=None,
    budget=None
):

    restaurants = get_restaurants(city)

    if not restaurants:
        return []

    filtered = restaurants

    if food_preference:

        filtered = [

            r

            for r in restaurants

            if food_preference.lower()
            in r["cuisine"].lower()

        ]

    if budget:

        filtered = [

            r

            for r in filtered

            if r["avg_cost"] <= budget

        ]

    return filtered