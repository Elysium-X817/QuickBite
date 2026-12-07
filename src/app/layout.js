import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { AuthProvider } from "@/context/AuthContext";
import { CartProvider } from "@/context/CartContext";
import Navbar from "@/components/Navbar";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata = {
  title: "QuickBite — Cash on Delivery Food Ordering",
  description:
    "Browse fresh food items and place Cash on Delivery orders with QuickBite.",
};

// Root layout that wraps all pages with AuthProvider, CartProvider, and Navbar
export default function RootLayout({ children }) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col bg-[#FAF6F0] text-[#1F1B18]">
        <AuthProvider>
          <CartProvider>
            <Navbar />
            <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8">
              {children}
            </main>
            <footer className="border-t border-[#E6DDD0] bg-white py-4 text-center text-xs text-[#5C534A]">
              QuickBite COD • Fresh Food Delivered, Cash on Delivery
            </footer>
          </CartProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
