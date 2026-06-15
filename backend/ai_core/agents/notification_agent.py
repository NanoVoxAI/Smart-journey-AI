class NotificationAgent:

    def generate_alert(
        self,
        travel_plan
    ):

        itinerary = (
            travel_plan
            ["itinerary"][0]
            ["time"]
            if "itinerary" in travel_plan
            else "06:30 AM"
        )

        return (
            f"Reminder: Your trip "
            f"starts at {itinerary}"
        )