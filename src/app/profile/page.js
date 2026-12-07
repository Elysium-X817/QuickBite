"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  User,
  Mail,
  Phone,
  MapPin,
  ShieldCheck,
  Package,
  Clock,
  DollarSign,
  LogOut,
  Lock,
  ArrowRight,
  LayoutDashboard,
  UtensilsCrossed,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";

const ACTIVE_STATUSES = [
  "Pending",
  "Confirmed",
  "Preparing",
  "Out for Delivery",
];

// Fetch orders from GET /api/orders (admin receives all orders; customer receives their own)
async function getOrders(authToken) {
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

// Fetch all food items from GET /api/foods for the admin store overview
async function getAllFoods() {
  const response = await fetch("/api/foods?includeUnavailable=true");
  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.error || data.message || "Failed to load menu items.");
  }

  return Array.isArray(data.foods) ? data.foods : [];
}

// Reusable stat card used across both Admin and Customer profile views
function StatCard({ label, value, subtitle, icon: Icon, iconBg, iconColor }) {
  return (
    <div className="rounded-2xl border border-[#E6DDD0] bg-white p-5 shadow-sm transition-all duration-200 hover:border-[#D7C9B8]">
      <div className="flex items-center justify-between">
        <span className="text-xs font-semibold uppercase tracking-wide text-[#5C534A]">
          {label}
        </span>
        <span className={`rounded-xl p-2 ${iconBg}`}>
          <Icon className={`h-4 w-4 ${iconColor}`} />
        </span>
      </div>
      <p className="mt-3 text-2xl font-bold text-[#1F1B18]">{value}</p>
      <p className="mt-1 text-xs text-[#5C534A]">{subtitle}</p>
    </div>
  );
}

