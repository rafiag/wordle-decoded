import pytest
from fastapi.testclient import TestClient
from backend.api.main import app

@pytest.fixture
def client():
    return TestClient(app)

def test_health_check(client):
    response = client.get("/api/v1/health")
    assert response.status_code == 200
    assert response.json()["status"] == "success"

def test_error_response_does_not_echo_untrusted_origin(client):
    response = client.get("/api/v1/does-not-exist", headers={"Origin": "https://evil.example"})
    assert response.status_code == 404
    assert "access-control-allow-origin" not in response.headers

def test_error_response_allows_listed_origin(client):
    response = client.get("/api/v1/does-not-exist", headers={"Origin": "https://rafiag.github.io"})
    assert response.status_code == 404
    assert response.headers["access-control-allow-origin"] == "https://rafiag.github.io"

def test_500_handler_cors_headers_only_for_listed_origins():
    # The 500 handler runs outside CORSMiddleware, so cors_error_headers is the only guard there
    from starlette.requests import Request
    from backend.api.main import cors_error_headers
    def req(origin):
        return Request({"type": "http", "headers": [(b"origin", origin.encode())]})
    assert cors_error_headers(req("https://evil.example")) == {}
    assert cors_error_headers(req("https://rafiag.github.io"))["Access-Control-Allow-Origin"] == "https://rafiag.github.io"
