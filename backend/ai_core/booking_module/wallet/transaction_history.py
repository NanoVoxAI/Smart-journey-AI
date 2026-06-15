class TransactionHistory:

    def __init__(self):

        self.transactions = []

    def add_transaction(
        self,
        amount,
        transaction_type
    ):

        self.transactions.append(
            {
                "amount": amount,
                "type": transaction_type
            }
        )

    def get_transactions(self):

        return self.transactions