from pydantic import BaseModel, EmailStr
from datetime import datetime
from typing import List, Optional

# Token schemas
class Token(BaseModel):
    access_token: str
    token_type: str

class TokenData(BaseModel):
    email: Optional[str] = None

# User schemas
class UserBase(BaseModel):
    email: EmailStr
    full_name: Optional[str] = None

class UserCreate(UserBase):
    password: str

class UserResponse(UserBase):
    id: int
    is_active: bool
    
    # Financial profile columns
    mrr_base: Optional[float] = None
    cac_base: Optional[float] = None
    churn_base: Optional[float] = None
    cash_base: Optional[float] = None
    burn_base: Optional[float] = None
    custom_enabled: Optional[bool] = False

    class Config:
        from_attributes = True

class UserFinancialUpdate(BaseModel):
    mrr_base: Optional[float] = None
    cac_base: Optional[float] = None
    churn_base: Optional[float] = None
    cash_base: Optional[float] = None
    burn_base: Optional[float] = None
    custom_enabled: Optional[bool] = None

# Metric schemas
class MetricBase(BaseModel):
    metric_name: str
    value: float

class MetricCreate(MetricBase):
    timestamp: Optional[datetime] = None

class MetricResponse(MetricBase):
    id: int
    timestamp: datetime

    class Config:
        from_attributes = True

# Prediction schemas
class PredictionBase(BaseModel):
    metric_name: str
    predicted_value: float
    target_timestamp: datetime
    model_type: str = "linear_regression"

class PredictionCreate(PredictionBase):
    timestamp: Optional[datetime] = None

class PredictionResponse(PredictionBase):
    id: int
    timestamp: datetime

    class Config:
        from_attributes = True

# Dashboard structures
class MetricStats(BaseModel):
    name: str
    current_value: float
    mean_value: float
    min_value: float
    max_value: float
    prediction_next: Optional[float] = None

class DashboardSummary(BaseModel):
    stats: List[MetricStats]
    recent_metrics: List[MetricResponse]
    recent_predictions: List[PredictionResponse]
