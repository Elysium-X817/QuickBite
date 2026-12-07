"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  Plus,
  Package,
  RefreshCw,
  ShieldAlert,
  Lock,
  UtensilsCrossed,
} from "lucide-react";
import FoodImage from "@/components/FoodImage";
import { useAuth } from "@/context/AuthContext";

// Allowed order statuses matching Order.js
const ORDER_STATUSES = [
  "Pending",
  "Confirmed",
  "Preparing",
  "Out for Delivery",
  "Delivered",
  "Cancelled",
];

// Plain helper to fetch all food items (including unavailable ones)
async function getAdminFoods() {
  const response = await fetch("/api/foods?includeUnavailable=true");
  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.error || data.message || "Failed to load food items.");
  }

  return Array.isArray(data.foods) ? data.foods : [];
}

// Plain helper to fetch all orders for the admin dashboard
async function getAdminOrders(authToken) {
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

// Inner dashboard mounted only when an admin user is logged in
function AdminDashboard({ user, token }) {
  // Add Food form state
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [price, setPrice] = useState("");
  const [category, setCategory] = useState("Burgers");
  const [image, setImage] = useState("");
  const [isAvailable, setIsAvailable] = useState(true);

  const [addingFood, setAddingFood] = useState(false);
  const [foodMessage, setFoodMessage] = useState("");
  const [foodError, setFoodError] = useState("");

  // Existing foods & orders state
  const [foods, setFoods] = useState([]);
  const [loadingFoods, setLoadingFoods] = useState(true);
  const [foodsListError, setFoodsListError] = useState("");

  const [orders, setOrders] = useState([]);
  const [loadingOrders, setLoadingOrders] = useState(true);
  const [ordersError, setOrdersError] = useState("");
  const [updatingOrderId, setUpdatingOrderId] = useState(null);

  // Load initial foods and orders when admin dashboard mounts
  useEffect(() => {
    let ignore = false;

    async function loadDashboardData() {
      try {
        const [foodsList, ordersList] = await Promise.all([
          getAdminFoods(),
          getAdminOrders(token),
        ]);

        if (!ignore) {
          setFoods(foodsList);
          setOrders(ordersList);
          setFoodsListError("");
          setOrdersError("");
        }
      } catch (err) {
        if (!ignore) {
          setOrdersError(err.message || "Failed to load dashboard data.");
        }
      } finally {
        if (!ignore) {
          setLoadingFoods(false);
          setLoadingOrders(false);
        }
      }
    }

    loadDashboardData();

    return () => {
      ignore = true;
    };
  }, [token]);

  async function handleRefreshDashboard() {
    setLoadingFoods(true);
    setLoadingOrders(true);
    setFoodsListError("");
    setOrdersError("");

    try {
      const [foodsList, ordersList] = await Promise.all([
        getAdminFoods(),
        getAdminOrders(token),
      ]);
      setFoods(foodsList);
      setOrders(ordersList);
    } catch (err) {
      setOrdersError(err.message || "Failed to refresh dashboard.");
    } finally {
      setLoadingFoods(false);
      setLoadingOrders(false);
    }
  }

  // Create a new food item via POST /api/foods using a direct Image URL
  async function handleAddFood(e) {
    e.preventDefault();
    setFoodMessage("");
    setFoodError("");
    setAddingFood(true);

    try {
      const response = await fetch("/api/foods", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          name,
          description,
          price: Number(price),
          category,
          image,
          isAvailable,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || data.message || "Could not add item.");
      }

      if (data.food) {
        setFoods((prev) => [data.food, ...prev]);
      }

      setFoodMessage(`"${name}" added to the menu!`);
      setName("");
      setDescription("");
      setPrice("");
      setImage("");
      setIsAvailable(true);
    } catch (err) {
      setFoodError(err.message || "Error while adding food item.");
    } finally {
      setAddingFood(false);
    }
  }

  // Update an order's status via PATCH /api/orders
  async function handleStatusChange(orderId, newStatus) {
    setUpdatingOrderId(orderId);
    setOrdersError("");

    try {
      const response = await fetch("/api/orders", {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ orderId, status: newStatus }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.error || data.message || "Failed to update order status."
        );
      }

      setOrders((prev) =>
        prev.map((order) =>
          order._id === orderId ? { ...order, status: newStatus } : order
        )
      );
    } catch (err) {
      setOrdersError(err.message || "Could not update order status.");
    } finally {
      setUpdatingOrderId(null);
    }
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-[#1F1B18]">Admin Dashboard</h1>
          <p className="text-sm text-[#5C534A]">
            Signed in as{" "}
            <span className="font-semibold text-[#1F1B18]">{user.name}</span>{" "}
            (Admin)
          </p>
        </div>

        <button
          type="button"
          onClick={handleRefreshDashboard}
          disabled={loadingFoods || loadingOrders}
          className="inline-flex items-center gap-1.5 rounded-xl border border-[#E6DDD0] bg-white px-3.5 py-2 text-xs font-semibold text-[#5C534A] transition-colors hover:bg-[#FAF6F0] hover:text-[#1F1B18] disabled:opacity-60"
        >
          <RefreshCw
            className={`h-3.5 w-3.5 ${
              loadingFoods || loadingOrders ? "animate-spin" : ""
            }`}
          />
          <span>Refresh Data</span>
        </button>
      </div>

      {/* Section 1: Add New Food Item */}
      <form
        onSubmit={handleAddFood}
        className="space-y-4 rounded-2xl border border-[#E6DDD0] bg-white p-6 shadow-sm"
      >
        <div className="flex items-center gap-2">
          <UtensilsCrossed className="h-5 w-5 text-[#B4532A]" />
          <h2 className="text-lg font-bold text-[#1F1B18]">
            Add New Food Item
          </h2>
        </div>

        {foodMessage && (
          <div className="rounded-xl border border-[#CBE2D5] bg-[#EAF3EE] p-3 text-xs font-medium text-[#2F6F4E]">
            {foodMessage}
          </div>
        )}

        {foodError && (
          <div className="rounded-xl border border-red-200 bg-red-50 p-3 text-xs font-medium text-red-700">
            {foodError}
          </div>
        )}

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-semibold text-[#5C534A]">
              Food Name *
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Zinger Burger"
              className="w-full rounded-xl border border-[#E6DDD0] bg-[#FAF6F0] px-3 py-2 text-sm text-[#1F1B18] placeholder:text-[#5C534A]/60 focus:border-[#B4532A] focus:bg-white focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-[#5C534A]">
              Price ($) *
            </label>
            <input
              type="number"
              step="0.01"
              min="0"
              required
              value={price}
              onChange={(e) => setPrice(e.target.value)}
              placeholder="8.99"
              className="w-full rounded-xl border border-[#E6DDD0] bg-[#FAF6F0] px-3 py-2 text-sm text-[#1F1B18] placeholder:text-[#5C534A]/60 focus:border-[#B4532A] focus:bg-white focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-[#5C534A]">
              Category *
            </label>
            <input
              type="text"
              required
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              placeholder="Burgers, Pizza, Drinks..."
              className="w-full rounded-xl border border-[#E6DDD0] bg-[#FAF6F0] px-3 py-2 text-sm text-[#1F1B18] placeholder:text-[#5C534A]/60 focus:border-[#B4532A] focus:bg-white focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-[#5C534A]">
              Image URL (https://...) *
            </label>
            <input
              type="url"
              required
              value={image}
              onChange={(e) => setImage(e.target.value)}
              placeholder="https://images.unsplash.com/..."
              className="w-full rounded-xl border border-[#E6DDD0] bg-[#FAF6F0] px-3 py-2 text-sm text-[#1F1B18] placeholder:text-[#5C534A]/60 focus:border-[#B4532A] focus:bg-white focus:outline-none"
            />
          </div>
        </div>

        <div>
          <label className="mb-1 block text-xs font-semibold text-[#5C534A]">
            Description *
          </label>
          <textarea
            rows={2}
            required
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Crispy chicken fillet, lettuce, mayo, toasted bun"
            className="w-full rounded-xl border border-[#E6DDD0] bg-[#FAF6F0] px-3 py-2 text-sm text-[#1F1B18] placeholder:text-[#5C534A]/60 focus:border-[#B4532A] focus:bg-white focus:outline-none"
          />
        </div>

        <label className="flex items-center gap-2 text-xs font-semibold text-[#5C534A]">
          <input
            type="checkbox"
            checked={isAvailable}
            onChange={(e) => setIsAvailable(e.target.checked)}
            className="h-4 w-4 rounded border-[#E6DDD0] accent-[#B4532A]"
          />
          <span>Available on the menu right now</span>
        </label>

        <button
          type="submit"
          disabled={addingFood}
          className="inline-flex items-center gap-1.5 rounded-xl bg-[#B4532A] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#96421F] disabled:bg-[#D7C9B8]"
        >
          <Plus className="h-4 w-4" />
          <span>{addingFood ? "Adding..." : "Add Food Item"}</span>
        </button>
      </form>

      {/* Section 2: Existing Menu Items */}
      <section className="space-y-4 rounded-2xl border border-[#E6DDD0] bg-white p-6 shadow-sm">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-lg font-bold text-[#1F1B18]">
            Current Menu Items ({foods.length})
          </h2>
        </div>

        {foodsListError && (
          <div className="rounded-xl border border-red-200 bg-red-50 p-3 text-xs font-medium text-red-700">
            {foodsListError}
          </div>
        )}

        {loadingFoods ? (
          <p className="text-sm text-[#5C534A]">Loading menu items...</p>
        ) : foods.length === 0 ? (
          <p className="text-sm text-[#5C534A]">
            No food items added yet. Use the form above to add your first item.
          </p>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {foods.map((item) => (
              <div
                key={item._id}
                className="flex items-center gap-3 rounded-xl border border-[#E6DDD0] bg-[#FAF6F0]/60 p-3 transition-colors hover:border-[#D7C9B8] hover:bg-white"
              >
                <div className="h-16 w-16 shrink-0 overflow-hidden rounded-xl bg-[#F5EFE6]">
                  <FoodImage
                    src={item.image}
                    alt={item.name}
                    className="h-full w-full object-cover"
                  />
                </div>

                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="truncate text-sm font-bold text-[#1F1B18]">
                      {item.name}
                    </h3>
                    <span className="shrink-0 text-xs font-bold text-[#B4532A]">
                      ${Number(item.price).toFixed(2)}
                    </span>
                  </div>
                  <p className="truncate text-xs text-[#5C534A]">
                    {item.category}
                  </p>
                  <span
                    className={`mt-1 inline-block rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                      item.isAvailable !== false
                        ? "bg-[#EAF3EE] text-[#2F6F4E]"
                        : "bg-slate-100 text-slate-600"
                    }`}
                  >
                    {item.isAvailable !== false ? "Available" : "Unavailable"}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Section 3: Customer Orders */}
      <section className="space-y-4 rounded-2xl border border-[#E6DDD0] bg-white p-6 shadow-sm">
        <div className="flex items-center gap-2">
          <Package className="h-5 w-5 text-[#B4532A]" />
          <h2 className="text-lg font-bold text-[#1F1B18]">
            Customer COD Orders ({orders.length})
          </h2>
        </div>

        {ordersError && (
          <div className="rounded-xl border border-red-200 bg-red-50 p-3 text-xs font-medium text-red-700">
            {ordersError}
          </div>
        )}

        {loadingOrders ? (
          <p className="text-sm text-[#5C534A]">Loading customer orders...</p>
        ) : orders.length === 0 ? (
          <p className="text-sm text-[#5C534A]">No orders placed yet.</p>
        ) : (
          <div className="space-y-4">
            {orders.map((order) => (
              <div
                key={order._id}
                className="space-y-3 rounded-xl border border-[#E6DDD0] p-4 transition-colors hover:border-[#D7C9B8]"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="text-sm font-bold text-[#1F1B18]">
                      {order.customerName} — {order.phone}
                    </p>
                    <p className="text-xs text-[#5C534A]">
                      {order.deliveryAddress}
                    </p>
                    {order.createdAt && (
                      <p className="mt-0.5 text-[11px] text-[#5C534A]/80">
                        {new Date(order.createdAt).toLocaleString()}
                      </p>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-2.5">
                    <span className="rounded-full border border-[#CBE2D5] bg-[#EAF3EE] px-2.5 py-0.5 text-xs font-semibold text-[#2F6F4E]">
                      COD
                    </span>
                    <span className="text-sm font-bold text-[#1F1B18]">
                      ${Number(order.totalAmount || 0).toFixed(2)}
                    </span>

                    <select
                      value={order.status || "Pending"}
                      disabled={updatingOrderId === order._id}
                      onChange={(e) =>
                        handleStatusChange(order._id, e.target.value)
                      }
                      aria-label={`Order status for ${order.customerName}`}
                      className="rounded-xl border border-[#E6DDD0] bg-[#FAF6F0] px-3 py-1.5 text-xs font-semibold text-[#1F1B18] focus:border-[#B4532A] focus:bg-white focus:outline-none disabled:opacity-60"
                    >
                      {ORDER_STATUSES.map((statusOption) => (
                        <option key={statusOption} value={statusOption}>
                          {statusOption}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {Array.isArray(order.items) && order.items.length > 0 && (
                  <div className="border-t border-[#EFE7DC] pt-2 text-xs text-[#5C534A]">
                    {order.items
                      .map((item) => `${item.name} × ${item.quantity}`)
                      .join(", ")}
                  </div>
                )}

                {order.notes && (
                  <p className="text-xs text-[#5C534A]">
                    Note: <span className="text-[#1F1B18]">{order.notes}</span>
                  </p>
                )}
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

// Admin Page: guards access to users with role === "admin"
export default function AdminPage() {
  const { user, token, isLoaded } = useAuth();

  if (!isLoaded) {
    return (
      <div className="rounded-2xl border border-[#E6DDD0] bg-white p-10 text-center text-sm text-[#5C534A] shadow-sm">
        Loading admin panel...
      </div>
    );
  }

  if (!user || !token) {
    return (
      <div className="mx-auto max-w-md rounded-2xl border border-[#E6DDD0] bg-white p-8 text-center shadow-sm">
        <Lock className="mx-auto h-10 w-10 text-[#B4532A]" />
        <h1 className="mt-3 text-xl font-bold text-[#1F1B18]">
          Admin Login Required
        </h1>
        <p className="mt-1 text-sm text-[#5C534A]">
          Please sign in with an admin account to manage menu items and orders.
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

  if (user.role !== "admin") {
    return (
      <div className="mx-auto max-w-md rounded-2xl border border-red-200 bg-white p-8 text-center shadow-sm">
        <ShieldAlert className="mx-auto h-10 w-10 text-red-600" />
        <h1 className="mt-3 text-xl font-bold text-[#1F1B18]">
          Admin Access Only
        </h1>
        <p className="mt-1 text-sm text-[#5C534A]">
          You are signed in as{" "}
          <span className="font-semibold text-[#1F1B18]">{user.name}</span>{" "}
          (role: <span className="font-semibold">{user.role}</span>). Only
          admin accounts can access this page.
        </p>
        <Link
          href="/"
          className="mt-5 inline-block rounded-xl bg-[#B4532A] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#96421F]"
        >
          Back to Menu
        </Link>
      </div>
    );
  }

  return <AdminDashboard user={user} token={token} />;
}
