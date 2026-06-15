# itinerary_generator.py
import json
import os
from datetime import datetime, timedelta

def load_boarding_points():

    current_dir = os.path.dirname(__file__)

    json_path = os.path.join(
        current_dir,
        "data",
        "boarding_points.json"
    )

    with open(json_path, "r") as file:
        return json.load(file)
    
def get_boarding_point(city, transport_mode):

    data = load_boarding_points()

    city_data = data.get(city)

    if city_data is None:
        return city

    if transport_mode == "train":

        return city_data["train_station"]

    elif transport_mode == "bus":

        return city_data["bus_stand"]

    elif transport_mode == "flight":

        return city_data["airport"]

    return city
    
def generate_itinerary(source,destination,transport_mode,transport_info,local_transport,hotel,travel_duration):

        source_boarding = get_boarding_point(
            source,
            transport_mode
        )

        destination_boarding = get_boarding_point(
            destination,
            transport_mode
        )

        departure_time = datetime.strptime(
            transport_info["departure_time"],
            "%I:%M %p"
        )

        home_departure_time = (
            departure_time
            - timedelta(minutes=45)
        )

        arrival_time = datetime.strptime(
            transport_info["arrival_time"],
            "%I:%M %p"
        )

        hotel_arrival_time = (
            arrival_time
            + timedelta(minutes=30)
        )

        checkin_time = (
            hotel_arrival_time
            + timedelta(minutes=30)
        )

        explore_time = (
            checkin_time
            + timedelta(minutes=90)
        )

        # Boarding Message

        if transport_mode == "train":

            boarding_text = (
                f"Board "
                f"{transport_info['train_name']} "
                f"({transport_info['train_no']}) "
                f"from {source_boarding}"
            )

        elif transport_mode == "flight":
            boarding_text = (
                f"Board "
                f"{transport_info['operator']} "
                f"({transport_info['flight_no']}) "
                f"from {source_boarding}"
            )

        elif transport_mode == "bus":

            boarding_text = (
                f"Board "
                f"{transport_info['operator']} "
                f"({transport_info['bus_type']}) "
                f"from {source_boarding}"
            )
        else:

            boarding_text = (
                f"Board "
                f"{transport_mode.capitalize()}"
            )

        return [

            {
                "time":
                    home_departure_time.strftime(
                        "%I:%M %p"
                    ),
                "activity":
                    f"Travel from Home to {source_boarding} via "
                    f"{local_transport['home_to_boarding']['mode']} "
                    f"({local_transport['home_to_boarding']['provider']})"
            },

            {
                "time":
                    departure_time.strftime(
                        "%I:%M %p"
                    ),
                "activity": boarding_text
            },

            {
                "time":
                    arrival_time.strftime(
                        "%I:%M %p"
                    ),
                "activity":
                    f"Arrive at {destination_boarding}"
            },

            {
                "time":
                    hotel_arrival_time.strftime(
                        "%I:%M %p"
                    ),
                "activity":
                    f"Travel to Hotel via "
                    f"{local_transport['arrival_to_hotel']['mode']} "
                    f"({local_transport['arrival_to_hotel']['provider']})"
            },

            {
                "time":
                    checkin_time.strftime(
                        "%I:%M %p"
                    ),
                "activity":
                    f"Check-in at {hotel['name']}"
            },

            {
                "time":
                    explore_time.strftime(
                        "%I:%M %p"
                    ),
                "activity":
                    f"Start exploring {destination}"
            }
        ]