// Inner profile view mounted once the user session is verified
function ProfileContent({ user, token, logout }) {
  const router = useRouter();
  const isAdmin = user.role === "admin";

  const [orders, setOrders] = useState([]);
  const [foodsCount, setFoodsCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let ignore = false;

    async function loadProfileStats() {
      try {
        if (isAdmin) {
          const [foodsList, ordersList] = await Promise.all([
            getAllFoods(),
            getOrders(token),
          ]);

          if (!ignore) {
            setFoodsCount(foodsList.length);
            setOrders(ordersList);
            setError("");
          }
        } else {
          const ordersList = await getOrders(token);
          if (!ignore) {
            setOrders(ordersList);
            setError("");
          }
        }
      } catch (err) {
        if (!ignore) {
          setError(err.message || "Could not load account stats.");
        }
      } finally {
        if (!ignore) {
          setLoading(false);
        }
      }
    }

    loadProfileStats();

    return () => {
      ignore = true;
    };
  }, [isAdmin, token]);

  function handleLogout() {
    logout();
    router.push("/login");
  }

  // Admin metrics vs Customer metrics
  const totalOrders = orders.length;
  const adminPendingOrders = orders.filter(
    (order) => (order.status || "Pending") === "Pending"
  ).length;
  const customerPendingOrders = orders.filter((order) =>
    ACTIVE_STATUSES.includes(order.status || "Pending")
  ).length;
  const customerTotalSpent = orders
    .filter((order) => order.status !== "Cancelled")
    .reduce((sum, order) => sum + Number(order.totalAmount || 0), 0);

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-[#1F1B18]">
            {isAdmin ? "Admin Profile" : "My Profile"}
          </h1>
          <p className="text-sm text-[#5C534A]">
            {isAdmin
              ? "Manage your admin account and review a quick overview of the store."
              : "View your saved delivery details and Cash on Delivery order summary."}
          </p>
        </div>

        <button
          type="button"
          onClick={handleLogout}
          className="inline-flex items-center gap-1.5 rounded-xl border border-[#E6DDD0] bg-white px-4 py-2 text-xs font-semibold text-[#5C534A] transition-colors hover:bg-[#FAF6F0] hover:text-[#1F1B18]"
        >
          <LogOut className="h-3.5 w-3.5" />
          <span>Logout</span>
        </button>
      </div>

      {/* Account Details Card */}
      <section className="rounded-2xl border border-[#E6DDD0] bg-white p-6 shadow-sm">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#FDF2EC] text-[#B4532A]">
              <User className="h-7 w-7" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-lg font-bold text-[#1F1B18]">
                  {user.name}
                </h2>
                <span
                  className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                    isAdmin
                      ? "bg-[#1F1B18] text-white"
                      : "bg-[#FDF2EC] text-[#B4532A]"
                  }`}
                >
                  <ShieldCheck className="h-3.5 w-3.5" />
                  <span>{isAdmin ? "Admin" : "Customer"}</span>
                </span>
              </div>
              <p className="mt-1 flex items-center gap-1.5 text-sm text-[#5C534A]">
                <Mail className="h-4 w-4 text-[#B4532A]/70" />
                <span>{user.email}</span>
              </p>
            </div>
          </div>

          {!isAdmin && (
            <Link
              href="/orders"
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#B4532A] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#96421F]"
            >
              <span>My Orders</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          )}
        </div>

        {/* Customer Contact & Delivery Details */}
        {!isAdmin && (
          <div className="mt-5 grid gap-3 border-t border-[#EFE7DC] pt-4 text-sm text-[#5C534A] sm:grid-cols-2">
            <div className="flex items-center gap-2 rounded-xl border border-[#E6DDD0] bg-[#FAF6F0] px-3.5 py-2.5">
              <Phone className="h-4 w-4 shrink-0 text-[#B4532A]" />
              <span>
                <span className="font-medium text-[#1F1B18]">Phone:</span>{" "}
                {user.phone || "Not added yet"}
              </span>
            </div>
            <div className="flex items-center gap-2 rounded-xl border border-[#E6DDD0] bg-[#FAF6F0] px-3.5 py-2.5">
              <MapPin className="h-4 w-4 shrink-0 text-[#B4532A]" />
              <span className="truncate">
                <span className="font-medium text-[#1F1B18]">Address:</span>{" "}
                {user.address || "Not added yet"}
              </span>
            </div>
          </div>
        )}
      </section>

      {/* Primary Admin Dashboard Card */}
      {isAdmin && (
        <section className="flex flex-col justify-between gap-4 rounded-2xl border border-[#EFC9B8] bg-[#FDF2EC] p-6 shadow-sm sm:flex-row sm:items-center">
          <div>
            <h2 className="text-lg font-bold text-[#1F1B18]">
              Store Management Console
            </h2>
            <p className="mt-1 text-sm text-[#5C534A]">
              Add new food items to the menu and update customer Cash on
              Delivery order statuses.
            </p>
          </div>
          <Link
            href="/admin"
            className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-[#B4532A] px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#96421F]"
          >
            <LayoutDashboard className="h-4 w-4" />
            <span>Open Admin Dashboard</span>
          </Link>
        </section>
      )}

      {/* Error Alert */}
      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-xs font-medium text-red-700">
          {error}
        </div>
      )}

      {/* Role-Specific Overview Stats */}
      {isAdmin ? (
        <section className="grid gap-4 sm:grid-cols-3">
          <StatCard
            label="Total Menu Items"
            value={loading ? "..." : foodsCount}
            subtitle="Items in store catalog"
            icon={UtensilsCrossed}
            iconBg="bg-[#FDF2EC]"
            iconColor="text-[#B4532A]"
          />
          <StatCard
            label="Total Orders"
            value={loading ? "..." : totalOrders}
            subtitle="All customer orders received"
            icon={Package}
            iconBg="bg-[#EAF3EE]"
            iconColor="text-[#2F6F4E]"
          />
          <StatCard
            label="Pending Orders"
            value={loading ? "..." : adminPendingOrders}
            subtitle="Awaiting confirmation"
            icon={Clock}
            iconBg="bg-amber-50"
            iconColor="text-amber-700"
          />
        </section>
      ) : (
        <section className="grid gap-4 sm:grid-cols-3">
          <StatCard
            label="Total Orders"
            value={loading ? "..." : totalOrders}
            subtitle="Orders placed so far"
            icon={Package}
            iconBg="bg-[#FDF2EC]"
            iconColor="text-[#B4532A]"
          />
          <StatCard
            label="Pending Orders"
            value={loading ? "..." : customerPendingOrders}
            subtitle="In progress (not yet delivered)"
            icon={Clock}
            iconBg="bg-amber-50"
            iconColor="text-amber-700"
          />
          <StatCard
            label="Total Spent"
            value={loading ? "..." : `$${customerTotalSpent.toFixed(2)}`}
            subtitle="Cash on Delivery (excl. cancelled)"
            icon={DollarSign}
            iconBg="bg-[#EAF3EE]"
            iconColor="text-[#2F6F4E]"
          />
        </section>
      )}
    </div>
  );
}

// Profile Page: prompts login if signed out, otherwise renders ProfileContent
export default function ProfilePage() {
  const { user, token, isLoaded, logout } = useAuth();

  if (!isLoaded) {
    return (
      <div className="rounded-2xl border border-[#E6DDD0] bg-white p-10 text-center text-sm text-[#5C534A] shadow-sm">
        Loading your profile...
      </div>
    );
  }

  if (!user || !token) {
    return (
      <div className="mx-auto max-w-md rounded-2xl border border-[#E6DDD0] bg-white p-8 text-center shadow-sm">
        <Lock className="mx-auto h-10 w-10 text-[#B4532A]" />
        <h1 className="mt-3 text-xl font-bold text-[#1F1B18]">My Profile</h1>
        <p className="mt-1 text-sm text-[#5C534A]">
          Please sign in to view your account details and order summary.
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

  return <ProfileContent user={user} token={token} logout={logout} />;
}
