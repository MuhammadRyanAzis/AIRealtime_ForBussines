def test_root_endpoint(client):
    response = client.get("/")
    assert response.status_code == 200
    assert "Welcome" in response.json()["message"]

def test_user_registration(client):
    register_data = {
        "email": "newuser@example.com",
        "password": "securepassword",
        "full_name": "New User"
    }
    response = client.post("/api/v1/auth/register", json=register_data)
    assert response.status_code == 201
    json_data = response.json()
    assert json_data["email"] == "newuser@example.com"
    assert "id" in json_data
    assert json_data["full_name"] == "New User"

def test_user_registration_duplicate(client):
    register_data = {
        "email": "test@example.com",  # Already seeded in conftest.py
        "password": "password123",
        "full_name": "Duplicate User"
    }
    response = client.post("/api/v1/auth/register", json=register_data)
    assert response.status_code == 400
    assert "already registered" in response.json()["detail"]

def test_login_and_token(client):
    login_data = {
        "username": "test@example.com",
        "password": "password123"
    }
    response = client.post("/api/v1/auth/token", data=login_data)
    assert response.status_code == 200
    json_data = response.json()
    assert "access_token" in json_data
    assert json_data["token_type"] == "bearer"

def test_get_me_unauthorized(client):
    response = client.get("/api/v1/auth/me")
    assert response.status_code == 401

def test_get_me_authorized(client):
    # First login to get token
    login_data = {
        "username": "test@example.com",
        "password": "password123"
    }
    token_response = client.post("/api/v1/auth/token", data=login_data)
    token = token_response.json()["access_token"]
    
    # Get profile info
    headers = {"Authorization": f"Bearer {token}"}
    response = client.get("/api/v1/auth/me", headers=headers)
    assert response.status_code == 200
    assert response.json()["email"] == "test@example.com"

def test_metrics_summary_authorized(client):
    # Login
    login_data = {
        "username": "test@example.com",
        "password": "password123"
    }
    token = client.post("/api/v1/auth/token", data=login_data).json()["access_token"]
    
    # Get dashboard summary
    headers = {"Authorization": f"Bearer {token}"}
    response = client.get("/api/v1/metrics/summary", headers=headers)
    assert response.status_code == 200
    json_data = response.json()
    assert "stats" in json_data
    assert "recent_metrics" in json_data
    assert "recent_predictions" in json_data
