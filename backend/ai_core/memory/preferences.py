class UserPreferences:

    preferences = {
        "priority": "safety",
        "transport": "Train"
    }

    @classmethod
    def get_preferences(cls):

        return cls.preferences

    @classmethod
    def update_preferences(
        cls,
        data
    ):

        cls.preferences.update(data)