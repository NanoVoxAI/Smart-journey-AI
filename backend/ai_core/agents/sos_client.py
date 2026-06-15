def trigger_sos(location):

    return {
        "status": "SOS_TRIGGERED",
        "location": location,
        "nearest_police_station":
            "Gandhipuram Police Station",
        "nearest_hospital":
            "KG Hospital",
        "alert_sent": True
    }