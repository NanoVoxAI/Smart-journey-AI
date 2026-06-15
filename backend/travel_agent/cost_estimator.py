# cost_estimator.py

def estimate_total_cost(
    transport_cost,
    stay_cost,
    food_cost,
    local_transport_cost
):

    total_cost = (
        transport_cost
        + stay_cost
        + food_cost
        + local_transport_cost
    )

    return total_cost