import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { getUserFromRequest } from "@/lib/auth";
import FoodItem from "@/models/FoodItem";

// GET /api/foods - Fetch all available food items (supports optional ?category=)
export async function GET(request) {
  try {
    await connectDB();

    const { searchParams } = new URL(request.url);
    const category = searchParams.get("category");
    const includeUnavailable = searchParams.get("includeUnavailable") === "true";

    const filter = {};
    if (!includeUnavailable) {
      filter.isAvailable = true;
    }
    if (category && category !== "All") {
      filter.category = category;
    }

    const foods = await FoodItem.find(filter).sort({ createdAt: -1 });

    return NextResponse.json({ foods }, { status: 200 });
  } catch (error) {
    console.error("GET /api/foods error:", error);
    return NextResponse.json(
      { error: "Failed to fetch food items." },
      { status: 500 }
    );
  }
}

// POST /api/foods - Add a new food item (admin only)
export async function POST(request) {
  try {
    const authUser = getUserFromRequest(request);
    if (!authUser) {
      return NextResponse.json(
        { error: "Authentication required." },
        { status: 401 }
      );
    }

    if (authUser.role !== "admin") {
      return NextResponse.json(
        { error: "Only admins can add food items." },
        { status: 403 }
      );
    }

    const { name, description, price, category, image, isAvailable = true } =
      await request.json();

    // Validate required food fields
    if (!name || !description || price === undefined || !category || !image) {
      return NextResponse.json(
        { error: "Name, description, price, category, and image are required." },
        { status: 400 }
      );
    }

    const numericPrice = Number(price);
    if (Number.isNaN(numericPrice) || numericPrice < 0) {
      return NextResponse.json(
        { error: "Price must be a valid non-negative number." },
        { status: 400 }
      );
    }

    await connectDB();

    const food = await FoodItem.create({
      name: name.trim(),
      description: description.trim(),
      price: numericPrice,
      category: category.trim(),
      image: image.trim(),
      isAvailable: Boolean(isAvailable),
    });

    return NextResponse.json(
      { message: "Food item created successfully.", food },
      { status: 201 }
    );
  } catch (error) {
    console.error("POST /api/foods error:", error);
    return NextResponse.json(
      { error: "Failed to create food item." },
      { status: 500 }
    );
  }
}
