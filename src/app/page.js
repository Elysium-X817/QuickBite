"use client";

import { useEffect, useRef, useState } from "react";
import {
  Search,
  Plus,
  Check,
  X,
  RefreshCw,
  UtensilsCrossed,
} from "lucide-react";
import FoodImage from "@/components/FoodImage";
import { useCart } from "@/context/CartContext";

// Fetch available food items from GET /api/foods
async function getMenuFoods() {
  const response = await fetch("/api/foods");
  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.error || "Failed to load menu items.");
  }

  return Array.isArray(data.foods) ? data.foods : [];
}

// Home / Menu page: fetches available foods, filters by search/category, and adds to cart
export default function HomePage() {
  const { cartItems, addToCart } = useCart();

  const [foods, setFoods] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [addedId, setAddedId] = useState(null);
  const addedTimerRef = useRef(null);

  // Load food items when the page mounts
  useEffect(() => {
    let ignore = false;

    async function loadInitialFoods() {
      try {
        const list = await getMenuFoods();
        if (!ignore) {
          setFoods(list);
          setError("");
        }
      } catch (err) {
        if (!ignore) {
          setError(err.message || "Something went wrong while loading the menu.");
        }
      } finally {
        if (!ignore) {
          setLoading(false);
        }
      }
    }

    loadInitialFoods();

    return () => {
      ignore = true;
      if (addedTimerRef.current) {
        clearTimeout(addedTimerRef.current);
      }
    };
  }, []);

  // Retry fetching menu items if the initial request failed
  async function handleRetry() {
    setLoading(true);
    setError("");

    try {
      const list = await getMenuFoods();
      setFoods(list);
    } catch (err) {
      setError(err.message || "Something went wrong while loading the menu.");
    } finally {
      setLoading(false);
    }
  }

  // Extract unique category names from fetched food items
  const categories = [
    "All",
    ...new Set(foods.map((item) => item.category).filter(Boolean)),
  ];

  // Filter items by selected category and live search text
  const filteredFoods = foods.filter((item) => {
    const matchesCategory =
      selectedCategory === "All" || item.category === selectedCategory;

    const query = searchQuery.trim().toLowerCase();
    const matchesSearch =
      !query ||
      item.name?.toLowerCase().includes(query) ||
      item.description?.toLowerCase().includes(query) ||
      item.category?.toLowerCase().includes(query);

    return matchesCategory && matchesSearch;
  });

  // Return how many of a given food item are currently in the cart
  function getCartQuantity(foodId) {
    const found = cartItems.find((item) => item._id === foodId);
    return found ? found.quantity : 0;
  }

  // Add item to cart and briefly display an "Added!" confirmation
  function handleAddToCart(item) {
    addToCart(item);
    setAddedId(item._id);

    if (addedTimerRef.current) {
      clearTimeout(addedTimerRef.current);
    }

    addedTimerRef.current = setTimeout(() => {
      setAddedId(null);
    }, 900);
  }

  return (
    <div className="space-y-6">
      {/* Hero + Search & Category Filter Card */}
      <section className="rounded-2xl border border-[#E6DDD0] bg-white p-6 shadow-sm">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-[#1F1B18]">
              Fresh Menu — Cash on Delivery
            </h1>
            <p className="mt-1 text-sm text-[#5C534A]">
              Order your favorite bistro meals online and pay cash right at your
              doorstep.
            </p>
          </div>
          <span className="inline-flex w-fit items-center gap-1.5 rounded-full border border-[#CBE2D5] bg-[#EAF3EE] px-3 py-1 text-xs font-semibold text-[#2F6F4E]">
            <UtensilsCrossed className="h-3.5 w-3.5" />
            <span>Pay on Delivery</span>
          </span>
        </div>

        {/* Search Input & Category Pills */}
        <div className="mt-5 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative flex-1 sm:max-w-md">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#5C534A]/70" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search burgers, pizza, drinks..."
              aria-label="Search food items"
              className="w-full rounded-xl border border-[#E6DDD0] bg-[#FAF6F0] py-2 pl-9 pr-9 text-sm text-[#1F1B18] placeholder:text-[#5C534A]/60 focus:border-[#B4532A] focus:bg-white focus:outline-none"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                aria-label="Clear search"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-0.5 text-[#5C534A] hover:text-[#1F1B18]"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>

          <div className="flex flex-wrap gap-2">
            {categories.map((category) => {
              const isSelected = selectedCategory === category;
              return (
                <button
                  key={category}
                  type="button"
                  onClick={() => setSelectedCategory(category)}
                  className={`rounded-xl px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                    isSelected
                      ? "bg-[#B4532A] text-white"
                      : "border border-[#E6DDD0] bg-[#FAF6F0] text-[#5C534A] hover:bg-[#F3EAE0] hover:text-[#1F1B18]"
                  }`}
                >
                  {category}
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Loading State */}
      {loading && (
        <div className="rounded-2xl border border-[#E6DDD0] bg-white p-10 text-center text-sm text-[#5C534A] shadow-sm">
          Loading menu items...
        </div>
      )}

      {/* Error State */}
      {!loading && error && (
        <div className="flex flex-col items-center justify-between gap-3 rounded-2xl border border-red-200 bg-red-50 p-5 text-sm text-red-700 sm:flex-row">
          <span>{error}</span>
          <button
            type="button"
            onClick={handleRetry}
            className="inline-flex items-center gap-1.5 rounded-xl bg-white px-3.5 py-1.5 text-xs font-semibold text-red-700 shadow-sm transition-colors hover:bg-red-100"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            <span>Try Again</span>
          </button>
        </div>
      )}

      {/* Empty State */}
      {!loading && !error && filteredFoods.length === 0 && (
        <div className="rounded-2xl border border-[#E6DDD0] bg-white p-10 text-center shadow-sm">
          <UtensilsCrossed className="mx-auto h-9 w-9 text-[#B4532A]/60" />
          <p className="mt-3 text-base font-semibold text-[#1F1B18]">
            No food items found
          </p>
          <p className="mt-1 text-sm text-[#5C534A]">
            {foods.length === 0
              ? "Your menu is currently empty. Add items from the Admin dashboard."
              : "Try clearing your search or choosing another category."}
          </p>
        </div>
      )}

      {/* Food Cards Grid */}
      {!loading && !error && filteredFoods.length > 0 && (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {filteredFoods.map((item) => {
            const quantityInCart = getCartQuantity(item._id);
            const justAdded = addedId === item._id;

            return (
              <article
                key={item._id}
                className="flex flex-col justify-between overflow-hidden rounded-2xl border border-[#E6DDD0] bg-white shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-[#D7C9B8] hover:shadow-md"
              >
                <div>
                  <div className="relative h-48 w-full overflow-hidden bg-[#F5EFE6]">
                    <FoodImage
                      src={item.image}
                      alt={item.name}
                      className="h-full w-full object-cover"
                    />
                    {item.category && (
                      <span className="absolute left-3 top-3 rounded-full border border-[#E6DDD0] bg-white/95 px-2.5 py-0.5 text-[11px] font-semibold text-[#1F1B18] shadow-sm">
                        {item.category}
                      </span>
                    )}
                  </div>

                  <div className="p-4">
                    <div className="flex items-start justify-between gap-2">
                      <h2 className="text-base font-bold text-[#1F1B18]">
                        {item.name}
                      </h2>
                      <span className="shrink-0 rounded-lg bg-[#FDF2EC] px-2.5 py-1 text-xs font-bold text-[#B4532A]">
                        ${Number(item.price).toFixed(2)}
                      </span>
                    </div>

                    {item.description && (
                      <p className="mt-2 line-clamp-2 text-sm text-[#5C534A]">
                        {item.description}
                      </p>
                    )}
                  </div>
                </div>

                <div className="px-4 pb-4">
                  <button
                    type="button"
                    onClick={() => handleAddToCart(item)}
                    className={`flex w-full items-center justify-center gap-2 rounded-xl py-2.5 text-sm font-semibold text-white transition-colors ${
                      justAdded
                        ? "bg-[#2F6F4E]"
                        : "bg-[#B4532A] hover:bg-[#96421F]"
                    }`}
                  >
                    {justAdded ? (
                      <>
                        <Check className="h-4 w-4" />
                        <span>Added to Cart</span>
                      </>
                    ) : (
                      <>
                        <Plus className="h-4 w-4" />
                        <span>
                          Add to Cart
                          {quantityInCart > 0 ? ` (${quantityInCart})` : ""}
                        </span>
                      </>
                    )}
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
