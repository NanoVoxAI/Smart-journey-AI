import sys
import os

sys.path.append(
    os.path.dirname(
        os.path.dirname(__file__)
    )
)

from local_transport_agent import (
    generate_local_transport_plan
)

result = generate_local_transport_plan(
    "Trichy",
    "Chennai"
)

print(result)