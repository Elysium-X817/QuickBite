import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { getUserFromRequest } from "@/lib/auth";
import FoodItem from "@/models/FoodItem";
import Order from "@/models/Order";

const VALID_STATUSES = [
  "Pending",
  "Confirmed",
  "Preparing",
  "Out for Delivery",
  "Delivered",
  "Cancelled",
];

// GET /api/orders - Fetch orders (admins see all orders; customers see their own)
export async function GET(request) {
  try {
    const authUser = getUserFromRequest(request);
    if (!authUser) {
      return NextResponse.json(
        { error: "Authentication required." },
        { status: 401 }
      );
    }

    await connectDB();

    const query = authUser.role === "admin" ? {} : { user: authUser.userId };
    const orders = await Order.find(query)
      .populate("user", "name email")
      .sort({ createdAt: -1 });

    return NextResponse.json({ orders }, { status: 200 });
  } catch (error) {
    console.error("GET /api/orders error:", error);
    return NextResponse.json(
      { error: "Failed to fetch orders." },
      { status: 500 }
    );
  }
}

// POST /api/orders - Create a new Cash on Delivery (COD) order
export async function POST(request) {
  try {
    const authUser = getUserFromRequest(request);
    if (!authUser) {
      return NextResponse.json(
        { error: "Please log in to place an order." },
        { status: 401 }
      );
    }

    const { items, customerName, phone, deliveryAddress, notes = "" } =
      await request.json();

    if (!Array.isArray(items) || items.length === 0) {
      return NextResponse.json(
        { error: "Your order must contain at least one food item." },
        { status: 400 }
      );
    }

    if (!customerName || !phone || !deliveryAddress) {
      return NextResponse.json(
        { error: "Customer name, phone, and delivery address are required." },
        { status: 400 }
      );
    }

    await connectDB();

    // Look up food items in DB so prices cannot be tampered with by the client
    const foodIds = items.map((item) => item.foodItem);
    const dbFoods = await FoodItem.find({
      _id: { $in: foodIds },
      isAvailable: true,
    });

    const foodMap = new Map(
      dbFoods.map((food) => [food._id.toString(), food])
    );

    const validatedItems = [];
    let totalAmount = 0;

    for (const item of items) {
      const food = foodMap.get(String(item.foodItem));
      const quantity = Number(item.quantity);

      if (!food) {
        return NextResponse.json(
          { error: "One or more selected food items are unavailable." },
          { status: 400 }
        );
      }

      if (!Number.isInteger(quantity) || quantity < 1) {
        return NextResponse.json(
          { error: "Item quantity must be a whole number of at least 1." },
          { status: 400 }
        );
      }

      validatedItems.push({
        foodItem: food._id,
        name: food.name,
        price: food.price,
        quantity,
      });

      totalAmount += food.price * quantity;
    }

    const order = await Order.create({
      user: authUser.userId,
      items: validatedItems,
      totalAmount,
      paymentMethod: "COD",
      status: "Pending",
      customerName: customerName.trim(),
      phone: phone.trim(),
      deliveryAddress: deliveryAddress.trim(),
      notes: notes.trim(),
    });

    return NextResponse.json(
      { message: "COD order placed successfully.", order },
      { status: 201 }
    );
  } catch (error) {
    console.error("POST /api/orders error:", error);
    return NextResponse.json(
      { error: "Failed to place order." },
      { status: 500 }
    );
  }
}

// PATCH /api/orders - Update order status (admin only)
export async function PATCH(request) {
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
        { error: "Only admins can update order status." },
        { status: 403 }
      );
    }

    const { orderId, status } = await request.json();

    if (!orderId || !status) {
      return NextResponse.json(
        { error: "orderId and status are required." },
        { status: 400 }
      );
    }

    if (!VALID_STATUSES.includes(status)) {
      return NextResponse.json(
        { error: `Invalid status. Allowed values: ${VALID_STATUSES.join(", ")}` },
        { status: 400 }
      );
    }

    await connectDB();

    const updatedOrder = await Order.findByIdAndUpdate(
      orderId,
      { status },
      { new: true, runValidators: true }
    );

    if (!updatedOrder) {
      return NextResponse.json(
        { error: "Order not found." },
        { status: 404 }
      );
    }

    return NextResponse.json(
      { message: "Order status updated successfully.", order: updatedOrder },
      { status: 200 }
    );
  } catch (error) {
    console.error("PATCH /api/orders error:", error);
    return NextResponse.json(
      { error: "Failed to update order status." },
      { status: 500 }
    );
  }
}

// PUT /api/orders - Alias to PATCH so either HTTP method works for status updates
export const PUT = PATCH;
