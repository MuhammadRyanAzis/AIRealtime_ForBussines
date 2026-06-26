import datetime
from sqlalchemy import Column, Integer, String, Float, DateTime, Boolean
from app.database import Base

class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    email = Column(String, unique=True, index=True, nullable=False)
    hashed_password = Column(String, nullable=False)
    full_name = Column(String, nullable=True)
    is_active = Column(Boolean, default=True)
    
    # Financial profile custom settings
    mrr_base = Column(Float, nullable=True)
    cac_base = Column(Float, nullable=True)
    churn_base = Column(Float, nullable=True)
    cash_base = Column(Float, nullable=True)
    burn_base = Column(Float, nullable=True)
    custom_enabled = Column(Boolean, default=False)

class Metric(Base):
    __tablename__ = "metrics"

    id = Column(Integer, primary_key=True, index=True)
    timestamp = Column(DateTime, default=datetime.datetime.utcnow, index=True)
    metric_name = Column(String, index=True, nullable=False)
    value = Column(Float, nullable=False)

class Prediction(Base):
    __tablename__ = "predictions"

    id = Column(Integer, primary_key=True, index=True)
    timestamp = Column(DateTime, default=datetime.datetime.utcnow, index=True)
    target_timestamp = Column(DateTime, index=True, nullable=False)
    metric_name = Column(String, index=True, nullable=False)
    predicted_value = Column(Float, nullable=False)
    model_type = Column(String, default="linear_regression")
