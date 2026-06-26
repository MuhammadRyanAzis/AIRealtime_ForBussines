import datetime
from typing import List, Dict, Any
from fastapi import APIRouter, Depends, WebSocket, WebSocketDisconnect
from sqlalchemy.orm import Session
from sqlalchemy import func
from app.database import get_db
from app.models import Metric, Prediction
from app.schemas import DashboardSummary, MetricResponse, PredictionResponse, MetricStats
from app.api.auth import get_current_user
from app.models import User

router = APIRouter(prefix="/metrics", tags=["metrics"])

# WebSocket connection manager
class ConnectionManager:
    def __init__(self):
        self.active_connections: List[WebSocket] = []

    async def connect(self, websocket: WebSocket):
        await websocket.accept()
        self.active_connections.append(websocket)

    def disconnect(self, websocket: WebSocket):
        if websocket in self.active_connections:
            self.active_connections.remove(websocket)

    async def send_personal_message(self, message: dict, websocket: WebSocket):
        await websocket.send_json(message)

    async def broadcast(self, message: dict):
        # Create a list of copies to prevent thread modification issues
        for connection in list(self.active_connections):
            try:
                await connection.send_json(message)
            except Exception:
                # Remove inactive connection
                self.disconnect(connection)

manager = ConnectionManager()

def calculate_metric_stats(db: Session, name: str) -> MetricStats:
    # Get current value
    current = (
        db.query(Metric)
        .filter(Metric.metric_name == name)
        .order_by(Metric.timestamp.desc())
        .first()
    )
    current_val = current.value if current else 0.0
    
    # Calculate stats
    stats_query = (
        db.query(
            func.avg(Metric.value).label("avg_val"),
            func.min(Metric.value).label("min_val"),
            func.max(Metric.value).label("max_val")
        )
        .filter(Metric.metric_name == name)
        .first()
    )
    
    mean_val = stats_query.avg_val if stats_query.avg_val is not None else 0.0
    min_val = stats_query.min_val if stats_query.min_val is not None else 0.0
    max_val = stats_query.max_val if stats_query.max_val is not None else 0.0
    
    # Get latest prediction
    pred = (
        db.query(Prediction)
        .filter(Prediction.metric_name == name)
        .order_by(Prediction.target_timestamp.desc())
        .first()
    )
    pred_val = pred.predicted_value if pred else None
    
    return MetricStats(
        name=name,
        current_value=round(current_val, 2),
        mean_value=round(mean_val, 2),
        min_value=round(min_val, 2),
        max_value=round(max_val, 2),
        prediction_next=round(pred_val, 2) if pred_val is not None else None
    )

@router.get("/summary", response_model=DashboardSummary)
def get_dashboard_summary(db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    """
    Get a complete summary of current metrics stats, recent logs and forecasts.
    """
    metric_names = ["mrr", "cac", "churn_rate"]
    stats_list = [calculate_metric_stats(db, name) for name in metric_names]
    
    # Get last 50 metrics
    recent_m = (
        db.query(Metric)
        .order_by(Metric.timestamp.desc())
        .limit(50)
        .all()
    )
    recent_m.reverse() # chronological
    
    # Get last 20 predictions
    recent_p = (
        db.query(Prediction)
        .order_by(Prediction.timestamp.desc())
        .limit(20)
        .all()
    )
    recent_p.reverse() # chronological
    
    return DashboardSummary(
        stats=stats_list,
        recent_metrics=recent_m,
        recent_predictions=recent_p
    )

@router.get("/history/{metric_name}", response_model=List[MetricResponse])
def get_metric_history(
    metric_name: str, 
    limit: int = 100, 
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """
    Get historical data for a specific metric.
    """
    history = (
        db.query(Metric)
        .filter(Metric.metric_name == metric_name)
        .order_by(Metric.timestamp.desc())
        .limit(limit)
        .all()
    )
    history.reverse()
    return history

@router.get("/predictions/{metric_name}", response_model=List[PredictionResponse])
def get_metric_predictions(
    metric_name: str, 
    limit: int = 20, 
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """
    Get predictions for a specific metric.
    """
    preds = (
        db.query(Prediction)
        .filter(Prediction.metric_name == metric_name)
        .order_by(Prediction.timestamp.desc())
        .limit(limit)
        .all()
    )
    preds.reverse()
    return preds

# WebSocket Endpoint
@router.websocket("/ws/metrics")
async def websocket_endpoint(websocket: WebSocket):
    await manager.connect(websocket)
    try:
        # Upon connection, we can wait for requests or just keep the channel open.
        # The background worker broadcasts new data automatically.
        while True:
            # Keep connection alive, listen for any client messages (ping/pong)
            data = await websocket.receive_text()
            # If client requests a manual sync, we could handle it here
            if data == "sync":
                await websocket.send_json({"type": "ping_ack"})
    except WebSocketDisconnect:
        manager.disconnect(websocket)
    except Exception:
        manager.disconnect(websocket)
