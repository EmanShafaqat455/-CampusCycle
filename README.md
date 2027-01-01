# CampusCycle – Smart Bicycle Demand Intelligence

## 1. Project Overview
CampusCycle is a bicycle rental demand analysis and prediction system. It analyzes historical bike-sharing data and predicts the number of bicycle rentals based on factors such as time, weather and working days.

## 2. Problem Statement
Bike-sharing services need to understand rental demand to manage bicycle availability. This project uses data analysis and machine learning to identify demand patterns and estimate future rentals.

## 3. Dataset
- **Dataset:** [Bike Sharing Demand – Kaggle](https://www.kaggle.com/competitions/bike-sharing-demand)
- **Training records:** 10,886
- **Target variable:** `count`

## 4. Main Features
- Interactive dashboard with rental statistics.
- Hourly, monthly, weekday and weather analysis.
- Filters for exploring demand patterns.
- Demand heatmap.
- Machine learning prediction workspace.
- AI question-answering assistant using RAG.
- Dataset records explorer.

## 5. Technologies Used
- Python, Pandas, NumPy
- Matplotlib, Seaborn
- Scikit-learn
- FastAPI
- React, Vite, Recharts
- LangChain
- TF-IDF and cosine similarity for document retrieval

## 6. Project Architecture
1. Data collection and preprocessing
2. Exploratory Data Analysis (EDA)
3. Machine learning model training
4. FastAPI backend development
5. React dashboard development
6. RAG-based question-answering assistant

## 7. Model Evaluation

| Metric | Initial Model | Improved Model |
|---|---:|---:|
| MAE | 141.41 | 115.56 |
| RMSE | 183.98 | 154.54 |
| R² | 0.285 | 0.496 |

The improved model achieved lower prediction errors and a higher R² score.

## 8. Project Structure
- `Campuscycle.ipynb` – Data analysis and model training
- `backend/` – FastAPI application
- `frontend/` – React dashboard
- `rag_docs/` – RAG knowledge documents
- `model.pkl` – Trained machine learning model
- `.env.example` – Sample environment configuration

## 9. Setup Instructions

### Backend
```bash
cd backend
py -m pip install fastapi uvicorn pandas numpy scikit-learn joblib
py -m uvicorn main:app --reload
```

Backend API: `http://127.0.0.1:8000`

API documentation: `http://127.0.0.1:8000/docs`

### Frontend
Open another terminal:

```bash
cd frontend
npm install
npm run dev
```

Frontend: `http://localhost:5173`

## 10. API Endpoints
- `GET /analytics` – Dashboard statistics
- `GET /eda` – EDA summaries
- `GET /filtered-eda` – Filtered analysis
- `GET /records` – Dataset records
- `GET /heatmap` – Demand heatmap data
- `POST /predict` – Bike rental prediction
- `POST /chat` – RAG question-answering

## 11. Screenshots
Project dashboard screenshots will be added here.

## 12. Deployment
Deployment link: To be added after deployment.

## 13. Author
Developed as an individual Introduction to Data Science semester project.

