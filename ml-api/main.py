import logging
import joblib
import numpy as np
from pathlib import Path
from contextlib import asynccontextmanager
from typing import Optional

from fastapi import FastAPI, HTTPException, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from pydantic import BaseModel, Field

logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s [%(levelname)s] %(name)s - %(message)s",
)
logger = logging.getLogger("ml-api")

MODEL_PATH = Path(__file__).parent / "model.joblib"
artifact: Optional[dict] = None


@asynccontextmanager
async def lifespan(app: FastAPI):
    global artifact
    logger.info("Starting up — loading model from %s", MODEL_PATH)
    if not MODEL_PATH.exists():
        logger.warning("model.joblib not found, training now…")
        from train import train
        train()
    artifact = joblib.load(MODEL_PATH)
    metrics = artifact.get("metrics", {})
    logger.info("Model loaded — R²=%.4f  MAE=%.2f  RMSE=%.2f",
                metrics.get("r2_score", 0),
                metrics.get("mae", 0),
                metrics.get("rmse", 0))
    yield
    logger.info("Shutting down")


app = FastAPI(
    title="Housing Price Prediction API",
    description="Regression model API for predicting housing prices",
    version="1.0.0",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.exception_handler(Exception)
async def unhandled_exception_handler(request: Request, exc: Exception):
    logger.exception("Unhandled error on %s %s", request.method, request.url)
    return JSONResponse(status_code=500, content={"detail": "Internal server error"})


class HouseFeatures(BaseModel):
    square_footage: float = Field(..., gt=0, example=1850)
    bedrooms: int = Field(..., ge=1, example=3)
    bathrooms: float = Field(..., gt=0, example=2.0)
    year_built: int = Field(..., ge=1800, le=2100, example=1998)
    lot_size: float = Field(..., gt=0, example=7500)
    distance_to_city_center: float = Field(..., ge=0, example=5.6)
    school_rating: float = Field(..., ge=0, le=10, example=8.2)


class PredictRequest(BaseModel):
    houses: list[HouseFeatures]


class PredictionResult(BaseModel):
    index: int
    predicted_price: float


class PredictResponse(BaseModel):
    predictions: list[PredictionResult]


@app.get("/health", tags=["System"])
def health():
    return {"status": "ok"}


@app.post("/predict", response_model=PredictResponse, tags=["Prediction"])
def predict(request: PredictRequest):
    if artifact is None:
        raise HTTPException(status_code=503, detail="Model not loaded")

    logger.info("Predict request — %d house(s)", len(request.houses))

    features = artifact["features"]
    rows = [[getattr(h, f) for f in features] for h in request.houses]
    X = np.array(rows)
    X_scaled = artifact["scaler"].transform(X)
    predictions = artifact["model"].predict(X_scaled)

    results = [
        PredictionResult(index=i, predicted_price=round(float(p), 2))
        for i, p in enumerate(predictions)
    ]
    logger.info("Predictions: %s", [r.predicted_price for r in results])
    return PredictResponse(predictions=results)


@app.get("/model-info", tags=["Model"])
def model_info():
    if artifact is None:
        raise HTTPException(status_code=503, detail="Model not loaded")
    return {
        "features": artifact["features"],
        "coefficients": artifact["coefficients"],
        "intercept": artifact["intercept"],
        "metrics": artifact["metrics"],
    }
