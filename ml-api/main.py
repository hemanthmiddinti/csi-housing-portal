import joblib
import numpy as np
from pathlib import Path
from contextlib import asynccontextmanager
from fastapi import FastAPI, HTTPException
from pydantic import BaseModel, Field
from typing import Optional

MODEL_PATH = Path(__file__).parent / "model.joblib"

artifact: Optional[dict] = None


@asynccontextmanager
async def lifespan(app: FastAPI):
    global artifact
    if not MODEL_PATH.exists():
        from train import train
        train()
    artifact = joblib.load(MODEL_PATH)
    yield


app = FastAPI(
    title="Housing Price Prediction API",
    description="Regression model API for predicting housing prices",
    version="1.0.0",
    lifespan=lifespan,
)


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

    features = artifact["features"]
    scaler = artifact["scaler"]
    model = artifact["model"]

    rows = [[getattr(h, f) for f in features] for h in request.houses]
    X = np.array(rows)
    X_scaled = scaler.transform(X)
    predictions = model.predict(X_scaled)

    return PredictResponse(
        predictions=[
            PredictionResult(index=i, predicted_price=round(float(p), 2))
            for i, p in enumerate(predictions)
        ]
    )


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
