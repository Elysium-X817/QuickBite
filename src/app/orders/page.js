"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Lock, MapPin, Package, Phone, RefreshCw } from "lucide-react";
import { useAuth } from "@/context/AuthContext";

// Bistro-themed badge color styles for each order status
const STATUS_STYLES = {
  Pending: "border-amber-200 bg-amber-50 text-amber-800",
  Confirmed: "border-slate-200 bg-slate-100 text-slate-700",
  Preparing: "border-[#EFC9B8] bg-[#FDF2EC] text-[#96421F]",
  "Out for Delivery": "border-amber-300 bg-amber-100/70 text-[#96421F]",
  Delivered: "border-[#CBE2D5] bg-[#EAF3EE] text-[#2F6F4E]",
  Cancelled: "border-red-200 bg-red-50 text-red-700",
};

// Plain helper to fetch orders from GET /api/orders
async function getUserOrders(authToken) {
  const response = await fetch("/api/orders", {
    headers: {
      Authorization: `Bearer ${authToken}`,
    },
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.error || data.message || "Failed to load orders.");
  }

  return Array.isArray(data.orders) ? data.orders : [];
}

// Inner component mounted only when the user is signed in
function OrdersList({ token }) {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let ignore = false;

    async function loadOrders() {
      try {
        const list = await getUserOrders(token);
        if (!ignore) {
          setOrders(list);
          setError("");
        }
      } catch (err) {
        if (!ignore) {
          setError(err.message || "Something went wrong loading orders.");
        }
      } finally {
        if (!ignore) {
          setLoading(false);
        }
      }
    }

    loadOrders();

    return () => {
      ignore = true;
    };
  }, [token]);

  async function handleRefresh() {
    setLoading(true);
    setError("");

    try {
      const list = await getUserOrders(token);
      setOrders(list);
    } catch (err) {
      setError(err.message || "Something went wrong loading orders.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-[#1F1B18]">My Orders</h1>
          <p className="text-sm text-[#5C534A]">
            Track your Cash on Delivery orders and live delivery updates.
          </p>
        </div>

        <button
          type="button"
          onClick={handleRefresh}
          disabled={loading}
          className="inline-flex items-center gap-1.5 rounded-xl border border-[#E6DDD0] bg-white px-3.5 py-2 text-xs font-semibold text-[#5C534A] transition-colors hover:bg-[#FAF6F0] hover:text-[#1F1B18] disabled:opacity-60"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />
          <span>Refresh</span>
        </button>
      </div>

      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-xs font-medium text-red-700">
          {error}
        </div>
      )}

      {loading ? (
        <div className="rounded-2xl border border-[#E6DDD0] bg-white p-10 text-center text-sm text-[#5C534A] shadow-sm">
          Loading your orders...
        </div>
      ) : orders.length === 0 ? (
        <div className="rounded-2xl border border-[#E6DDD0] bg-white p-12 text-center shadow-sm">
          <Package className="mx-auto h-10 w-10 text-[#B4532A]/60" />
          <h2 className="mt-3 text-lg font-semibold text-[#1F1B18]">
            No orders placed yet
          </h2>
          <p className="mt-1 text-sm text-[#5C534A]">
            Explore the menu, add items to your cart, and place a COD order.
          </p>
          <Link
            href="/"
            className="mt-5 inline-block rounded-xl bg-[#B4532A] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#96421F]"
          >
            Browse Menu
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((order) => {
            const statusClass =
              STATUS_STYLES[order.status] ||
              "border-[#E6DDD0] bg-[#FAF6F0] text-[#5C534A]";
            const formattedDate = order.createdAt
              ? new Date(order.createdAt).toLocaleString()
              : "Just now";

            return (
              <article
                key={order._id}
                className="space-y-4 rounded-2xl border border-[#E6DDD0] bg-white p-5 shadow-sm transition-all duration-200 hover:border-[#D7C9B8]"
              >
                <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#EFE7DC] pb-3">
                  <div>
                    <p className="text-xs text-[#5C534A]">
                      Order ID:{" "}
                      <span className="font-mono text-[#1F1B18]">
                        {order._id}
                      </span>
                    </p>
                    <p className="mt-0.5 text-xs text-[#5C534A]">
                      Placed on {formattedDate}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2.5">
                    <span
                      className={`rounded-full border px-3 py-1 text-xs font-semibold ${statusClass}`}
                    >
                      {order.status || "Pending"}
                    </span>
                    <span className="rounded-full border border-[#CBE2D5] bg-[#EAF3EE] px-2.5 py-1 text-xs font-semibold text-[#2F6F4E]">
                      COD
                    </span>
                    <span className="text-sm font-bold text-[#1F1B18]">
                      ${Number(order.totalAmount || 0).toFixed(2)}
                    </span>
                  </div>
                </div>

                {/* Ordered Items */}
                {Array.isArray(order.items) && order.items.length > 0 && (
                  <div className="space-y-1.5 text-sm text-[#5C534A]">
                    {order.items.map((item, idx) => (
                      <div
                        key={item.foodItem || idx}
                        className="flex justify-between gap-2"
                      >
                        <span>
                          {item.name} × {item.quantity}
                        </span>
                        <span className="font-semibold text-[#1F1B18]">
                          ${(Number(item.price) * item.quantity).toFixed(2)}
                        </span>
                      </div>
                    ))}
                  </div>
                )}

                {/* Delivery Info */}
                <div className="flex flex-wrap gap-x-6 gap-y-1 border-t border-[#EFE7DC] pt-3 text-xs text-[#5C534A]">
                  <span className="flex items-center gap-1.5">
                    <Phone className="h-3.5 w-3.5 text-[#B4532A]" />
                    <span>
                      {order.customerName} • {order.phone}
                    </span>
                  </span>
                  <span className="flex items-center gap-1.5">
                    <MapPin className="h-3.5 w-3.5 text-[#B4532A]" />
                    <span>{order.deliveryAddress}</span>
                  </span>
                </div>

                {order.notes && (
                  <p className="text-xs text-[#5C534A]">
                    Note: <span className="text-[#1F1B18]">{order.notes}</span>
                  </p>
                )}
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}

// My Orders Page: requires login before fetching user's order history
export default function OrdersPage() {
  const { user, token, isLoaded } = useAuth();

  if (!isLoaded) {
    return (
      <div className="rounded-2xl border border-[#E6DDD0] bg-white p-10 text-center text-sm text-[#5C534A] shadow-sm">
        Loading your orders...
      </div>
    );
  }

  if (!user || !token) {
    return (
      <div className="mx-auto max-w-md rounded-2xl border border-[#E6DDD0] bg-white p-8 text-center shadow-sm">
        <Lock className="mx-auto h-10 w-10 text-[#B4532A]" />
        <h1 className="mt-3 text-xl font-bold text-[#1F1B18]">My Orders</h1>
        <p className="mt-1 text-sm text-[#5C534A]">
          Please sign in to view your Cash on Delivery order history.
        </p>
        <Link
          href="/login"
          className="mt-5 inline-block rounded-xl bg-[#B4532A] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#96421F]"
        >
          Go to Login
        </Link>
      </div>
    );
  }

  return <OrdersList token={token} />;
}
