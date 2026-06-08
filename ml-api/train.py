import pandas as pd
import numpy as np
import joblib
from sklearn.linear_model import LinearRegression
from sklearn.model_selection import train_test_split
from sklearn.metrics import mean_absolute_error, mean_squared_error, r2_score
from sklearn.preprocessing import StandardScaler
from pathlib import Path

DATA_PATH = Path(
    __import__("os").environ.get("DATA_PATH", str(Path(__file__).parent.parent / "House Price Dataset.csv"))
)
MODEL_PATH = Path(__file__).parent / "model.joblib"

FEATURES = [
    "square_footage",
    "bedrooms",
    "bathrooms",
    "year_built",
    "lot_size",
    "distance_to_city_center",
    "school_rating",
]
TARGET = "price"


def train():
    df = pd.read_csv(DATA_PATH)
    X = df[FEATURES]
    y = df[TARGET]

    X_train, X_test, y_train, y_test = train_test_split(
        X, y, test_size=0.2, random_state=42
    )

    scaler = StandardScaler()
    X_train_scaled = scaler.fit_transform(X_train)
    X_test_scaled = scaler.transform(X_test)

    model = LinearRegression()
    model.fit(X_train_scaled, y_train)

    y_pred = model.predict(X_test_scaled)
    metrics = {
        "r2_score": round(r2_score(y_test, y_pred), 4),
        "mae": round(mean_absolute_error(y_test, y_pred), 2),
        "rmse": round(np.sqrt(mean_squared_error(y_test, y_pred)), 2),
    }

    artifact = {
        "model": model,
        "scaler": scaler,
        "features": FEATURES,
        "coefficients": dict(zip(FEATURES, model.coef_.tolist())),
        "intercept": float(model.intercept_),
        "metrics": metrics,
    }

    joblib.dump(artifact, MODEL_PATH)
    print(f"Model saved to {MODEL_PATH}")
    print(f"Metrics: {metrics}")


if __name__ == "__main__":
    train()
