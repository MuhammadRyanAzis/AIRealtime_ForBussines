import datetime
from typing import List, Tuple
from app.models import Metric

class MetricPredictor:
    def __init__(self, model_type: str = "linear_regression"):
        self.model_type = model_type
        # slope and intercept for linear regression
        self.slope = 0.0
        self.intercept = 0.0

    def train_and_predict(
        self, 
        historical_metrics: List[Metric], 
        prediction_steps_seconds: List[int]
    ) -> List[Tuple[datetime.datetime, float]]:
        """
        Trains a linear regression model on historical metrics using pure Python
        and predicts values for future intervals.
        """
        if not historical_metrics or len(historical_metrics) < 5:
            last_value = historical_metrics[-1].value if historical_metrics else 0.0
            now = datetime.datetime.utcnow()
            predictions = []
            for offset in prediction_steps_seconds:
                target_time = now + datetime.timedelta(seconds=offset)
                predictions.append((target_time, float(last_value)))
            return predictions

        # Sort chronologically just in case
        metrics = sorted(historical_metrics, key=lambda x: x.timestamp)
        
        # We need relative seconds as X to keep numbers small
        min_time = metrics[0].timestamp
        
        X = []
        Y = []
        for m in metrics:
            sec = (m.timestamp - min_time).total_seconds()
            X.append(sec)
            Y.append(m.value)
            
        n = len(X)
        sum_x = sum(X)
        sum_y = sum(Y)
        sum_x_sq = sum(x*x for x in X)
        sum_xy = sum(X[i]*Y[i] for i in range(n))
        
        # Calculate slope (m) and y-intercept (b)
        denominator = (n * sum_x_sq - sum_x * sum_x)
        if denominator == 0:
            self.slope = 0
            self.intercept = sum_y / n if n > 0 else 0
        else:
            self.slope = (n * sum_xy - sum_x * sum_y) / denominator
            self.intercept = (sum_y - self.slope * sum_x) / n
            
        # Make predictions
        predictions = []
        now = datetime.datetime.utcnow()
        base_seconds = (now - min_time).total_seconds()
        
        for offset in prediction_steps_seconds:
            target_time = now + datetime.timedelta(seconds=offset)
            target_seconds = base_seconds + offset
            
            # y = mx + b
            pred_val = self.slope * target_seconds + self.intercept
            pred_val = max(0.0, float(pred_val))
            
            predictions.append((target_time, pred_val))
            
        return predictions
