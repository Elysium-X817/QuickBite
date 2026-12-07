"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  CheckCircle,
  Lock,
  MapPin,
  Phone,
  ShoppingBag,
  User,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { useCart } from "@/context/CartContext";

// Inner form component mounted once auth and cart are ready so fields prefill cleanly
function CheckoutForm({ user, token, cartItems, totalPrice, clearCart }) {
  const router = useRouter();

  const [customerName, setCustomerName] = useState(user.name || "");
  const [phone, setPhone] = useState(user.phone || "");
  const [deliveryAddress, setDeliveryAddress] = useState(user.address || "");
  const [notes, setNotes] = useState("");

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  // Submit Cash on Delivery order to POST /api/orders
  async function handlePlaceOrder(e) {
    e.preventDefault();
    setError("");
    setSubmitting(true);

    try {
      const orderItems = cartItems.map((item) => ({
        foodItem: item._id,
        quantity: item.quantity,
      }));

      const response = await fetch("/api/orders", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          items: orderItems,
          customerName,
          phone,
          deliveryAddress,
          notes,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || data.message || "Could not place order.");
      }

      clearCart();
      router.push("/orders");
    } catch (err) {
      setError(err.message || "Something went wrong while placing your order.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="grid gap-6 lg:grid-cols-3">
      {/* Delivery Details Form */}
      <form
        onSubmit={handlePlaceOrder}
        className="space-y-4 rounded-2xl border border-[#E6DDD0] bg-white p-6 shadow-sm lg:col-span-2"
      >
        <div>
          <h1 className="text-2xl font-bold text-[#1F1B18]">
            Cash on Delivery Checkout
          </h1>
          <p className="mt-1 text-sm text-[#5C534A]">
            Confirm your contact and delivery address. You will pay cash when
            your food arrives.
          </p>
        </div>

        {error && (
          <div className="rounded-xl border border-red-200 bg-red-50 p-3 text-xs font-medium text-red-700">
            {error}
          </div>
        )}

        <div>
          <label className="mb-1 block text-xs font-semibold text-[#5C534A]">
            Full Name *
          </label>
          <div className="relative">
            <User className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#5C534A]/70" />
            <input
              type="text"
              required
              value={customerName}
              onChange={(e) => setCustomerName(e.target.value)}
              placeholder="Your full name"
              className="w-full rounded-xl border border-[#E6DDD0] bg-[#FAF6F0] py-2 pl-9 pr-3 text-sm text-[#1F1B18] placeholder:text-[#5C534A]/60 focus:border-[#B4532A] focus:bg-white focus:outline-none"
            />
          </div>
        </div>

        <div>
          <label className="mb-1 block text-xs font-semibold text-[#5C534A]">
            Phone Number *
          </label>
          <div className="relative">
            <Phone className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#5C534A]/70" />
            <input
              type="text"
              required
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="0300-0000000"
              className="w-full rounded-xl border border-[#E6DDD0] bg-[#FAF6F0] py-2 pl-9 pr-3 text-sm text-[#1F1B18] placeholder:text-[#5C534A]/60 focus:border-[#B4532A] focus:bg-white focus:outline-none"
            />
          </div>
        </div>

        <div>
          <label className="mb-1 block text-xs font-semibold text-[#5C534A]">
            Delivery Address *
          </label>
          <div className="relative">
            <MapPin className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-[#5C534A]/70" />
            <textarea
              rows={3}
              required
              value={deliveryAddress}
              onChange={(e) => setDeliveryAddress(e.target.value)}
              placeholder="House/apartment number, street, landmark, area"
              className="w-full rounded-xl border border-[#E6DDD0] bg-[#FAF6F0] py-2 pl-9 pr-3 text-sm text-[#1F1B18] placeholder:text-[#5C534A]/60 focus:border-[#B4532A] focus:bg-white focus:outline-none"
            />
          </div>
        </div>

        <div>
          <label className="mb-1 block text-xs font-semibold text-[#5C534A]">
            Delivery Notes (Optional)
          </label>
          <input
            type="text"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="e.g. Ring doorbell, extra sauce packets"
            className="w-full rounded-xl border border-[#E6DDD0] bg-[#FAF6F0] px-3 py-2 text-sm text-[#1F1B18] placeholder:text-[#5C534A]/60 focus:border-[#B4532A] focus:bg-white focus:outline-none"
          />
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#B4532A] py-3 text-sm font-semibold text-white transition-colors hover:bg-[#96421F] disabled:bg-[#D7C9B8]"
        >
          <CheckCircle className="h-4 w-4" />
          <span>
            {submitting
              ? "Placing Order..."
              : `Confirm COD Order ($${totalPrice.toFixed(2)})`}
          </span>
        </button>
      </form>

      {/* Order Summary Card */}
      <aside className="h-fit space-y-4 rounded-2xl border border-[#E6DDD0] bg-white p-6 shadow-sm">
        <h2 className="text-lg font-bold text-[#1F1B18]">Order Summary</h2>

        <div className="divide-y divide-[#EFE7DC] text-sm">
          {cartItems.map((item) => (
            <div key={item._id} className="flex justify-between gap-2 py-2.5">
              <span className="text-[#5C534A]">
                {item.name} × {item.quantity}
              </span>
              <span className="shrink-0 font-semibold text-[#1F1B18]">
                ${(Number(item.price) * item.quantity).toFixed(2)}
              </span>
            </div>
          ))}
        </div>

        <div className="space-y-2 border-t border-[#E6DDD0] pt-3 text-sm">
          <div className="flex justify-between text-[#5C534A]">
            <span>Delivery Fee</span>
            <span className="rounded-full bg-[#EAF3EE] px-2 py-0.5 text-xs font-semibold text-[#2F6F4E]">
              Free
            </span>
          </div>
          <div className="flex justify-between text-[#5C534A]">
            <span>Payment Method</span>
            <span className="font-semibold text-[#2F6F4E]">
              Cash on Delivery
            </span>
          </div>
          <div className="flex justify-between pt-1 text-base font-bold text-[#1F1B18]">
            <span>Total to Pay</span>
            <span>${totalPrice.toFixed(2)}</span>
          </div>
        </div>
      </aside>
    </div>
  );
}

// Checkout Page: verifies login and non-empty cart before rendering the COD form
export default function CheckoutPage() {
  const { user, token, isLoaded: authLoaded } = useAuth();
  const { cartItems, totalPrice, clearCart, isLoaded: cartLoaded } = useCart();

  if (!authLoaded || !cartLoaded) {
    return (
      <div className="rounded-2xl border border-[#E6DDD0] bg-white p-10 text-center text-sm text-[#5C534A] shadow-sm">
        Loading checkout...
      </div>
    );
  }

  if (!user || !token) {
    return (
      <div className="mx-auto max-w-md rounded-2xl border border-[#E6DDD0] bg-white p-8 text-center shadow-sm">
        <Lock className="mx-auto h-10 w-10 text-[#B4532A]" />
        <h1 className="mt-3 text-xl font-bold text-[#1F1B18]">
          Login Required for Checkout
        </h1>
        <p className="mt-1 text-sm text-[#5C534A]">
          Please sign in or create an account to place your Cash on Delivery
          order. Your cart items are saved.
        </p>
        <Link
          href="/login"
          className="mt-5 inline-block rounded-xl bg-[#B4532A] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#96421F]"
        >
          Login / Create Account
        </Link>
      </div>
    );
  }

  if (cartItems.length === 0) {
    return (
      <div className="mx-auto max-w-md rounded-2xl border border-[#E6DDD0] bg-white p-8 text-center shadow-sm">
        <ShoppingBag className="mx-auto h-10 w-10 text-[#B4532A]/60" />
        <h1 className="mt-3 text-xl font-bold text-[#1F1B18]">
          Your Cart Is Empty
        </h1>
        <p className="mt-1 text-sm text-[#5C534A]">
          Add food items from the menu before checking out.
        </p>
        <Link
          href="/"
          className="mt-5 inline-block rounded-xl bg-[#B4532A] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#96421F]"
        >
          Browse Menu
        </Link>
      </div>
    );
  }

  return (
    <CheckoutForm
      key={user.id || user.email}
      user={user}
      token={token}
      cartItems={cartItems}
      totalPrice={totalPrice}
      clearCart={clearCart}
    />
  );
}
