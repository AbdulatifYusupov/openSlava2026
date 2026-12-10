import json
from typing import Union
from sqlalchemy.orm import Session
from models import Flight
from schemas import ErrorResponse, FlightOut, LayoverStop


def parse_layovers(raw_layovers: str | None) -> list[LayoverStop]:
    """Parse JSON-serialized layovers from the database into LayoverStop models."""
    if not raw_layovers:
        return []
    try:
        items = json.loads(raw_layovers)
    except (json.JSONDecodeError, TypeError):
        return []
    if not isinstance(items, list):
        return []
    return [LayoverStop.model_validate(item) for item in items]


def calculate_price_with_layovers(base_price: int, layovers: list[LayoverStop]) -> int:
    """Apply a 10% surcharge per layover stop to the base flight price."""
    return round(base_price * (1 + 0.1 * len(layovers)))


def to_flight_out(flight_row: Flight) -> FlightOut:
    """Convert a Flight ORM model into a FlightOut schema with layover pricing."""
    parsed_layovers = parse_layovers(getattr(flight_row, "layovers", "[]"))
    adjusted_price = calculate_price_with_layovers(flight_row.price, parsed_layovers)
    return FlightOut(
        flight_id=flight_row.flight_id,
        origin=flight_row.origin,
        destination=flight_row.destination,
        departure_time=flight_row.departure_time,
        arrival_time=flight_row.arrival_time,
        price=adjusted_price,
        seats_available=flight_row.seats_available,
        layovers=parsed_layovers,
    )


def list_flights(db: Session) -> list[FlightOut]:
    """List all available flights."""
    flights = db.query(Flight).all()
    return [to_flight_out(f) for f in flights]


def get_flight_route(db: Session, flight_id: int) -> Union[FlightOut, ErrorResponse]:
    """Get a single flight route by flight_id, including layover stops and adjusted price."""
    flight_row = db.query(Flight).filter(Flight.flight_id == flight_id).first()
    if not flight_row:
        return ErrorResponse(
            error="Flight not found",
            error_code="FLIGHT_NOT_FOUND",
            details=f"No flight found with id {flight_id}",
        )
    return to_flight_out(flight_row)
