"use client";

import { useEffect, useRef, useState } from "react";
import { useAuth } from "@/lib/auth-context";
import { useRouter } from "next/navigation";
import dynamic from "next/dynamic";

const LightweightCharts = dynamic(() => import("lightweight-charts"), { ssr: false });

interface StockData {
  time: string;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
}

export default function DashboardPage() {
  const { user, isLoading, logout } = useAuth();
  const router = useRouter();
  const chartContainerRef = useRef<HTMLDivElement>(null);
  const chartRef = useRef<any>(null);
  const candleSeriesRef = useRef<any>(null);
  const volumeSeriesRef = useRef<any>(null);
  const [stockSymbol, setStockSymbol] = useState("SPY");
  const [stockData, setStockData] = useState<StockData[]>([]);

  useEffect(() => {
    if (!isLoading && !user) {
      router.push("/auth/login");
    }
  }, [user, isLoading, router]);

  useEffect(() => {
    if (!chartContainerRef.current) return;

    const chart = LightweightCharts.createChart(chartContainerRef.current, {
      layout: {
        background: { type: "solid", color: "#1a1a2e" },
        textColor: "#c9d1d9",
      },
      grid: {
        vertLines: { color: "#2d2d44" },
        horzLines: { color: "#2d2d44" },
      },
      crosshair: {
        mode: LightweightCharts.CrosshairMode.Normal,
      },
      rightPriceScale: {
        borderColor: "#2d2d44",
      },
      timeScale: {
        borderColor: "#2d2d44",
      },
    });

    chartRef.current = chart;

    const candleSeries = chart.addCandlestickSeries({
      upColor: "#26a69a",
      downColor: "#ef5350",
      borderVisible: false,
      wickUpColor: "#26a69a",
      wickDownColor: "#ef5350",
    });

    candleSeriesRef.current = candleSeries;

    const volumeSeries = chart.addHistogramSeries({
      color: "#26a69a",
      priceFormat: {
        type: "volume",
      },
      priceScaleId: "",
    });

    volumeSeriesRef.current = volumeSeries;

    volumeSeries.priceScale().applyOptions({
      scaleMargins: {
        top: 0.8,
        bottom: 0,
      },
    });

    const handleResize = () => {
      if (chartContainerRef.current) {
        chart.applyOptions({
          width: chartContainerRef.current.clientWidth,
          height: chartContainerRef.current.clientHeight,
        });
      }
    };

    window.addEventListener("resize", handleResize);
    handleResize();

    return () => {
      window.removeEventListener("resize", handleResize);
      chart.remove();
    };
  }, []);

  useEffect(() => {
    const fetchStockData = async () => {
      try {
        const response = await fetch(
          `https://query1.finance.yahoo.com/v8/finance/chart/${stockSymbol}?interval=1d&range=1y`
        );
        const data = await response.json();
        const result = data.chart?.result?.[0];

        if (result) {
          const timestamps = result.timestamp || [];
          const quote = result.indicators?.quote?.[0] || {};

          const chartData: StockData[] = timestamps.map((time: number, i: number) => ({
            time: new Date(time * 1000).toISOString().split("T")[0],
            open: quote.open?.[i] || 0,
            high: quote.high?.[i] || 0,
            low: quote.low?.[i] || 0,
            close: quote.close?.[i] || 0,
            volume: result.indicators?.quote?.[0]?.volume?.[i] || 0,
          }));

          setStockData(chartData);

          if (candleSeriesRef.current && volumeSeriesRef.current) {
            candleSeriesRef.current.setData(chartData);

            const volumeData = chartData.map((d) => ({
              time: d.time,
              value: d.volume,
              color: d.close >= d.open ? "#26a69a50" : "#ef535050",
            }));
            volumeSeriesRef.current.setData(volumeData);

            chartRef.current?.timeScale().fitContent();
          }
        }
      } catch (error) {
        console.error("Error fetching stock data:", error);
      }
    };

    if (stockSymbol) {
      fetchStockData();
    }
  }, [stockSymbol]);

  if (isLoading || !user) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-900">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  const symbols = ["SPY", "AAPL", "GOOGL", "MSFT", "AMZN", "TSLA", "META", "NVDA"];

  return (
    <div className="min-h-screen bg-gray-900 text-white">
      {/* Header */}
      <header className="border-b border-gray-800 bg-gray-900/80 backdrop-blur-sm sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-4">
              <span className="text-2xl font-bold text-blue-500">Finance+</span>
              <span className="text-gray-400">|</span>
              <span className="text-sm text-gray-400">Dashboard</span>
            </div>
            <div className="flex items-center space-x-4">
              <span className="text-sm text-gray-300">
                {user.email}
              </span>
              <button
                onClick={logout}
                className="px-4 py-2 text-sm font-medium bg-red-600 hover:bg-red-700 rounded-lg"
              >
                Cerrar Sesión
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Stock Selector */}
        <div className="mb-6">
          <div className="flex items-center space-x-4">
            <label className="text-sm font-medium text-gray-300">Symbol:</label>
            <select
              value={stockSymbol}
              onChange={(e) => setStockSymbol(e.target.value)}
              className="px-4 py-2 bg-gray-800 border border-gray-700 rounded-lg text-white focus:ring-2 focus:ring-blue-500"
            >
              {symbols.map((sym) => (
                <option key={sym} value={sym}>
                  {sym}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Chart */}
        <div className="bg-gray-800 rounded-xl p-4 mb-8">
          <h2 className="text-xl font-semibold mb-4">{stockSymbol} - S&P 500 ETF</h2>
          <div ref={chartContainerRef} className="h-[500px] w-full" />
        </div>

        {/* Subscription CTA */}
        <div className="bg-gradient-to-r from-blue-600 to-purple-600 rounded-xl p-8 text-center">
          <h3 className="text-2xl font-bold mb-2">Accede a contenido premium</h3>
          <p className="text-gray-200 mb-6">
            Desbloquea análisis avanzados, alertas personalizadas y más.
          </p>
          <button
            onClick={() => router.push("/subscription")}
            className="px-8 py-3 bg-white text-blue-600 font-semibold rounded-lg hover:bg-gray-100 transition"
          >
            Suscribirme Ahora
          </button>
        </div>
      </main>
    </div>
  );
}
