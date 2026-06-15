class RiskMonitor:

    def analyze(
        self,
        safety_score,
        risk_level
    ):

        if risk_level == "CRITICAL":

            return {
                "warning": True,
                "message":
                "Unsafe route detected. Travel not recommended."
            }

        if safety_score < 50:

            return {
                "warning": True,
                "message":
                "Safety score is low. Consider alternate routes."
            }

        return {
            "warning": False,
            "message":
            "Route appears safe."
        }