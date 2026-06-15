from ai_core.booking_module.wallet.wallet_manager import WalletManager
from ai_core.booking_module.wallet.balance_tracker import BalanceTracker

wallet = WalletManager()


def check_wallet(total_cost):

    balance = wallet.get_balance()

    can_afford = (
        BalanceTracker.can_afford(
            balance,
            total_cost
        )
    )

    return {
        "wallet_balance": balance,
        "amount_required": total_cost,
        "can_afford": can_afford,
        "remaining_balance":
            balance - total_cost
            if can_afford
            else balance
    }