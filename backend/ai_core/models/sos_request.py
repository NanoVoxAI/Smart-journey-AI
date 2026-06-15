from pydantic import BaseModel


class SOSRequest(BaseModel):
    location: str