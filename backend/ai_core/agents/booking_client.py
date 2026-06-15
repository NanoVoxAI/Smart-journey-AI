from ai_core.booking_module.booking_agent import BookingAgent

booking_agent = BookingAgent()


def create_booking(amount):

    return booking_agent.book_trip(amount)