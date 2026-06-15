import uuid
from ai_core.booking_module.trip_history import TripHistory
from ai_core.booking_module.wallet.wallet_manager import WalletManager
from ai_core.booking_module.wallet.transaction_history import TransactionHistory

class BookingAgent:

    def __init__(self):

        self.wallet = WalletManager()

        self.history = TransactionHistory()

    def book_trip(
        self,
        amount
    ):

        wallet_result = self.wallet.deduct(amount)

        if not wallet_result["success"]:

            return {
                "status": "FAILED",
                "message": "Insufficient Funds"
            }
        
        booking_id = str(uuid.uuid4())[:8]
        TripHistory.add_trip({
            "booking_id": booking_id,
            "amount": amount
        })

        self.history.add_transaction(
            amount,
            "BOOKING"
        )
      
        return {
            "booking_id": booking_id,
            "status": "SUCCESS",
            "amount": amount,
            "remaining_balance":
                wallet_result["remaining_balance"]
        }