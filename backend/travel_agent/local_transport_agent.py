import json
import os


def load_local_transport():

    current_dir = os.path.dirname(__file__)

    json_path = os.path.join(
        current_dir,
        "data",
        "local_transport.json"
    )

    with open(json_path, "r") as file:
        return json.load(file)


def choose_option(options, preference):

    if preference == "cheapest":

        return min(
            options,
            key=lambda x: x["cost"]
        )

    elif preference == "comfort":

        return max(
            options,
            key=lambda x: x["comfort"]
        )

    else:  # balanced

        return max(
            options,
            key=lambda x:
            (x["comfort"] * 2)
            - (x["cost"] / 100)
        )


def generate_local_transport_plan(
    destination,
    preference="balanced",
    available_budget=None
):

    data = load_local_transport()

    city_data = data.get(destination)

    if city_data is None:

        return None

    # Budget-aware selection
    if available_budget is not None:

        if available_budget <= 500:

            preference = "cheapest"

        elif available_budget <= 1500:

            preference = "balanced"

        else:

            preference = "comfort"

    home_to_boarding = choose_option(
        city_data["home_to_boarding"],
        preference
    )

    arrival_to_hotel = choose_option(
        city_data["arrival_to_hotel"],
        preference
    )

    city_travel = choose_option(
        city_data["city_travel"],
        preference
    )

    hotel_to_boarding = choose_option(
        city_data["hotel_to_boarding"],
        preference
    )

    boarding_to_home = choose_option(
        city_data["boarding_to_home"],
        preference
    )

    total_cost = (
        home_to_boarding["cost"]
        + arrival_to_hotel["cost"]
        + city_travel["cost"]
        + hotel_to_boarding["cost"]
        + boarding_to_home["cost"]
    )

    return {

        "home_to_boarding":
            home_to_boarding,

        "arrival_to_hotel":
            arrival_to_hotel,

        "city_travel":
            city_travel,

        "hotel_to_boarding":
            hotel_to_boarding,

        "boarding_to_home":
            boarding_to_home,

        "total_cost":
            total_cost
    }
