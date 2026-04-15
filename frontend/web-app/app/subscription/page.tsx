"use client";

import { useState, useEffect } from "react";
import { useAuth } from "@/lib/auth-context";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { API_URL, fetchWithAuth } from "@/lib/api";

interface Plan {
  id: number;
  name: string;
  description: string;
  price: number;
  currency: string;
  interval: string;
  features: string[];
}

export default function SubscriptionPage() {
  const { user, isLoading, token } = useAuth();
  const router = useRouter();
  const [plans, setPlans] = useState<Plan[]>([]);
  const [currentSubscription, setCurrentSubscription] = useState<any>(null);
  const [isLoadingPlans, setIsLoadingPlans] = useState(true);
  const [isLoadingCheckout, setIsLoadingCheckout] = useState<number | null>(null);

  useEffect(() => {
    if (!isLoading && !user) {
      router.push("/auth/login");
    }
  }, [user, isLoading, router]);

  useEffect(() => {
    const fetchPlans = async () => {
      try {
        const data = await fetchWithAuth("/api/subscriptions/plans");
        setPlans(data);
      } catch (error) {
        console.error("Error fetching plans:", error);
      } finally {
        setIsLoadingPlans(false);
      }
    };

    const fetchSubscription = async () => {
      if (!user?.id) return;
      try {
        const data = await fetchWithAuth(`/api/subscriptions/me?user_id=${user.id}`);
        setCurrentSubscription(data);
      } catch (error: any) {
        if (error?.message?.includes("404")) {
          setCurrentSubscription(null);
        } else {
          console.error("Error fetching subscription:", error);
        }
      }
    };

    if (user) {
      fetchPlans();
      fetchSubscription();
    }
  }, [user]);

  const handleSubscribe = async (planId: number) => {
    if (!user) {
      alert("No hay usuario logueado");
      return;
    }

    setIsLoadingCheckout(planId);
    console.log("User:", user);
    console.log("User.id:", user.id);
    console.log("User.email:", user.email);
    
    try {
      const url = `/api/subscriptions/subscribe?plan_id=${planId}&user_id=${user.id}&user_email=${encodeURIComponent(user.email)}`;
      console.log("Full URL:", url);
      console.log("Calling API...");
      
      const data = await fetchWithAuth(url, { method: "POST" });
      console.log("Response:", data);

      if (data.checkout_url) {
        window.location.href = data.checkout_url;
      }
    } catch (error) {
      const message = error instanceof Error ? error.message : "Error desconocido";
      console.error("Error creating checkout session:", message);
      alert(`Error: ${message}`);
    } finally {
      setIsLoadingCheckout(null);
    }
  };

  if (isLoading || !user) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-900">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-900 text-white">
      {/* Header */}
      <header className="border-b border-gray-800 bg-gray-900/80 backdrop-blur-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-4">
              <Link href="/dashboard" className="text-gray-400 hover:text-white">
                ← Volver al Dashboard
              </Link>
            </div>
            <div className="flex items-center space-x-4">
              <span className="text-sm text-gray-300">{user.email}</span>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold mb-4">Elige tu Plan</h1>
          <p className="text-xl text-gray-400">
            Desbloquea todo el potencial de trading con nuestra suscripción premium
          </p>
        </div>

        {currentSubscription && (
          <div className="mb-8 p-4 bg-green-900/30 border border-green-700 rounded-xl text-center">
            <p className="text-green-400 font-medium">
              Ya tienes una suscripción activa: {currentSubscription.status}
            </p>
          </div>
        )}

        {isLoadingPlans ? (
          <div className="flex justify-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
          </div>
        ) : (
          <div className="grid md:grid-cols-3 gap-8">
            {plans.map((plan) => (
              <div
                key={plan.id}
                className="bg-gray-800 rounded-xl p-8 border border-gray-700 hover:border-blue-500 transition"
              >
                <h3 className="text-2xl font-bold mb-2">{plan.name}</h3>
                <p className="text-gray-400 mb-4">{plan.description}</p>
                <div className="mb-6">
                  <span className="text-4xl font-bold">${plan.price}</span>
                  <span className="text-gray-400">/{plan.interval}</span>
                </div>
                <ul className="space-y-3 mb-8">
                  {plan.features?.map((feature, index) => (
                    <li key={index} className="flex items-center text-gray-300">
                      <svg
                        className="w-5 h-5 text-green-500 mr-2"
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
                      {feature}
                    </li>
                  ))}
                </ul>
                <button
                  onClick={() => handleSubscribe(plan.id)}
                  disabled={isLoadingCheckout === plan.id || currentSubscription?.status === "active"}
                  className="w-full py-3 bg-blue-600 hover:bg-blue-700 rounded-lg font-medium disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {isLoadingCheckout === plan.id
                    ? "Procesando..."
                    : currentSubscription?.status === "active"
                    ? "Suscrito"
                    : "Suscribirme"}
                </button>
              </div>
            ))}
          </div>
        )}

        {/* Stripe Test Info */}
        <div className="mt-12 p-6 bg-gray-800 rounded-xl border border-gray-700">
          <h3 className="text-lg font-semibold mb-2">🧪 Modo de Prueba</h3>
          <p className="text-gray-400 text-sm">
            Usa la tarjeta de prueba de Stripe: <code className="bg-gray-700 px-2 py-1 rounded">4242 4242 4242 4242</code>
          </p>
          <p className="text-gray-400 text-sm mt-1">
            Cualquier fecha futura y CVC 123.
          </p>
        </div>
      </main>
    </div>
  );
}
