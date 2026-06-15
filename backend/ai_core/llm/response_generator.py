class ResponseGenerator:
    def generate(self, travel_plan, safety, decision, booking):
        recommended = travel_plan["recommended_plan"]
        transport = recommended["transport"]["mode"]
        cost = recommended["total_cost"]
        safety_score = safety["safety_score"]

        if not decision["approved"]:
            return (
                f"I found {transport} as the best available option at approximately ₹{cost}, "
                f"with a safety score of {safety_score}/100. I cannot approve it yet because "
                f"{decision['reason'].lower()}."
            )
        if booking.get("status") == "SUCCESS":
            return (
                f"Your {transport} journey has been booked for approximately ₹{cost}. "
                f"The route safety score is {safety_score}/100. Booking ID: {booking['booking_id']}."
            )
        return (
            f"I recommend {transport} at an estimated total cost of ₹{cost}. "
            f"The route safety score is {safety_score}/100. The trip is approved, "
            "but no booking has been made yet; please confirm before payment."
        )
