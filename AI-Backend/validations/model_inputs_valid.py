from typing import Annotated, List, Literal
from pydantic import BaseModel, Field


class PriceFeatures(BaseModel):
    room_type_cat: str
    day: int = Field(ge=1, le=31)
    month_sin: float
    month_cos: float
    year: int
    day_of_week_sin: float
    day_of_week_cos: float
    week_of_year_sin: float
    week_of_year_cos: float
    lead_time_days: int = Field(ge=0)
    season: Literal["low", "shoulder", "shoulder_high", "peak"]
    holiday_flag: int = Field(ge=0, le=1)
    event_flag: int = Field(ge=0, le=1)
    booking_counts: int = Field(ge=0)
    cancellation_counts: int = Field(ge=0)
    available_rooms: int = Field(ge=0)
    occupancy_rate: float = Field(ge=0)
    booking_velocity: float = Field(ge=0)
    days_to_sellout: float = Field(ge=0)
    previous_7d_avg_price: float = Field(ge=0)
    previous_7d_avg_occupancy: float = Field(ge=0)


class PriceInstance(BaseModel):
    hotel_id: str
    room_type_id: str
    base_price: float = Field(gt=0)
    check_in_date: str
    features: PriceFeatures


class PricePrediction(BaseModel):
    instances: List[PriceInstance] = Field(min_length=1)


class PredictionResult(BaseModel):
    roomType: str
    predictionDate: str
    predictedPrice: float
    percentageChange: float
    trend: Literal["increase", "decrease", "stable"]
    reasons: List[str]


class PricePredictionResponse(BaseModel):
    predictions: List[PredictionResult]


class SentimentInput(BaseModel):
    comment: Annotated[str, Field(..., min_length=3, max_length=1000)]


class SentimentResult(BaseModel):
    label: Literal["positive", "negative", "neutral"]
    score: float


class SentimentAnalysisResponse(BaseModel):
    positiveClass: SentimentResult
    negativeClass: SentimentResult
    neutralClass: SentimentResult
