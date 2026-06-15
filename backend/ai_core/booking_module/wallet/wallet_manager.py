class WalletManager:

    balance = 10000

    def get_balance(self):

        return WalletManager.balance

    def deposit(self, amount):

        WalletManager.balance += amount

        return WalletManager.balance

    def deduct(self, amount):

        if amount > WalletManager.balance:

            return {
                "success": False
            }

        WalletManager.balance -= amount

        return {
            "success": True,
            "remaining_balance":
                WalletManager.balance
        }