"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  UtensilsCrossed,
  ShoppingCart,
  User,
  LogOut,
  LogIn,
  Menu,
  X,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { useCart } from "@/context/CartContext";

const NAV_LINKS = [
  { href: "/", label: "Menu" },
  { href: "/orders", label: "My Orders" },
  { href: "/admin", label: "Admin" },
];

// Top navigation bar styled in the Warm Terracotta & Cream Bistro theme
export default function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const { user, isLoaded, logout } = useAuth();
  const { totalItems } = useCart();
  const [mobileOpen, setMobileOpen] = useState(false);

  // Clear saved user session and redirect to the login page
  function handleLogout() {
    logout();
    setMobileOpen(false);
    router.push("/login");
  }

  return (
    <header className="sticky top-0 z-30 border-b border-[#E6DDD0] bg-white/95 backdrop-blur">
      <nav className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
        {/* Brand Logo */}
        <Link
          href="/"
          onClick={() => setMobileOpen(false)}
          className="flex items-center gap-2 text-lg font-bold tracking-tight text-[#B4532A] transition-colors hover:text-[#96421F]"
        >
          <UtensilsCrossed className="h-5 w-5" />
          <span>QuickBite COD</span>
        </Link>

        {/* Desktop Links */}
        <div className="hidden items-center gap-6 md:flex">
          <div className="flex items-center gap-5 text-sm font-medium">
            {NAV_LINKS.map((link) => {
              const isActive = pathname === link.href;
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`transition-colors ${
                    isActive
                      ? "font-semibold text-[#B4532A]"
                      : "text-[#5C534A] hover:text-[#B4532A]"
                  }`}
                >
                  {link.label}
                </Link>
              );
            })}
          </div>

          {/* Cart Button with Live Badge */}
          <Link
            href="/cart"
            className={`flex items-center gap-2 rounded-xl px-3.5 py-1.5 text-sm font-semibold transition-colors ${
              pathname === "/cart"
                ? "bg-[#B4532A] text-white"
                : "border border-[#E6DDD0] bg-[#FAF6F0] text-[#B4532A] hover:bg-[#F3EAE0]"
            }`}
          >
            <ShoppingCart className="h-4 w-4" />
            <span>Cart</span>
            <span
              className={`rounded-full px-2 py-0.5 text-xs font-bold ${
                pathname === "/cart"
                  ? "bg-white text-[#B4532A]"
                  : "bg-[#B4532A] text-white"
              }`}
            >
              {totalItems}
            </span>
          </Link>

          {/* Login / User Profile Link + Logout */}
          {isLoaded && user ? (
            <div className="flex items-center gap-3 border-l border-[#E6DDD0] pl-4">
              <Link
                href="/profile"
                className={`flex items-center gap-1.5 rounded-xl px-2.5 py-1.5 text-xs font-medium transition-colors ${
                  pathname === "/profile"
                    ? "bg-[#FDF2EC] font-semibold text-[#B4532A]"
                    : "text-[#1F1B18] hover:bg-[#FAF6F0] hover:text-[#B4532A]"
                }`}
              >
                <User className="h-4 w-4 text-[#5C534A]" />
                <span>{user.name}</span>
                {user.role === "admin" && (
                  <span className="rounded-md bg-[#1F1B18] px-1.5 py-0.5 text-[10px] font-semibold uppercase text-white">
                    Admin
                  </span>
                )}
              </Link>
              <button
                type="button"
                onClick={handleLogout}
                className="flex items-center gap-1 rounded-xl border border-[#E6DDD0] bg-white px-3 py-1.5 text-xs font-semibold text-[#5C534A] transition-colors hover:bg-[#FAF6F0] hover:text-[#1F1B18]"
              >
                <LogOut className="h-3.5 w-3.5" />
                <span>Logout</span>
              </button>
            </div>
          ) : (
            <Link
              href="/login"
              className="flex items-center gap-1.5 rounded-xl bg-[#B4532A] px-4 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-[#96421F]"
            >
              <LogIn className="h-3.5 w-3.5" />
              <span>Login</span>
            </Link>
          )}
        </div>

        {/* Mobile Cart + Menu Toggle */}
        <div className="flex items-center gap-2 md:hidden">
          <Link
            href="/cart"
            onClick={() => setMobileOpen(false)}
            className="flex items-center gap-1.5 rounded-xl border border-[#E6DDD0] bg-[#FAF6F0] px-2.5 py-1.5 text-xs font-semibold text-[#B4532A]"
          >
            <ShoppingCart className="h-4 w-4" />
            <span className="rounded-full bg-[#B4532A] px-1.5 py-0.5 text-[11px] font-bold text-white">
              {totalItems}
            </span>
          </Link>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label="Toggle navigation menu"
            className="rounded-xl border border-[#E6DDD0] p-1.5 text-[#1F1B18] transition-colors hover:bg-[#FAF6F0]"
          >
            {mobileOpen ? (
              <X className="h-5 w-5" />
            ) : (
              <Menu className="h-5 w-5" />
            )}
          </button>
        </div>
      </nav>

      {/* Mobile Dropdown Menu */}
      {mobileOpen && (
        <div className="border-t border-[#E6DDD0] bg-white px-4 py-3 md:hidden">
          <div className="flex flex-col gap-2 text-sm font-medium">
            {NAV_LINKS.map((link) => {
              const isActive = pathname === link.href;
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setMobileOpen(false)}
                  className={`rounded-xl px-3 py-2 transition-colors ${
                    isActive
                      ? "bg-[#FDF2EC] font-semibold text-[#B4532A]"
                      : "text-[#5C534A] hover:bg-[#FAF6F0] hover:text-[#1F1B18]"
                  }`}
                >
                  {link.label}
                </Link>
              );
            })}

            <div className="mt-1 border-t border-[#EFE7DC] pt-2">
              {isLoaded && user ? (
                <div className="flex items-center justify-between px-1 py-1">
                  <Link
                    href="/profile"
                    onClick={() => setMobileOpen(false)}
                    className={`flex items-center gap-1.5 rounded-xl px-2.5 py-1.5 text-xs font-medium ${
                      pathname === "/profile"
                        ? "bg-[#FDF2EC] font-semibold text-[#B4532A]"
                        : "text-[#1F1B18] hover:text-[#B4532A]"
                    }`}
                  >
                    <User className="h-4 w-4 text-[#5C534A]" />
                    <span>{user.name}</span>
                    {user.role === "admin" && (
                      <span className="rounded-md bg-[#1F1B18] px-1.5 py-0.5 text-[10px] font-semibold uppercase text-white">
                        Admin
                      </span>
                    )}
                  </Link>
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="flex items-center gap-1 rounded-xl border border-[#E6DDD0] px-3 py-1.5 text-xs font-semibold text-[#5C534A] hover:bg-[#FAF6F0]"
                  >
                    <LogOut className="h-3.5 w-3.5" />
                    <span>Logout</span>
                  </button>
                </div>
              ) : (
                <Link
                  href="/login"
                  onClick={() => setMobileOpen(false)}
                  className="flex items-center justify-center gap-1.5 rounded-xl bg-[#B4532A] px-3 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#96421F]"
                >
                  <LogIn className="h-3.5 w-3.5" />
                  <span>Login / Create Account</span>
                </Link>
              )}
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
