import uvicorn
from fastapi import FastAPI, HTTPException
from pydantic import BaseModel
from typing import List, Optional
import pandas as pd
from statsmodels.tsa.holtwinters import ExponentialSmoothing
import datetime

app = FastAPI(title="Express DAB AI Forecaster")

class ExpenseEntry(BaseModel):
    date: str
    amount: float
    category: str
    description: Optional[str]
    user: str

class ForecastRequest(BaseModel):
    expenses: List[ExpenseEntry]
    period_months: int
    scenario: str

@app.get("/")
async def root():
    return {"message": "Express DAB AI service is running", "endpoint": "/predict"}

@app.post("/predict")
async def predict(req: ForecastRequest):
    if not req.expenses:
        raise HTTPException(status_code=400, detail="No expenses provided")

    # Data transformation
    df = pd.DataFrame([e.dict() for e in req.expenses])
    df['date'] = pd.to_datetime(df['date'])
    df['amount'] = pd.to_numeric(df['amount'])

    # Multiplier based on scenario
    multiplier = 1.0
    if req.scenario == 'inflation': multiplier = 1.1
    elif req.scenario == 'economy': multiplier = 0.9

    # Result structure
    category_projections = []
    total_projected = 0

    categories = df['category'].unique()

    for cat in categories:
        cat_df = df[df['category'] == cat].copy()
        # Resample by month to get monthly totals
        cat_monthly = cat_df.set_index('date')['amount'].resample('ME').sum().fillna(0)
        
        # If we have very little data, fallback to simple average
        if len(cat_monthly) < 2:
            avg_monthly = cat_monthly.mean() if not cat_monthly.empty else 0
            projected = avg_monthly * req.period_months * multiplier
        else:
            try:
                # Advanced Holt-Winters (Trend + Seasonality)
                # 'add' trend encompasses linear trends
                # 'damped' helps with long-term behavioral changes (prevents overshooting)
                # 'seasonal' handles recurring variations if enough data exists
                
                seasonal_periods = 12 if len(cat_monthly) >= 24 else None # Need at least 2 full cycles for proper seasonality
                
                if seasonal_periods:
                     model = ExponentialSmoothing(
                         cat_monthly, 
                         trend='add', 
                         seasonal='add', 
                         seasonal_periods=seasonal_periods, 
                         damped_trend=True,
                         initialization_method="estimated"
                     ).fit()
                else:
                    # Fallback to simple trend for shorter history
                    model = ExponentialSmoothing(
                        cat_monthly, 
                        trend='add', 
                        damped_trend=True, 
                        initialization_method="estimated"
                    ).fit()

                # Forecast
                forecast = model.forecast(req.period_months)
                projected = forecast.sum() * multiplier
            except Exception as e:
                print(f"Model Error for {cat}: {e}")
                # Fallback to mean if ES fails
                avg_monthly = cat_monthly.mean()
                projected = avg_monthly * req.period_months * multiplier

        total_projected += projected
        category_projections.append({
            "name": cat,
            "historicalMonthly": float(cat_monthly.mean()) if not cat_monthly.empty else 0,
            "projectedSpend": float(projected),
            "trend": req.scenario
        })

    return {
        "projectedTotal": float(total_projected),
        "projectedAvgMonthly": float(total_projected / req.period_months),
        "historicalAvgMonthly": float(df.set_index('date')['amount'].resample('ME').sum().mean()),
        "byCategory": category_projections,
        "isAI": True,
        "modelUsed": "ExponentialSmoothing"
    }

if __name__ == "__main__":
    uvicorn.run(app, host="127.0.0.1", port=5000)
