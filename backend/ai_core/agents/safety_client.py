from safety_module.safety_agent import process_request


def get_safety_score(payload=None):

    if payload is None:
        raise ValueError(
            "Safety payload cannot be None"
        )

    return process_request(payload)