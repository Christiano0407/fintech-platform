"use client";

import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";

export default function SubscriptionSuccessPage() {
  const searchParams = useSearchParams();
  const sessionId = searchParams.get("session_id");
  const [status, setStatus] = useState<"loading" | "success" | "error">("loading");

  useEffect(() => {
    if (sessionId) {
      setStatus("success");
    } else {
      setStatus("error");
    }
  }, [sessionId]);

  if (status === "loading") {
    return (
      <div className="min-h-screen bg-gray-900 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-900 text-white">
      <div className="max-w-2xl mx-auto px-4 py-16 text-center">
        {status === "success" ? (
          <>
            <div className="mb-8">
              <div className="w-24 h-24 bg-green-500/20 rounded-full flex items-center justify-center mx-auto mb-6">
                <svg
                  className="w-12 h-12 text-green-500"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M5 13l4 4L19 7"
                  />
                </svg>
              </div>
              <h1 className="text-4xl font-bold mb-4">¡Suscripción Exitosa!</h1>
              <p className="text-xl text-gray-400 mb-2">
                Gracias por suscribirte a Finance Plus
              </p>
              <p className="text-sm text-gray-500">
                Session ID: {sessionId}
              </p>
            </div>

            <div className="bg-gray-800 rounded-xl p-6 mb-8 text-left">
              <h2 className="text-lg font-semibold mb-4">¿Qué sigue?</h2>
              <ul className="space-y-3 text-gray-300">
                <li className="flex items-start">
                  <span className="text-green-500 mr-2">✓</span>
                  Tu suscripción está activa
                </li>
                <li className="flex items-start">
                  <span className="text-green-500 mr-2">✓</span>
                  Recibirás un correo de confirmación
                </li>
                <li className="flex items-start">
                  <span className="text-green-500 mr-2">✓</span>
                  Acceso completo a contenido premium
                </li>
              </ul>
            </div>

            <div className="flex gap-4 justify-center">
              <Link
                href="/dashboard"
                className="px-8 py-3 bg-blue-600 hover:bg-blue-700 rounded-lg font-medium"
              >
                Ir al Dashboard
              </Link>
              <Link
                href="/subscription"
                className="px-8 py-3 bg-gray-700 hover:bg-gray-600 rounded-lg font-medium"
              >
                Ver Planes
              </Link>
            </div>
          </>
        ) : (
          <>
            <div className="mb-8">
              <div className="w-24 h-24 bg-red-500/20 rounded-full flex items-center justify-center mx-auto mb-6">
                <svg
                  className="w-12 h-12 text-red-500"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M6 18L18 6M6 6l12 12"
                  />
                </svg>
              </div>
              <h1 className="text-4xl font-bold mb-4">Error en la Suscripción</h1>
              <p className="text-xl text-gray-400">
                No se pudo procesar tu suscripción
              </p>
            </div>

            <div className="flex gap-4 justify-center">
              <Link
                href="/subscription"
                className="px-8 py-3 bg-blue-600 hover:bg-blue-700 rounded-lg font-medium"
              >
                Intentar de Nuevo
              </Link>
              <Link
                href="/dashboard"
                className="px-8 py-3 bg-gray-700 hover:bg-gray-600 rounded-lg font-medium"
              >
                Volver al Dashboard
              </Link>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
