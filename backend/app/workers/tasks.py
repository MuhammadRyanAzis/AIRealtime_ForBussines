import datetime
import random
import math
from celery import Celery
from app.config import settings
from app.database import SessionLocal
from app.models import Metric, Prediction
from app.ml.predictor import MetricPredictor

# Initialize Celery app
celery_app = Celery(
    "tasks",
    broker=settings.CELERY_BROKER_URL,
    backend=settings.CELERY_RESULT_BACKEND
)

# Optional configuration
celery_app.conf.update(
    task_serializer="json",
    accept_content=["json"],
    result_serializer="json",
    timezone="UTC",
    enable_utc=True,
)

# Helper function to generate simulated data points
def simulate_metric_value(metric_name: str, step: int) -> float:
    if metric_name == "mrr":
        # Growth trend starting at $15,000, growing by $25 per step
        trend = 15000.0 + (step * 25.0)
        cycle = 400.0 * math.sin(step / 10.0)
        noise = random.uniform(-100.0, 100.0)
        spike = 1500.0 if random.random() > 0.95 else 0.0
        return max(5000.0, trend + cycle + noise + spike)
        
    elif metric_name == "cac":
        # CAC ranges $80 - $140
        base = 110.0 + 20.0 * math.sin(step / 15.0)
        noise = random.uniform(-5.0, 5.0)
        return max(20.0, base + noise)
        
    elif metric_name == "churn_rate":
        # Churn rate percentage (e.g. 1.5% - 4.5%)
        base = 3.0 + 1.0 * math.cos(step / 20.0)
        noise = random.uniform(-0.3, 0.3)
        return max(0.5, min(10.0, base + noise))
        
    return random.uniform(10.0, 100.0)

@celery_app.task(name="generate_mock_metrics")
def generate_mock_metrics(step: int):
    """
    Celery task that generates system/SaaS metrics and saves them to the database.
    """
    db = SessionLocal()
    try:
        metrics_to_create = []
        now = datetime.datetime.utcnow()
        
        for name in ["mrr", "cac", "churn_rate"]:
            val = simulate_metric_value(name, step)
            metric = Metric(
                metric_name=name,
                value=val,
                timestamp=now
            )
            metrics_to_create.append(metric)
            db.add(metric)
            
        db.commit()
        return f"Generated {len(metrics_to_create)} metrics at {now}"
    except Exception as e:
        db.rollback()
        raise e
    finally:
        db.close()

@celery_app.task(name="run_predictive_analytics")
def run_predictive_analytics():
    """
    Celery task that trains the ML model on historical database metrics
    and generates future projections.
    """
    db = SessionLocal()
    try:
        predictor = MetricPredictor()
        now = datetime.datetime.utcnow()
        # Look back 30 minutes (360 points if generated every 5s, but let's query last 100 for speed)
        
        predictions_created = 0
        for name in ["mrr", "cac", "churn_rate"]:
            # Query last 100 records
            history = (
                db.query(Metric)
                .filter(Metric.metric_name == name)
                .order_by(Metric.timestamp.desc())
                .limit(100)
                .all()
            )
            
            # Reverse to chronological order for ML model
            history.reverse()
            
            if not history:
                continue
                
            # Predict for next 10, 20, 30, 40, and 50 seconds
            offsets = [10, 20, 30, 40, 50]
            preds = predictor.train_and_predict(history, offsets)
            
            # Save predictions
            for target_time, val in preds:
                pred_record = Prediction(
                    timestamp=now,
                    target_timestamp=target_time,
                    metric_name=name,
                    predicted_value=val,
                    model_type="linear_regression"
                )
                db.add(pred_record)
                predictions_created += 1
                
        db.commit()
        return f"Created {predictions_created} predictions at {now}"
    except Exception as e:
        db.rollback()
        raise e
    finally:
        db.close()
