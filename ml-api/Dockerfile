FROM python:3.12-slim

WORKDIR /app

COPY ml-api/requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

COPY ml-api/ .
COPY ["House Price Dataset.csv", "/data/house_prices.csv"]

ENV DATA_PATH=/data/house_prices.csv
RUN python train.py

EXPOSE 8000

CMD ["uvicorn", "main:app", "--host", "0.0.0.0", "--port", "8000"]
