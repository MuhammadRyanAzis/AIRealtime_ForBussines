import datetime
from app.ml.predictor import MetricPredictor
from app.models import Metric

def test_predictor_fallback_insufficient_data():
    predictor = MetricPredictor()
    
    # 3 data points (less than 5)
    history = [
        Metric(metric_name="mrr", value=10.0, timestamp=datetime.datetime.utcnow() - datetime.timedelta(seconds=20)),
        Metric(metric_name="mrr", value=20.0, timestamp=datetime.datetime.utcnow() - datetime.timedelta(seconds=10)),
        Metric(metric_name="mrr", value=30.0, timestamp=datetime.datetime.utcnow())
    ]
    
    offsets = [10, 20]
    predictions = predictor.train_and_predict(history, offsets)
    
    assert len(predictions) == 2
    # Fallback path should return the last value (30.0) for both offsets
    assert predictions[0][1] == 30.0
    assert predictions[1][1] == 30.0
    assert predictions[0][0] > datetime.datetime.utcnow()

def test_predictor_linear_regression_sufficient_data():
    predictor = MetricPredictor()
    
    # 6 data points (sufficient data for training)
    # Creating a clear upward linear trend: y = 2 * step + 10
    base_time = datetime.datetime.utcnow() - datetime.timedelta(seconds=60)
    history = []
    for i in range(6):
        t = base_time + datetime.timedelta(seconds=i*10)
        history.append(
            Metric(metric_name="mrr", value=float(2 * i + 10), timestamp=t)
        )
        
    offsets = [10, 20]
    predictions = predictor.train_and_predict(history, offsets)
    
    assert len(predictions) == 2
    
    target_time_1, val_1 = predictions[0]
    target_time_2, val_2 = predictions[1]
    
    # Predictions should reflect the upward trend
    assert val_1 > 20.0
    assert val_2 > val_1
    assert target_time_1 > datetime.datetime.utcnow()
