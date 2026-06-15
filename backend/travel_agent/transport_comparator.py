# transport_comparator.py

def calculate_travel_score(cost,comfort,duration_hours,budget):

    score = 50

    # Cost Score
    if cost <= budget:
        score += 20
    else:
        score -= 20

    # Comfort Score
    score += comfort * 3

    # Time Score
    score -= duration_hours

    # Cost Penalty
    score -= cost / 500
    return round(score, 2)

def recommend_transport(routes, budget,preference):

    scores = {}
    distance = routes["distance"]

    for mode, details in routes.items():

        if mode == "distance":
            continue

        duration_hours = int(
            details["duration"].replace("h", "")
        )

        score = calculate_travel_score(
            cost=details["cost"],
            comfort=details["comfort"],
            duration_hours=duration_hours,
            budget=budget
        )

        # User Preference Logic

        if preference == "fastest":

            score += (50 - duration_hours)

        elif preference == "cheapest":

            score -= details["cost"] / 100

        elif preference == "comfortable":

            score += details["comfort"] * 5

        if mode == "flight":

            # Long distance bonus
            if distance > 1000 and budget >= details["cost"]:
                score += 20

            # Short distance penalty
            if distance < 250:
                score -= 40

        scores[mode] = score

    best_mode = max(scores, key=scores.get)

    return {
        "recommended": best_mode,
        "score": scores[best_mode],
        "all_scores": scores
    }