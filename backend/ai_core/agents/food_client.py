from food_module.food_agent import FoodAgent


def get_food_plan(destination):

    agent = FoodAgent()

    return agent.get_recommendations(
        destination
    )