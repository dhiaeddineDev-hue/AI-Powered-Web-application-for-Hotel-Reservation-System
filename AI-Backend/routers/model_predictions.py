from fastapi import APIRouter, HTTPException

from services.sentiment_analysis_service import classify_sentiment
from services.price_prediction_service import predict_prices
from utils.model_store import model_store
from validations.model_inputs_valid import (
    PricePrediction,
    PricePredictionResponse,
    SentimentAnalysisResponse,
    SentimentInput,
)

router = APIRouter(prefix="/api/model_predictions", tags=["model_predictions"])


@router.post("/price_prediction", response_model=PricePredictionResponse)
async def predict_price(price_prediction: PricePrediction):
    """
    @desc Predict the price of a room type for a full year, day by day
    @route /api/model_predictions/price_prediction
    @method POST
    @access public
    """
    model = model_store.get("price_prediction")
    if model is None:
        raise HTTPException(status_code=503, detail="Price model not loaded")

    predictions = predict_prices(model, price_prediction.instances)
    return {"predictions": predictions}


@router.post("/sentiment_analysis", response_model=SentimentAnalysisResponse)
async def predict_sentiment(sentiment_analysis: SentimentInput):
    """
    @desc Predict the sentiment of a guest comment (review)
    @route /api/model_predictions/sentiment_analysis
    @method POST
    @access public
    """
    tokenizer = model_store.get("sentiment_tokenizer")
    model = model_store.get("sentiment_model")
    if tokenizer is None or model is None:
        raise HTTPException(status_code=503, detail="Sentiment model not loaded")

    return classify_sentiment(tokenizer, model, sentiment_analysis.comment)
