import pytest
from httpx import AsyncClient, ASGITransport
from app.main import app


@pytest.fixture
def anyio_backend():
    return "asyncio"


@pytest.fixture
async def client():
    transport = ASGITransport(app=app)
    async with AsyncClient(transport=transport, base_url="http://test") as ac:
        yield ac


@pytest.mark.asyncio
async def test_health_check(client):
    response = await client.get("/health")
    assert response.status_code == 200
    data = response.json()
    assert data["status"] == "healthy"
    assert data["service"] == "subscription-service"


@pytest.mark.asyncio
async def test_root_endpoint(client):
    response = await client.get("/")
    assert response.status_code == 200
    data = response.json()
    assert data["service"] == "Subscription Service"


@pytest.mark.asyncio
async def test_get_plans(client):
    response = await client.get("/api/subscriptions/plans")
    assert response.status_code == 200
    data = response.json()
    assert isinstance(data, list)
    assert len(data) >= 3


@pytest.mark.asyncio
async def test_get_plan_by_id(client):
    response = await client.get("/api/subscriptions/plans/1")
    assert response.status_code == 200
    data = response.json()
    assert data["id"] == 1
    assert "name" in data
    assert "price" in data


@pytest.mark.asyncio
async def test_get_nonexistent_plan(client):
    response = await client.get("/api/subscriptions/plans/9999")
    assert response.status_code == 404


@pytest.mark.asyncio
async def test_get_my_subscription_not_found(client):
    response = await client.get(
        "/api/subscriptions/me",
        params={"user_id": "00000000-0000-0000-0000-000000000000"},
    )
    assert response.status_code == 404
