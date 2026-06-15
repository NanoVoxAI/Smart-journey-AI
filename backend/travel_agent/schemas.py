# schemas.py

TRAVEL_RESPONSE_TEMPLATE = {
    "trip_id": "",

    "recommended_plan": {
        "transport": {
            "mode": "",
            "cost": 0,
            "duration": ""
        },

        "stay": {
            "type": "",
            "cost": 0
        },

        "food": {
            "estimated_cost": 0
        },

        "local_transport": {
            "cost": 0
        },

        "total_cost": 0,

        "travel_score": 0,

        "reason": ""
    },

    "alternative_plans": [],

    "itinerary": []
}