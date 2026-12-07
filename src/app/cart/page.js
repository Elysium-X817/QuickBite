"use client";

import Link from "next/link";
import {
  Trash2,
  Plus,
  Minus,
  ArrowRight,
  ShoppingBag,
} from "lucide-react";
import FoodImage from "@/components/FoodImage";
import { useCart } from "@/context/CartContext";

// Cart page: shows added items, quantity controls, total bill, and checkout link
export default function CartPage() {
  const {
    cartItems,
    isLoaded,
    updateQuantity,
    removeFromCart,
    clearCart,
    totalItems,
    totalPrice,
  } = useCart();

  if (!isLoaded) {
    return (
      <div className="rounded-2xl border border-[#E6DDD0] bg-white p-8 text-center text-sm text-[#5C534A] shadow-sm">
        Loading your cart...
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-[#1F1B18]">Your Cart</h1>
          <p className="text-sm text-[#5C534A]">
            {totalItems} {totalItems === 1 ? "item" : "items"} ready for Cash on
            Delivery
          </p>
        </div>

        {cartItems.length > 0 && (
          <button
            type="button"
            onClick={clearCart}
            className="rounded-xl border border-[#E6DDD0] bg-white px-3.5 py-1.5 text-xs font-semibold text-[#5C534A] transition-colors hover:bg-[#FAF6F0] hover:text-[#1F1B18]"
          >
            Clear Cart
          </button>
        )}
      </div>

      {cartItems.length === 0 ? (
        <div className="rounded-2xl border border-[#E6DDD0] bg-white p-12 text-center shadow-sm">
          <ShoppingBag className="mx-auto h-10 w-10 text-[#B4532A]/60" />
          <h2 className="mt-3 text-lg font-semibold text-[#1F1B18]">
            Your cart is empty
          </h2>
          <p className="mt-1 text-sm text-[#5C534A]">
            Browse the menu and add some meals before checking out.
          </p>
          <Link
            href="/"
            className="mt-5 inline-block rounded-xl bg-[#B4532A] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#96421F]"
          >
            Browse Menu
          </Link>
        </div>
      ) : (
        <div className="grid gap-6 lg:grid-cols-3">
          {/* Cart Items List */}
          <div className="space-y-3 lg:col-span-2">
            {cartItems.map((item) => (
              <div
                key={item._id}
                className="flex flex-col justify-between gap-4 rounded-2xl border border-[#E6DDD0] bg-white p-4 shadow-sm transition-all duration-200 hover:border-[#D7C9B8] sm:flex-row sm:items-center"
              >
                <div className="flex items-center gap-4">
                  <div className="h-16 w-16 shrink-0 overflow-hidden rounded-xl bg-[#F5EFE6]">
                    <FoodImage
                      src={item.image}
                      alt={item.name}
                      className="h-full w-full object-cover"
                    />
                  </div>

                  <div>
                    <h2 className="font-semibold text-[#1F1B18]">
                      {item.name}
                    </h2>
                    <p className="text-xs text-[#5C534A]">
                      ${Number(item.price).toFixed(2)} each
                    </p>
                  </div>
                </div>

                <div className="flex items-center justify-between gap-4 sm:justify-end">
                  {/* Quantity Controls */}
                  <div className="flex items-center rounded-xl border border-[#E6DDD0] bg-[#FAF6F0]">
                    <button
                      type="button"
                      onClick={() => updateQuantity(item._id, item.quantity - 1)}
                      aria-label={`Decrease ${item.name} quantity`}
                      className="p-2 text-[#5C534A] transition-colors hover:text-[#B4532A]"
                    >
                      <Minus className="h-3.5 w-3.5" />
                    </button>
                    <span className="min-w-8 text-center text-sm font-semibold text-[#1F1B18]">
                      {item.quantity}
                    </span>
                    <button
                      type="button"
                      onClick={() => updateQuantity(item._id, item.quantity + 1)}
                      aria-label={`Increase ${item.name} quantity`}
                      className="p-2 text-[#5C534A] transition-colors hover:text-[#B4532A]"
                    >
                      <Plus className="h-3.5 w-3.5" />
                    </button>
                  </div>

                  <p className="w-20 text-right text-sm font-bold text-[#1F1B18]">
                    ${(Number(item.price) * item.quantity).toFixed(2)}
                  </p>

                  <button
                    type="button"
                    onClick={() => removeFromCart(item._id)}
                    aria-label={`Remove ${item.name}`}
                    className="rounded-xl p-2 text-red-600 transition-colors hover:bg-red-50"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* Order Summary Card */}
          <aside className="h-fit space-y-4 rounded-2xl border border-[#E6DDD0] bg-white p-6 shadow-sm">
            <h2 className="text-lg font-bold text-[#1F1B18]">Order Summary</h2>

            <div className="space-y-2 border-y border-[#EFE7DC] py-3 text-sm">
              <div className="flex justify-between text-[#5C534A]">
                <span>Subtotal ({totalItems} items)</span>
                <span className="font-medium text-[#1F1B18]">
                  ${totalPrice.toFixed(2)}
                </span>
              </div>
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
            </div>

            <div className="flex justify-between text-base font-bold text-[#1F1B18]">
              <span>Total Bill</span>
              <span>${totalPrice.toFixed(2)}</span>
            </div>

            <Link
              href="/checkout"
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#B4532A] py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#96421F]"
            >
              <span>Proceed to Checkout</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </aside>
        </div>
      )}
    </div>
  );
}
