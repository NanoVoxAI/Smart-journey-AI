from typing import Any


def recommend_food(
    restaurants: list[dict[str, Any]],
    preferences: dict[str, Any]
) -> dict[str, Any] | None:
    diet = str(
        preferences.get("diet", "Any")
    ).strip().lower()

    meal_type = str(
        preferences.get("meal_type", "Any")
    ).strip().lower()

    max_budget = float(
        preferences.get("max_budget", 500)
    )

    recommendations = []

    for restaurant in restaurants:
        for item in restaurant.get("menu", []):
            item_diet = str(
                item.get("diet", "")
            ).strip().lower()

            item_meal_type = str(
                item.get("meal_type", "")
            ).strip().lower()

            price = float(
                item.get("price", 0)
            )

            diet_matches = (
                diet == "any"
                or item_diet == diet
            )

            meal_matches = (
                meal_type == "any"
                or item_meal_type == meal_type
            )

            if (
                diet_matches
                and meal_matches
                and price <= max_budget
            ):
                recommendations.append({
                    "restaurant_id": restaurant[
                        "restaurant_id"
                    ],
                    "restaurant_name": restaurant[
                        "name"
                    ],
                    "restaurant_rating": restaurant[
                        "rating"
                    ],
                    "item_id": item["item_id"],
                    "item": item["name"],
                    "price": price
                })

    if not recommendations:
        return None

    recommendations.sort(
        key=lambda item: (
            -item["restaurant_rating"],
            item["price"]
        )
    )

    return recommendations[0]