"use client";

import Link from "next/link";

export default function SubscriptionCancelPage() {
  return (
    <div className="min-h-screen bg-gray-900 text-white">
      <div className="max-w-2xl mx-auto px-4 py-16 text-center">
        <div className="mb-8">
          <div className="w-24 h-24 bg-yellow-500/20 rounded-full flex items-center justify-center mx-auto mb-6">
            <svg
              className="w-12 h-12 text-yellow-500"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
              />
            </svg>
          </div>
          <h1 className="text-4xl font-bold mb-4">Suscripción Cancelada</h1>
          <p className="text-xl text-gray-400">
            No te preocupes, no se ha realizado ningún cargo
          </p>
        </div>

        <div className="bg-gray-800 rounded-xl p-6 mb-8 text-left">
          <h2 className="text-lg font-semibold mb-4">¿Cambiaste de opinión?</h2>
          <p className="text-gray-300 mb-4">
            Puedes volver a intentarlo cuando lo desees. Tu información de pago
            no ha sido guardada.
          </p>
          <ul className="space-y-3 text-gray-300">
            <li className="flex items-start">
              <span className="text-green-500 mr-2">✓</span>
              Sin cargos a tu tarjeta
            </li>
            <li className="flex items-start">
              <span className="text-green-500 mr-2">✓</span>
              Puedes intentarlo de nuevo en cualquier momento
            </li>
          </ul>
        </div>

        <div className="flex gap-4 justify-center">
          <Link
            href="/subscription"
            className="px-8 py-3 bg-blue-600 hover:bg-blue-700 rounded-lg font-medium"
          >
            Volver a los Planes
          </Link>
          <Link
            href="/dashboard"
            className="px-8 py-3 bg-gray-700 hover:bg-gray-600 rounded-lg font-medium"
          >
            Ir al Dashboard
          </Link>
        </div>
      </div>
    </div>
  );
}
