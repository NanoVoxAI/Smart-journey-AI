import json
import os


def load_transport_details():

    current_dir = os.path.dirname(__file__)

    json_path = os.path.join(
        current_dir,
        "data",
        "transport_details.json"
    )

    with open(json_path, "r") as file:
        return json.load(file)


def get_transport_details(
    mode,
    preference="balanced"
):

    data = load_transport_details()

    mode = mode.lower()

    options = data.get(mode, [])

    if not options:
        return {}

    if preference == "cheapest":
        return options[0]

    elif preference == "comfortable":
        return options[-1]

    return options[len(options) // 2]