"use client";

import { useEffect, useState } from "react";
import { useAuth } from "@/lib/auth-context";
import { useRouter } from "next/navigation";
import Link from "next/link";

export default function DashboardPage() {
  const { user, isLoading, logout } = useAuth();
  const router = useRouter();
  const [stockData, setStockData] = useState<any[]>([]);
  const [stockSymbol, setStockSymbol] = useState("SPY");

  useEffect(() => {
    if (!isLoading && !user) {
      router.push("/auth/login");
    }
  }, [user, isLoading, router]);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const response = await fetch(
          `https://query1.finance.yahoo.com/v8/finance/chart/${stockSymbol}?interval=1d&range=5d`
        );
        const data = await response.json();
        const result = data.chart?.result?.[0];
        
        if (result && result.timestamp) {
          const quotes = result.indicators?.quote?.[0];
          const formatted = result.timestamp.map((t: number, i: number) => ({
            date: new Date(t * 1000).toLocaleDateString(),
            close: quotes?.close?.[i]?.toFixed(2) || "0",
            change: ((quotes?.close?.[i] - quotes?.open?.[i]) / quotes?.open?.[i] * 100).toFixed(2) || "0"
          }));
          setStockData(formatted.slice(-5));
        }
      } catch (error) {
        console.error("Error fetching data:", error);
      }
    };
    fetchData();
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
        <div className="mb-6">
          <div className="flex items-center space-x-4">
            <label className="text-sm font-medium text-gray-300">Symbol:</label>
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
        </div>

        {/* Chart Placeholder */}
        <div className="bg-gray-800 rounded-xl p-8 mb-8">
          <h2 className="text-xl font-semibold mb-4">{stockSymbol} - S&P 500 ETF</h2>
          <div className="h-[400px] flex items-center justify-center bg-gray-700 rounded-lg">
            <div className="text-center">
              <p className="text-gray-400 mb-2">📈 Chart Area</p>
              <p className="text-sm text-gray-500">TradingView chart coming soon</p>
            </div>
          </div>
          
          {/* Stock Data Table */}
          {stockData.length > 0 && (
            <div className="mt-6">
              <h3 className="text-lg font-medium mb-4">Recent Prices</h3>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="text-gray-400 border-b border-gray-700">
                      <th className="text-left py-2 px-4">Date</th>
                      <th className="text-right py-2 px-4">Close</th>
                      <th className="text-right py-2 px-4">Change %</th>
                    </tr>
                  </thead>
                  <tbody>
                    {stockData.map((item, i) => (
                      <tr key={i} className="border-b border-gray-700/50">
                        <td className="py-2 px-4">{item.date}</td>
                        <td className="text-right py-2 px-4">${item.close}</td>
                        <td className={`text-right py-2 px-4 ${parseFloat(item.change) >= 0 ? 'text-green-400' : 'text-red-400'}`}>
                          {item.change}%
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
