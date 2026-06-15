class ConversationMemory:

    history = []

    @classmethod
    def add_message(
        cls,
        role,
        content
    ):

        cls.history.append({
            "role": role,
            "content": content
        })

    @classmethod
    def get_history(cls):

        return cls.history