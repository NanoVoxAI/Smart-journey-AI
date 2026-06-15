import json

from food_module.food_agent import (
    process_food_request_json
)


train_input = {
    "trip_id": "TRIP001",
    "transport": {
        "mode": "Train",
        "train_number": "12675",
        "current_station": "Salem Junction",
        "next_station": "Erode Junction",
        "next_station_arrival": "09:30 AM"
    },
    "source": "Chennai",
    "destination": "Coimbatore",
    "food_preferences": {
        "diet": "Vegetarian",
        "max_budget": 250,
        "meal_type": "Breakfast"
    }
}


print(
    process_food_request_json(
        json.dumps(train_input)
    )
)