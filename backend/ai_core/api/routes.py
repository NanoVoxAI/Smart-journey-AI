from fastapi import APIRouter, HTTPException
from pydantic import BaseModel, Field

from ai_core.agents.sos_client import trigger_sos
from ai_core.orchestrator import JourneyOrchestrator
from ai_core.chat_orchestrator import ChatOrchestrator
from ai_core.models.chat_request import ChatRequest
from ai_core.llm.qwen_service import QwenService
from ai_core.booking_module.trip_history import TripHistory
from ai_core.memory.conversation_memory import ConversationMemory
from ai_core.memory.preferences import UserPreferences
from safety_module.safety_agent import process_request as process_safety
from travel_agent.travel_agent import generate_plan

router = APIRouter()

CITY_ALIASES = {
    "bengaluru": "Bangalore",
    "bangalore": "Bangalore",
    "cochin": "Kochi",
    "trichirappalli": "Trichy",
    "tiruchirappalli": "Trichy",
}

PRIORITY_ALIASES = {
    "cheap": "budget",
    "cheapest": "budget",
    "low cost": "budget",
    "fast": "fastest",
    "quick": "fastest",
    "comfort": "comfortable",
    "safe": "balanced",
}


def normalize_city(city: str) -> str:
    cleaned = " ".join(city.strip().split())
    if not cleaned:
        raise HTTPException(status_code=422, detail="Source and destination are required")
    return CITY_ALIASES.get(cleaned.lower(), cleaned.title())


def normalize_priority(priority: str) -> str:
    cleaned = priority.strip().lower() or "balanced"
    return PRIORITY_ALIASES.get(cleaned, cleaned)


class TripRequest(BaseModel):
    source: str = Field(min_length=2)
    destination: str = Field(min_length=2)
    budget: int = Field(default=10000, ge=1000, le=1_000_000)
    priority: str = "balanced"


class SosRequest(BaseModel):
    location: str


@router.post("/chat")
def chat(request: ChatRequest):
    try:
        history = [item.model_dump() for item in request.history]
        return ChatOrchestrator().handle(
            message=request.message,
            history=history,
            trip_context=request.trip_context,
        )
    except (TypeError, KeyError, ValueError, AttributeError) as exc:
        raise HTTPException(status_code=400, detail=f"Unable to process this message: {exc}") from exc


@router.post("/plan-trip")
def plan_trip(request: TripRequest):
    source = normalize_city(request.source)
    destination = normalize_city(request.destination)
    priority = normalize_priority(request.priority)

    if source.lower() == destination.lower():
        raise HTTPException(status_code=400, detail="Source and destination must be different")

    try:
        result = JourneyOrchestrator().plan_trip(
            source=source,
            destination=destination,
            budget=request.budget,
            priority=priority,
            auto_book=False,
        )
        return {"status": "success", **result}
    except HTTPException:
        raise
    except (TypeError, KeyError, ValueError, AttributeError) as exc:
        raise HTTPException(status_code=400, detail=f"Unable to build this trip: {exc}") from exc


@router.get("/ai/status")
def ai_status():
    return QwenService().status()


@router.post("/sos")
def sos(request: SosRequest):
    ConversationMemory.add_message("user", f"SOS triggered at {request.location}")
    return trigger_sos(request.location)


@router.get("/trip-history")
def get_trip_history():
    return {"trips": TripHistory.get_trips()}


@router.get("/conversation-history")
def get_history():
    return {"history": ConversationMemory.get_history()}


@router.get("/preferences")
def get_preferences():
    return UserPreferences.get_preferences()


def find_station_route(start_name: str, end_name: str) -> list[tuple[str, int]]:
    from food_module.station_finder import load_stations
    try:
        stations_data = load_stations()
    except Exception:
        return []
    stations_by_name = {s["station_name"]: s for s in stations_data}
    
    if start_name not in stations_by_name or end_name not in stations_by_name:
        return []
        
    queue = [[(start_name, 0)]]
    visited = set()
    
    while queue:
        path = queue.pop(0)
        current_node, current_time = path[-1]
        
        if current_node == end_name:
            return path
            
        if current_node in visited:
            continue
        visited.add(current_node)
        
        station_info = stations_by_name.get(current_node)
        if not station_info:
            continue
            
        for next_st in station_info.get("next_stations", []):
            name = next_st["station_name"]
            time_taken = next_st.get("travel_minutes", 60)
            if name not in visited:
                new_path = list(path)
                new_path.append((name, current_time + time_taken))
                queue.append(new_path)
    return []


