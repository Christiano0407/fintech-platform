from fastapi import APIRouter, Query
import httpx

router = APIRouter(prefix="/api/market", tags=["market"])

YAHOO_FINANCE_BASE = "https://query1.finance.yahoo.com/v8/finance"


@router.get("/chart/{symbol}")
async def get_chart_data(symbol: str, interval: str = "1d", range_: str = "5d"):
    async with httpx.AsyncClient(timeout=30.0) as client:
        url = f"{YAHOO_FINANCE_BASE}/chart/{symbol}"
        params = {"interval": interval, "range": range_}

        try:
            response = await client.get(url, params=params)
            response.raise_for_status()
            return response.json()
        except httpx.HTTPStatusError as e:
            return {"error": f"HTTP error: {e.response.status_code}"}
        except httpx.RequestError as e:
            return {"error": f"Request error: {str(e)}"}


@router.get("/quote/{symbol}")
async def get_quote(symbol: str):
    async with httpx.AsyncClient(timeout=30.0) as client:
        url = f"{YAHOO_FINANCE_BASE}/quote/{symbol}"

        try:
            response = await client.get(url)
            response.raise_for_status()
            return response.json()
        except httpx.HTTPStatusError as e:
            return {"error": f"HTTP error: {e.response.status_code}"}
        except httpx.RequestError as e:
            return {"error": f"Request error: {str(e)}"}
