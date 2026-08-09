from dotenv import load_dotenv
from contextlib import asynccontextmanager
import joblib
import kagglehub
from pathlib import Path
from fastapi import FastAPI
from utils.model_store import model_store
from transformers import AutoTokenizer, AutoModelForSequenceClassification
import os
from routers import model_predictions

load_dotenv()


@asynccontextmanager
async def lifespan(app: FastAPI):
    print("Downloading & loading models...")
    dp_model_file = kagglehub.model_download(
        os.getenv("PRICE_PREDICTION_HANDLE"),
        path="price_prediction/dp_model/dynamic_pricing_model.pkl",
    )
    model_store["price_prediction"] = joblib.load(dp_model_file)
    sa_files = [
        "config.json",
        "model.safetensors",
        "tokenizer.json",
        "tokenizer_config.json",
    ]
    sa_dir = None
    for sa_file in sa_files:
        try:
            fpath = kagglehub.model_download(
                os.getenv("SENTIMENT_ANALYSIS_HANDLE"),
                path=f"sentiment_analysis/sa_model/{sa_file}",
            )
            sa_dir = Path(fpath).parent
        except Exception:
            pass
    if sa_dir is None:
        raise ("No files were downloaded — Check the ID and internal path")
    model_store["sentiment_tokenizer"] = AutoTokenizer.from_pretrained(sa_dir)
    sa_model = AutoModelForSequenceClassification.from_pretrained(sa_dir)
    sa_model.eval()
    model_store["sentiment_model"] = sa_model
    print("Model loaded successfully.")
    yield
    model_store.clear()
    print("Model cleared.")


app = FastAPI(lifespan=lifespan)


@app.get("/")
def health():
    return {"status": "ok", "models_loaded": list(model_store.keys())}


app.include_router(model_predictions.router)
