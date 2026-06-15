import sys
import os
import json

sys.path.append(
    os.path.abspath(
        os.path.join(
            os.path.dirname(__file__),
            ".."
        )
    )
)

from travel_agent import generate_plan

result = generate_plan(
    "Patna",
    "Chandigarh",
    20000,
    "Comfortable",
)

print(
    json.dumps(
        result,
        indent=4
    )
)