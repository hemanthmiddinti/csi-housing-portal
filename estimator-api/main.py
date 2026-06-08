import logging
import os
import uuid
from datetime import datetime, timezone
from typing import Optional

import httpx
from fastapi import FastAPI, HTTPException, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from pydantic import BaseModel, Field

logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s [%(levelname)s] %(name)s - %(message)s",
)
logger = logging.getLogger("estimator-api")

ML_API_URL = os.environ.get("ML_API_URL", "http://ml-api:8000")

app = FastAPI(
    title="Property Value Estimator API",
    description="BFF for the Property Value Estimator app",
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

# In-memory history store (per-process, suitable for demo)
history: list[dict] = []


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
    label: Optional[str] = Field(None, example="Property A")


class BatchEstimateRequest(BaseModel):
    houses: list[HouseFeatures]


@app.get("/health", tags=["System"])
def health():
    return {"status": "ok"}


@app.post("/estimate", tags=["Estimation"])
async def estimate(request: BatchEstimateRequest):
    logger.info("Estimate request — %d house(s)", len(request.houses))

    payload = {
        "houses": [
            {
                "square_footage": h.square_footage,
                "bedrooms": h.bedrooms,
                "bathrooms": h.bathrooms,
                "year_built": h.year_built,
                "lot_size": h.lot_size,
                "distance_to_city_center": h.distance_to_city_center,
                "school_rating": h.school_rating,
            }
            for h in request.houses
        ]
    }

    async with httpx.AsyncClient(timeout=10) as client:
        try:
            resp = await client.post(f"{ML_API_URL}/predict", json=payload)
            resp.raise_for_status()
        except httpx.HTTPStatusError as e:
            logger.error("ML API returned %s: %s", e.response.status_code, e.response.text)
            raise HTTPException(status_code=502, detail=f"ML API error: {e.response.text}")
        except httpx.RequestError as e:
            logger.error("ML API unreachable: %s", e)
            raise HTTPException(status_code=503, detail=f"ML API unreachable: {str(e)}")

    predictions = resp.json()["predictions"]
    results = []

    for i, (house, pred) in enumerate(zip(request.houses, predictions)):
        entry = {
            "id": str(uuid.uuid4()),
            "timestamp": datetime.now(timezone.utc).isoformat(),
            "label": house.label or f"Property {len(history) + i + 1}",
            "features": house.model_dump(exclude={"label"}),
            "predicted_price": pred["predicted_price"],
        }
        results.append(entry)
        logger.info("Estimated '%s' → $%.2f", entry["label"], entry["predicted_price"])

    history.extend(results)
    return {"results": results}


@app.get("/history", tags=["History"])
def get_history():
    logger.info("History requested — %d entries", len(history))
    return {"history": list(reversed(history))}


@app.delete("/history", tags=["History"])
def clear_history():
    history.clear()
    logger.info("History cleared")
    return {"message": "History cleared"}


@app.get("/model-info", tags=["Model"])
async def model_info():
    async with httpx.AsyncClient(timeout=10) as client:
        try:
            resp = await client.get(f"{ML_API_URL}/model-info")
            resp.raise_for_status()
        except httpx.HTTPStatusError as e:
            logger.error("ML API model-info error: %s", e.response.text)
            raise HTTPException(status_code=502, detail=f"ML API error: {e.response.text}")
        except httpx.RequestError as e:
            logger.error("ML API unreachable: %s", e)
            raise HTTPException(status_code=503, detail=str(e))
    return resp.json()