@router.get("/food/options")
def get_food_options(source: str = "Chennai", destination: str = "Bangalore"):
    from food_module.station_finder import load_stations
    from food_module.restaurant_finder import load_restaurants
    
    try:
        stations_data = load_stations()
        restaurants_data = load_restaurants()
    except Exception as exc:
        raise HTTPException(status_code=500, detail=f"Failed to load food databases: {exc}")
        
    stations_by_city = {s["city"].lower(): s["station_name"] for s in stations_data}
    
    src_lower = source.strip().lower()
    dest_lower = destination.strip().lower()
    
    aliases = {
        "bengaluru": "bangalore",
        "cochin": "kochi",
        "trichy": "tiruchirappalli",
        "trichirappalli": "tiruchirappalli"
    }
    src_lower = aliases.get(src_lower, src_lower)
    dest_lower = aliases.get(dest_lower, dest_lower)
    
    start_station = stations_by_city.get(src_lower)
    end_station = stations_by_city.get(dest_lower)
    
    # Defaults if not mapped
    if not start_station:
        # Check substring
        for city_key, station_name in stations_by_city.items():
            if city_key in src_lower or src_lower in city_key:
                start_station = station_name
                break
        if not start_station:
            start_station = "Chennai Central"
            
    if not end_station:
        for city_key, station_name in stations_by_city.items():
            if city_key in dest_lower or dest_lower in city_key:
                end_station = station_name
                break
        if not end_station:
            end_station = "KSR Bengaluru City Junction"
            
    # Find route stations
    path = find_station_route(start_station, end_station)
    
    if not path:
        # Fallback path if BFS doesn't find one
        path = [(start_station, 0), (end_station, 300)]
        
    route_stations = [p[0] for p in path]
    station_times = {p[0]: p[1] for p in path}
    
    # We want delivery stations (exclude the start station as they won't order there)
    delivery_stations = route_stations[1:] if len(route_stations) > 1 else route_stations
    
    food_items = []
    station_labels = []
    
    for st in delivery_stations:
        mins = station_times.get(st, 60)
        if mins >= 60:
            hrs = mins // 60
            m = mins % 60
            label = f"{st} ({hrs}h {m}m)" if m else f"{st} ({hrs}h)"
        else:
            label = f"{st} ({mins} min)"
        station_labels.append(label)
        
    for r in restaurants_data:
        r_station = r.get("station", "")
        if r_station in delivery_stations:
            for item in r.get("menu", []):
                if item.get("available", True):
                    name = item.get("name", "")
                    emoji = "🥘"
                    name_lower = name.lower()
                    if "biryani" in name_lower: emoji = "🍛"
                    elif "thali" in name_lower or "meals" in name_lower: emoji = "🍱"
                    elif "dosa" in name_lower: emoji = "🥞"
                    elif "coffee" in name_lower or "tea" in name_lower: emoji = "☕"
                    elif "wrap" in name_lower or "roll" in name_lower: emoji = "🌯"
                    elif "sandwich" in name_lower: emoji = "🥪"
                    elif "burger" in name_lower: emoji = "🍔"
                    elif "pizza" in name_lower: emoji = "🍕"
                    elif "rice" in name_lower: emoji = "🍚"
                    elif "idli" in name_lower or "vada" in name_lower: emoji = "🥞"
                    elif "samosa" in name_lower or "snack" in name_lower: emoji = "🥟"
                    
                    food_items.append({
                        "id": item.get("item_id"),
                        "name": name,
                        "desc": f"Freshly prepared at {r.get('name')} (Rating: {r.get('rating')})",
                        "price": item.get("price"),
                        "veg": item.get("diet", "").lower() == "vegetarian",
                        "eta": r_station,
                        "img": emoji
                    })
                    
    # If no items found, return standard fallback items
    if not food_items:
        # Fallback menu items
        food_items = [
            { "id": "F1", "name": "South Indian Combo", "desc": "Idli, vada, sambar, chutney", "price": 180, "veg": True, "eta": start_station, "img": "🥘" },
            { "id": "F2", "name": "Veg Biryani Meal", "desc": "Hyderabadi style with raita", "price": 240, "veg": True, "eta": end_station, "img": "🍛" },
            { "id": "F3", "name": "Chicken Thali", "desc": "Roti, curry, rice, dessert", "price": 320, "veg": False, "eta": end_station, "img": "🍗" }
        ]
        
    return {
        "stations": station_labels if station_labels else ["Katpadi (38 min)", "Jolarpettai (1h 12m)", "Bengaluru Cantt (4h 50m)"],
        "items": food_items
    }
