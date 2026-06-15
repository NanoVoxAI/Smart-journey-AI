from travel_agent.route_finder import find_routes

from travel_agent.transport_comparator import (
    recommend_transport
)

from travel_agent.itinerary_generator import (
    generate_itinerary
)

from travel_agent.budget_optimizer import (
    optimize_budget
)

from travel_agent.hotel_selector import (
    select_hotel
)

from travel_agent.restaurant_selector import (
    select_restaurants
)

from travel_agent.transport_selector import (
    get_transport_details
)

from travel_agent.local_transport_agent import (
    generate_local_transport_plan
)


def generate_plan(source, destination, budget, preference="balanced"):

    routes = find_routes(
        source,
        destination
    )

    recommendation = recommend_transport(
        routes,
        budget,
        preference
    )

    best_mode = recommendation["recommended"]

    best_route = routes[best_mode]

    transport_info = get_transport_details(
        best_mode,
        preference
    )

    actual_transport_cost = round(
        best_route["cost"]
        * transport_info["price_multiplier"]
    )

    hotel_budget = (
        budget
        - actual_transport_cost
        - 800
        - 340
    )
    
    # Select Hotel
    selected_hotel = select_hotel(
        destination,
        hotel_budget,
        preference
    )

    # Restaurant Recommendations
    restaurant_recommendations = select_restaurants(
        destination,
        budget=800
    )

    local_transport_budget = (
        budget
        - actual_transport_cost
        - selected_hotel["cost"]
        - 800
    )


    local_transport = generate_local_transport_plan(
        destination,
        preference,
        local_transport_budget
    )

    # Total Cost Calculation
    total_cost = (
        actual_transport_cost
        + selected_hotel["cost"]
        + 800
        + local_transport["total_cost"]
    )

    optimization = optimize_budget(
        total_cost,
        budget
    )

    itinerary = generate_itinerary(
        source,
        destination,
        best_mode,
        transport_info,
        local_transport,
        selected_hotel,
        best_route["duration"]
    )

    alternative_plans = []

    for mode, details in routes.items():

        if mode == "distance":
            continue

        if mode != best_mode:

            alt_transport = get_transport_details(
                mode,
                preference
            )

            alt_cost = round(
                details["cost"]
                * alt_transport["price_multiplier"]
            )

            plan = {

                "transport": mode.capitalize(),

                "cost": alt_cost,

                "duration": details["duration"],

                "travel_score":
                    recommendation["all_scores"][mode]
            }

            for key, value in alt_transport.items():

                if key != "price_multiplier":
                    plan[key] = value

            alternative_plans.append(plan)

    result = {

        "trip_id": "TRIP001",

        "recommended_plan": {

            "route": {
                "source": source,
                "destination": destination,
                "distance": routes["distance"]
            },

            "transport": {

                "mode": best_mode.capitalize(),

                "cost": actual_transport_cost,

                "duration": best_route["duration"],

                **{
                    k: v
                    for k, v in transport_info.items()
                    if k != "price_multiplier"
                }
            },

            "stay": {
                "name": selected_hotel["name"],
                "category": selected_hotel["category"],
                "cost": selected_hotel["cost"],
                "rating": selected_hotel["rating"]
            },

            "food": {
                "estimated_cost": 800
            },

            "local_transport": local_transport,

            "total_cost":
                optimization["new_total_cost"],

            "travel_score":
                recommendation["score"],

            "optimized":
                optimization["optimized"],

            "optimization_message":
                optimization["message"],

            "budget_status":
                "WITHIN_BUDGET"
                if optimization["new_total_cost"] <= budget
                else "OVER_BUDGET",

            "remaining_amount":
                max(
                    0,
                    budget - optimization["new_total_cost"]
                ),

            "extra_required":
                max(
                    0,
                    optimization["new_total_cost"] - budget
                ),

            "reason":
                "Best balance of cost, comfort and budget."
        },

        "alternative_plans": alternative_plans,

        "restaurant_recommendations":
            restaurant_recommendations,

        "itinerary": itinerary
    }

    return result