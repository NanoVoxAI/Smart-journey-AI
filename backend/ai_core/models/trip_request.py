from pydantic import BaseModel


class TripRequest(BaseModel):
    source: str
    destination: str
    budget: int
    priority: str