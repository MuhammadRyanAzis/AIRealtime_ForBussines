import asyncio
import datetime
import logging
from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.config import settings
from app.database import engine, Base, SessionLocal
from app.api import auth, metrics
from app.workers.tasks import simulate_metric_value
from app.ml.predictor import MetricPredictor
from app.models import Metric, Prediction

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

# Run SQLite table creation
Base.metadata.create_all(bind=engine)

# Fallback background loop for local testing without Celery/Redis
async def local_simulation_loop():
    """
    Background simulation that generates mock metrics and predicts future trends.
    Directly broadcasts updates to connected WebSocket clients.
    """
    logger.info("Local background simulation loop started.")
    step = 0
    predictor = MetricPredictor()
    
    while True:
        try:
            await asyncio.sleep(settings.DATA_GENERATION_INTERVAL)
            db = SessionLocal()
            try:
                now = datetime.datetime.utcnow()
                metrics_payload = []
                
                # 1. Generate and save current metrics
                for name in ["mrr", "cac", "churn_rate"]:
                    val = simulate_metric_value(name, step)
                    metric = Metric(metric_name=name, value=val, timestamp=now)
                    db.add(metric)
                    metrics_payload.append({
                        "metric_name": name,
                        "value": round(val, 2),
                        "timestamp": now.isoformat()
                    })
                
                db.commit()
                
                # 2. Run prediction periodically (every 30 seconds, which is every 6 steps since interval is 5s)
                predictions_payload = []
                if step % 6 == 0:
                    for name in ["mrr", "cac", "churn_rate"]:
                        # Fetch history
                        history = (
                            db.query(Metric)
                            .filter(Metric.metric_name == name)
                            .order_by(Metric.timestamp.desc())
                            .limit(100)
                            .all()
                        )
                        history.reverse()
                        
                        if history:
                            offsets = [10, 20, 30, 40, 50]
                            preds = predictor.train_and_predict(history, offsets)
                            
                            for target_time, val in preds:
                                pred_record = Prediction(
                                    timestamp=now,
                                    target_timestamp=target_time,
                                    metric_name=name,
                                    predicted_value=val,
                                    model_type="linear_regression"
                                )
                                db.add(pred_record)
                                predictions_payload.append({
                                    "metric_name": name,
                                    "predicted_value": round(val, 2),
                                    "target_timestamp": target_time.isoformat(),
                                    "timestamp": now.isoformat()
                                })
                    db.commit()
                
                # 3. Broadcast to all active WebSockets
                if metrics.manager.active_connections:
                    # Calculate updated stats for the live view
                    stats_payload = []
                    for name in ["mrr", "cac", "churn_rate"]:
                        stats = metrics.calculate_metric_stats(db, name)
                        stats_payload.append({
                            "name": stats.name,
                            "current_value": stats.current_value,
                            "mean_value": stats.mean_value,
                            "min_value": stats.min_value,
                            "max_value": stats.max_value,
                            "prediction_next": stats.prediction_next
                        })
                    
                    await metrics.manager.broadcast({
                        "type": "tick",
                        "timestamp": now.isoformat(),
                        "metrics": metrics_payload,
                        "predictions": predictions_payload,
                        "stats": stats_payload
                    })
                
                step += 1
            except Exception as ex:
                db.rollback()
                logger.error(f"Error in simulation loop database step: {ex}")
            finally:
                db.close()
                
        except asyncio.CancelledError:
            logger.info("Simulation loop task was cancelled.")
            break
        except Exception as e:
            logger.error(f"Error in simulation loop: {e}")

@asynccontextmanager
async def lifespan(app: FastAPI):
    # Startup: Start local simulation task
    sim_task = asyncio.create_task(local_simulation_loop())
    yield
    # Shutdown: Cancel simulation task
    sim_task.cancel()
    try:
        await sim_task
    except asyncio.CancelledError:
        pass

app = FastAPI(
    title=settings.PROJECT_NAME,
    lifespan=lifespan,
    openapi_url=f"{settings.API_V1_STR}/openapi.json"
)

# CORS configuration
origins = [
    "http://localhost:5173",  # Vite dev server
    "http://localhost:3000",  # React default
    "http://127.0.0.1:5173",
    "http://127.0.0.1:3000",
    "*"                       # Fallback to allow any origin in development
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include routers
app.include_router(auth.router, prefix=settings.API_V1_STR)
app.include_router(metrics.router, prefix=settings.API_V1_STR)

@app.get("/")
def root():
    return {
        "message": f"Welcome to the {settings.PROJECT_NAME} API!",
        "docs_url": "/docs"
    }
