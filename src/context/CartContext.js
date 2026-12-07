"use client";

import { createContext, useContext, useEffect, useState } from "react";

const CartContext = createContext(null);
const CART_STORAGE_KEY = "quickbite_cart";

// Provides shopping cart state backed by localStorage
export function CartProvider({ children }) {
  const [cartItems, setCartItems] = useState([]);
  const [isLoaded, setIsLoaded] = useState(false);

  // Load saved cart items from localStorage after mount
  useEffect(() => {
    const loadSavedCart = async () => {
      try {
        const saved = localStorage.getItem(CART_STORAGE_KEY);
        if (saved) {
          const parsed = JSON.parse(saved);
          if (Array.isArray(parsed)) {
            setCartItems(parsed);
          }
        }
      } catch (error) {
        console.error("Failed to load cart:", error);
      } finally {
        setIsLoaded(true);
      }
    };

    loadSavedCart();
  }, []);

  // Save cart items to localStorage whenever they change (after initial load)
  useEffect(() => {
    if (!isLoaded) return;

    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cartItems));
    } catch (error) {
      console.error("Failed to save cart:", error);
    }
  }, [cartItems, isLoaded]);

  // Add a food item to the cart or increase its quantity if already added
  function addToCart(food) {
    setCartItems((prevItems) => {
      const existingIndex = prevItems.findIndex(
        (item) => item._id === food._id
      );

      if (existingIndex !== -1) {
        return prevItems.map((item, index) =>
          index === existingIndex
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      }

      return [
        ...prevItems,
        {
          _id: food._id,
          name: food.name,
          price: food.price,
          image: food.image,
          category: food.category,
          quantity: 1,
        },
      ];
    });
  }

  // Update an item's quantity; removes the item if quantity drops to 0 or less
  function updateQuantity(foodId, newQuantity) {
    if (newQuantity <= 0) {
      removeFromCart(foodId);
      return;
    }

    setCartItems((prevItems) =>
      prevItems.map((item) =>
        item._id === foodId ? { ...item, quantity: newQuantity } : item
      )
    );
  }

  // Remove a single item from the cart
  function removeFromCart(foodId) {
    setCartItems((prevItems) =>
      prevItems.filter((item) => item._id !== foodId)
    );
  }

  // Empty the entire cart
  function clearCart() {
    setCartItems([]);
  }

  const totalItems = cartItems.reduce((sum, item) => sum + item.quantity, 0);
  const totalPrice = cartItems.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );

  return (
    <CartContext.Provider
      value={{
        cartItems,
        isLoaded,
        addToCart,
        updateQuantity,
        removeFromCart,
        clearCart,
        totalItems,
        totalPrice,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

// Custom hook to access cart state in any client component
export function useCart() {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error("useCart must be used inside a CartProvider");
  }
  return context;
}
