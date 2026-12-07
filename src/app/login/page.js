"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Mail, Lock, User, Phone, MapPin } from "lucide-react";
import { useAuth } from "@/context/AuthContext";

// Login & Register page: switches between signing in and creating a customer account
export default function LoginPage() {
  const router = useRouter();
  const { login } = useAuth();

  const [mode, setMode] = useState("login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // Switch cleanly between Login and Register tabs
  function handleModeChange(nextMode) {
    setMode(nextMode);
    setError("");
  }

  // Submit credentials to /api/auth/login or /api/auth/register
  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const endpoint =
        mode === "login" ? "/api/auth/login" : "/api/auth/register";

      const payload =
        mode === "login"
          ? { email, password }
          : { name, email, password, phone, address };

      const response = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || data.message || "Authentication failed.");
      }

      // Store user & JWT token in AuthContext and redirect to menu
      login(data.user, data.token);
      router.push("/");
    } catch (err) {
      setError(err.message || "Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mx-auto max-w-md rounded-2xl border border-[#E6DDD0] bg-white p-6 shadow-sm">
      {/* Mode Toggle Tabs */}
      <div className="mb-6 grid grid-cols-2 rounded-xl border border-[#E6DDD0] bg-[#FAF6F0] p-1 text-sm font-semibold">
        <button
          type="button"
          onClick={() => handleModeChange("login")}
          className={`rounded-lg py-2 transition-colors ${
            mode === "login"
              ? "bg-[#B4532A] text-white shadow-sm"
              : "text-[#5C534A] hover:text-[#1F1B18]"
          }`}
        >
          Login
        </button>

        <button
          type="button"
          onClick={() => handleModeChange("register")}
          className={`rounded-lg py-2 transition-colors ${
            mode === "register"
              ? "bg-[#B4532A] text-white shadow-sm"
              : "text-[#5C534A] hover:text-[#1F1B18]"
          }`}
        >
          Create Account
        </button>
      </div>

      <h1 className="text-xl font-bold text-[#1F1B18]">
        {mode === "login" ? "Welcome Back" : "Create Your Account"}
      </h1>
      <p className="mt-1 text-xs text-[#5C534A]">
        {mode === "login"
          ? "Sign in to place Cash on Delivery orders and track their status."
          : "Register a customer account to save your delivery details."}
      </p>

      {error && (
        <div className="mt-4 rounded-xl border border-red-200 bg-red-50 p-3 text-xs font-medium text-red-700">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="mt-5 space-y-4">
        {mode === "register" && (
          <div>
            <label className="mb-1 block text-xs font-semibold text-[#5C534A]">
              Full Name
            </label>
            <div className="relative">
              <User className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#5C534A]/70" />
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Jane Doe"
                className="w-full rounded-xl border border-[#E6DDD0] bg-[#FAF6F0] py-2 pl-9 pr-3 text-sm text-[#1F1B18] placeholder:text-[#5C534A]/60 focus:border-[#B4532A] focus:bg-white focus:outline-none"
              />
            </div>
          </div>
        )}

        <div>
          <label className="mb-1 block text-xs font-semibold text-[#5C534A]">
            Email Address
          </label>
          <div className="relative">
            <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#5C534A]/70" />
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="w-full rounded-xl border border-[#E6DDD0] bg-[#FAF6F0] py-2 pl-9 pr-3 text-sm text-[#1F1B18] placeholder:text-[#5C534A]/60 focus:border-[#B4532A] focus:bg-white focus:outline-none"
            />
          </div>
        </div>

        <div>
          <label className="mb-1 block text-xs font-semibold text-[#5C534A]">
            Password
          </label>
          <div className="relative">
            <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#5C534A]/70" />
            <input
              type="password"
              required
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="At least 6 characters"
              className="w-full rounded-xl border border-[#E6DDD0] bg-[#FAF6F0] py-2 pl-9 pr-3 text-sm text-[#1F1B18] placeholder:text-[#5C534A]/60 focus:border-[#B4532A] focus:bg-white focus:outline-none"
            />
          </div>
        </div>

        {mode === "register" && (
          <>
            <div>
              <label className="mb-1 block text-xs font-semibold text-[#5C534A]">
                Phone Number (Optional)
              </label>
              <div className="relative">
                <Phone className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#5C534A]/70" />
                <input
                  type="text"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="0300-0000000"
                  className="w-full rounded-xl border border-[#E6DDD0] bg-[#FAF6F0] py-2 pl-9 pr-3 text-sm text-[#1F1B18] placeholder:text-[#5C534A]/60 focus:border-[#B4532A] focus:bg-white focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-[#5C534A]">
                Delivery Address (Optional)
              </label>
              <div className="relative">
                <MapPin className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-[#5C534A]/70" />
                <textarea
                  rows={2}
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="House/flat number, street, area"
                  className="w-full rounded-xl border border-[#E6DDD0] bg-[#FAF6F0] py-2 pl-9 pr-3 text-sm text-[#1F1B18] placeholder:text-[#5C534A]/60 focus:border-[#B4532A] focus:bg-white focus:outline-none"
                />
              </div>
            </div>
          </>
        )}

        <button
          type="submit"
          disabled={loading}
          className="w-full rounded-xl bg-[#B4532A] py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#96421F] disabled:bg-[#D7C9B8]"
        >
          {loading
            ? "Please wait..."
            : mode === "login"
            ? "Sign In"
            : "Create Account"}
        </button>
      </form>
    </div>
  );
}
