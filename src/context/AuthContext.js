"use client";

import { createContext, useContext, useEffect, useState } from "react";

const AuthContext = createContext(null);

// Provides logged-in user state and login/logout helpers across the app
export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [isLoaded, setIsLoaded] = useState(false);

  // Load saved user session from localStorage after the component mounts
  useEffect(() => {
    const loadSavedAuth = async () => {
      try {
        const savedUser = localStorage.getItem("quickbite_user");
        const savedToken = localStorage.getItem("quickbite_token");

        if (savedUser && savedToken) {
          setUser(JSON.parse(savedUser));
          setToken(savedToken);
        }
      } catch (error) {
        console.error("Failed to read saved auth:", error);
      } finally {
        setIsLoaded(true);
      }
    };

    loadSavedAuth();
  }, []);

  // Save user and JWT token on login or registration
  function login(userData, jwtToken) {
    setUser(userData);
    setToken(jwtToken);

    try {
      localStorage.setItem("quickbite_user", JSON.stringify(userData));
      localStorage.setItem("quickbite_token", jwtToken);
    } catch (error) {
      console.error("Failed to save auth:", error);
    }
  }

  // Clear saved user session on logout
  function logout() {
    setUser(null);
    setToken(null);

    try {
      localStorage.removeItem("quickbite_user");
      localStorage.removeItem("quickbite_token");
    } catch (error) {
      console.error("Failed to clear auth:", error);
    }
  }

  return (
    <AuthContext.Provider value={{ user, token, isLoaded, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

// Custom hook to access auth state in any client component
export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used inside an AuthProvider");
  }
  return context;
}
