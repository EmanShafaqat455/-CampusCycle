import os
from fastapi import FastAPI
import joblib
import pandas as pd
from pydantic import BaseModel
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity
from langchain_ollama import ChatOllama
from pathlib import Path
from langchain_text_splitters import RecursiveCharacterTextSplitter
from fastapi.middleware.cors import CORSMiddleware
app = FastAPI(title="CampusCycle API")
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "https://campus-cycle-3xzd.vercel.app"
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

model = joblib.load("model.pkl")


@app.get("/")
def home():
    return {"message": "Welcome to CampusCycle"}


class BikeData(BaseModel):
    season: int
    holiday: int
    workingday: int
    weather: int
    temp: float
    atemp: float
    humidity: float
    windspeed: float
    hour: int
    day: int
    month: int
    year: int
    weekday: int
    rush_hour: int


@app.post("/predict")
def predict(data: BikeData):
    input_data = pd.DataFrame([data.model_dump()])

    prediction = model.predict(input_data)

    return {
        "predicted_bike_rentals": max(0, round(float(prediction[0])))
    }


file_path = Path(__file__).resolve().parent / "rag_docs" / "bike_sharing.txt"

with open(file_path, "r", encoding="utf-8") as file:
    document = file.read()


splitter = RecursiveCharacterTextSplitter(
    chunk_size=1000,
    chunk_overlap=100
)

chunks = splitter.split_text(document)

print("Total chunks:", len(chunks))

vectorizer = TfidfVectorizer()
chunk_vectors = vectorizer.fit_transform(chunks)

print("Document vectors created successfully!")
llm = ChatOllama(
    model="llama3.2:3b",
    temperature=0,
    base_url=os.getenv("OLLAMA_HOST")
)


class ChatQuestion(BaseModel):
    question: str


@app.post("/chat")
def chat(data: ChatQuestion):

    question_vector = vectorizer.transform([data.question])

    similarities = cosine_similarity(question_vector, chunk_vectors)

    top_indices = similarities[0].argsort()[-3:][::-1]

    context = "\n".join([chunks[i] for i in top_indices])

    prompt = f"""
    Answer using only the given context.

    Context: {context}

    Question: {data.question}

    If the answer is not available, say:
    Sorry, no relevant information found.
    """

    response = llm.invoke(prompt)

    return {"answer": response.content}
df = pd.read_csv("train.csv")
df["datetime"] = pd.to_datetime(df["datetime"])
df["hour"] = df["datetime"].dt.hour
@app.get("/analytics")
def analytics():

    total_rentals = int(df["count"].sum())
    average_rentals = round(float(df["count"].mean()), 2)

    peak_hour = int(df.groupby("hour")["count"].mean().idxmax())

    return {
        "total_rentals": total_rentals,
        "average_rentals": average_rentals,
        "peak_rental_hour": peak_hour
    }
df["month"] = df["datetime"].dt.month
df["weekday"] = df["datetime"].dt.dayofweek

@app.get("/eda")
def eda():

    hourly = df.groupby("hour")["count"].mean().reset_index()
    monthly = df.groupby("month")["count"].mean().reset_index()

    weekday = df.groupby("weekday")["count"].mean().reset_index()
    weather = df.groupby("weather")["count"].mean().reset_index()

    return {
        "hourly": hourly.to_dict(orient="records"),
        "monthly": monthly.to_dict(orient="records"),
        "weekday": weekday.to_dict(orient="records"),
        "weather": weather.to_dict(orient="records")
    }

@app.get("/filtered-eda")
def filtered_eda(
    start_date: str = None,
    end_date: str = None,
    season: int = None,
    weather: int = None,
    workingday: int = None
):
    filtered = df.copy()

    if start_date:
        filtered = filtered[
            filtered["datetime"] >= pd.to_datetime(start_date)
        ]

    if end_date:
        filtered = filtered[
            filtered["datetime"] < pd.to_datetime(end_date) + pd.Timedelta(days=1)
        ]

    if season is not None:
        filtered = filtered[filtered["season"] == season]

    if weather is not None:
        filtered = filtered[filtered["weather"] == weather]

    if workingday is not None:
        filtered = filtered[filtered["workingday"] == workingday]

    if filtered.empty:
        return {"message": "No records found for selected filters."}

    hourly = filtered.groupby("hour")["count"].mean().reset_index()
    monthly = filtered.groupby("month")["count"].mean().reset_index()
    weekday = filtered.groupby("weekday")["count"].mean().reset_index()
    weather_data = filtered.groupby("weather")["count"].mean().reset_index()

    return {
        "total_rentals": int(filtered["count"].sum()),
        "average_rentals": round(float(filtered["count"].mean()), 2),
        "hourly": hourly.to_dict(orient="records"),
        "monthly": monthly.to_dict(orient="records"),
        "weekday": weekday.to_dict(orient="records"),
        "weather": weather_data.to_dict(orient="records")
    }

@app.get("/records")
def get_records():
    records = df[[
        "datetime", "season", "weather",
        "temp", "humidity", "windspeed", "count"
    ]].head(100)

    return records.to_dict(orient="records")

@app.get("/heatmap")
def get_heatmap():
    df["weekday"] = df["datetime"].dt.dayofweek
    df["hour"] = df["datetime"].dt.hour

    heatmap = df.pivot_table(
        values="count",
        index="weekday",
        columns="hour",
        aggfunc="mean"
    ).fillna(0)

    return {
        "days": heatmap.index.tolist(),
        "hours": heatmap.columns.tolist(),
        "values": heatmap.values.tolist()
    }
