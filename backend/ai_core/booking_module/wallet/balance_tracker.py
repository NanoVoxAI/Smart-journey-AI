class BalanceTracker:

    @staticmethod
    def can_afford(
        wallet_balance,
        trip_cost
    ):

        return wallet_balance >= trip_cost