# budget_optimizer.py

def optimize_budget(total_cost, budget):

    if total_cost <= budget:

        return {
            "optimized": False,
            "stay_type": "Budget Hotel",
            "stay_cost": 1800,
            "new_total_cost": total_cost,
            "message": "Trip already within budget."
        }

    optimized_total = total_cost - 1000

    return {
        "optimized": True,
        "stay_type": "Hostel",
        "stay_cost": 800,
        "new_total_cost": optimized_total,
        "message": "Budget Hotel replaced with Hostel to reduce trip cost."
    }