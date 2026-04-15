"use client";

import { useEffect, useState } from "react";
import { useAuth } from "@/lib/auth-context";
import { useRouter } from "next/navigation";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, AreaChart, Area } from "recharts";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080";

interface StockData {
  date: string;
  close: number;
  open: number;
  high: number;
  low: number;
  volume: number;
  change: number;
}

export default function DashboardPage() {
  const { user, isLoading, logout } = useAuth();
  const router = useRouter();
  const [stockData, setStockData] = useState<StockData[]>([]);
  const [stockSymbol, setStockSymbol] = useState("SPY");
  const [isLoadingData, setIsLoadingData] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!isLoading && !user) {
      router.push("/auth/login");
    }
  }, [user, isLoading, router]);

  useEffect(() => {
    const fetchStockData = async () => {
      setIsLoadingData(true);
      setError(null);
      try {
        const response = await fetch(
          `${API_URL}/api/market/chart/${stockSymbol}?interval=1d&range=30d`
        );

        if (!response.ok) {
          if (response.status === 429) {
            throw new Error('LIMIT_EXCEEDED');
          }
          throw new Error('Error al obtener datos del mercado');
        }

        const data = await response.json();

        if (data.error) {
          throw new Error(data.error);
        }

        const result = data.chart?.result?.[0];

        if (result && result.timestamp) {
          const timestamps = result.timestamp;
          const quotes = result.indicators?.quote?.[0];
          const adjustedClose = result.indicators?.adjclose?.quote?.[0] || quotes?.close;

          const formatted: StockData[] = timestamps.map((t: number, i: number) => {
            const close = adjustedClose?.[i] || quotes?.close?.[i] || 0;
            const open = quotes?.open?.[i] || close;
            const high = quotes?.high?.[i] || close;
            const low = quotes?.low?.[i] || close;
            const prevClose = adjustedClose?.[i - 1] || quotes?.close?.[i - 1] || close;
            const change = prevClose > 0 ? ((close - prevClose) / prevClose) * 100 : 0;

            return {
              date: new Date(t * 1000).toLocaleDateString('es-ES', { month: 'short', day: 'numeric' }),
              close: Number(close.toFixed(2)),
              open: Number(open.toFixed(2)),
              high: Number(high.toFixed(2)),
              low: Number(low.toFixed(2)),
              volume: quotes?.volume?.[i] || 0,
              change: Number(change.toFixed(2)),
            };
          });

          setStockData(formatted.slice(-30));
        } else {
          setStockData([]);
          setError("No se encontraron datos para este símbolo");
        }
      } catch (err) {
        console.error("Error fetching stock data:", err);
        setError(err instanceof Error ? err.message : "Error al cargar datos");
        setStockData([]);
      } finally {
        setIsLoadingData(false);
      }
    };

    fetchStockData();
  }, [stockSymbol]);

  if (isLoading || !user) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-900">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  const symbols = ["SPY", "AAPL", "GOOGL", "MSFT", "AMZN", "TSLA", "META", "NVDA"];
  const currentPrice = stockData.length > 0 ? stockData[stockData.length - 1].close : 0;
  const priceChange = stockData.length > 1 ? stockData[stockData.length - 1].change : 0;
  const isPositive = priceChange >= 0;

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
              <span className="text-sm text-gray-300">{user.email}</span>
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
        <div className="mb-6 flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <label className="text-sm font-medium text-gray-300">Símbolo:</label>
            <select
              value={stockSymbol}
              onChange={(e) => setStockSymbol(e.target.value)}
              className="px-4 py-2 bg-gray-800 border border-gray-700 rounded-lg text-white focus:ring-2 focus:ring-blue-500"
            >
              {symbols.map((sym) => (
                <option key={sym} value={sym}>{sym}</option>
              ))}
            </select>
          </div>
          {stockData.length > 0 && (
            <div className="text-right">
              <div className="text-2xl font-bold">${currentPrice.toLocaleString()}</div>
              <div className={`text-sm ${isPositive ? 'text-green-400' : 'text-red-400'}`}>
                {isPositive ? '+' : ''}{priceChange.toFixed(2)}%
              </div>
            </div>
          )}
        </div>

        {/* Chart Area */}
        <div className="bg-gray-800 rounded-xl p-6 mb-8">
          <h2 className="text-xl font-semibold mb-4">{stockSymbol} - Chart</h2>

          {isLoadingData ? (
            <div className="h-[400px] flex items-center justify-center">
              <div className="text-center">
                <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500 mx-auto mb-4"></div>
                <p className="text-gray-400">Cargando datos del mercado...</p>
              </div>
            </div>
          ) : error === 'LIMIT_EXCEEDED' ? (
            <div className="h-[400px] flex items-center justify-center">
              <div className="text-center">
                <div className="text-6xl mb-4">📊</div>
                <p className="text-yellow-400 text-xl mb-2">Servicio temporalmente no disponible</p>
                <p className="text-gray-400 mb-4">Yahoo Finance está experimentando alta demanda</p>
                <button
                  onClick={() => fetch(`${API_URL}/api/market/chart/${stockSymbol}?interval=1d&range=30d`).then(r => r.ok ? window.location.reload() : null)}
                  className="px-4 py-2 bg-blue-600 hover:bg-blue-700 rounded-lg text-sm"
                >
                  Reintentar
                </button>
              </div>
            </div>
          ) : error ? (
            <div className="h-[400px] flex items-center justify-center">
              <div className="text-center">
                <p className="text-yellow-400 text-xl mb-2">⚠️</p>
                <p className="text-gray-400">{error}</p>
                <p className="text-xs text-gray-600 mt-2">
                  Selecciona otro símbolo o intenta más tarde
                </p>
              </div>
            </div>
          ) : stockData.length > 0 ? (
            <div className="h-[400px]">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={stockData} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
                  <defs>
                    <linearGradient id="colorClose" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor={isPositive ? "#22c55e" : "#ef4444"} stopOpacity={0.3}/>
                      <stop offset="95%" stopColor={isPositive ? "#22c55e" : "#ef4444"} stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                  <XAxis
                    dataKey="date"
                    stroke="#9ca3af"
                    tick={{ fill: '#9ca3af', fontSize: 12 }}
                  />
                  <YAxis
                    stroke="#9ca3af"
                    tick={{ fill: '#9ca3af', fontSize: 12 }}
                    domain={['auto', 'auto']}
                    tickFormatter={(value) => `$${value}`}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#1f2937',
                      border: '1px solid #374151',
                      borderRadius: '8px',
                      color: '#fff'
                    }}
                    formatter={(value) => [`$${Number(value).toFixed(2)}`, 'Precio']}
                  />
                  <Area
                    type="monotone"
                    dataKey="close"
                    stroke={isPositive ? "#22c55e" : "#ef4444"}
                    fillOpacity={1}
                    fill="url(#colorClose)"
                    strokeWidth={2}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          ) : null}

          {/* Stock Data Table */}
          {stockData.length > 0 && (
            <div className="mt-6">
              <h3 className="text-lg font-medium mb-4">Precios Recientes</h3>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="text-gray-400 border-b border-gray-700">
                      <th className="text-left py-2 px-4">Fecha</th>
                      <th className="text-right py-2 px-4">Apertura</th>
                      <th className="text-right py-2 px-4">Cierre</th>
                      <th className="text-right py-2 px-4">Alto</th>
                      <th className="text-right py-2 px-4">Bajo</th>
                      <th className="text-right py-2 px-4">Cambio %</th>
                    </tr>
                  </thead>
                  <tbody>
                    {[...stockData].reverse().slice(0, 10).map((item, i) => (
                      <tr key={i} className="border-b border-gray-700/50">
                        <td className="py-2 px-4">{item.date}</td>
                        <td className="text-right py-2 px-4">${item.open}</td>
                        <td className="text-right py-2 px-4">${item.close}</td>
                        <td className="text-right py-2 px-4">${item.high}</td>
                        <td className="text-right py-2 px-4">${item.low}</td>
                        <td className={`text-right py-2 px-4 ${item.change >= 0 ? 'text-green-400' : 'text-red-400'}`}>
                          {item.change >= 0 ? '+' : ''}{item.change.toFixed(2)}%
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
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
