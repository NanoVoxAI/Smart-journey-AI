class TripHistory:

    trips = []

    @classmethod
    def add_trip(cls, trip):

        cls.trips.append(trip)

    @classmethod
    def get_trips(cls):

        return cls.trips