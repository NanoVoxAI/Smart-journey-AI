class TravelExplainer:

    def build_prompt(
        self,
        trip_result
    ):

        return f"""
You are Smart Journey AI.

Explain the travel recommendation below in a clear and friendly way.

Travel Recommendation:
{trip_result}

Mention:
- Transport mode
- Total cost
- Safety score
- Booking status

Keep the answer concise.
"""