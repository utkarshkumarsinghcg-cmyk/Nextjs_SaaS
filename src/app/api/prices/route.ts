import { NextRequest, NextResponse } from "next/server";
import connectDB from "@/lib/mongodb";
import Price from "@/models/Price";
import Product from "@/models/Product";

export async function GET() {
  try {
    await connectDB();
    Product.init();
    const prices = await Price.find()
      .populate("product", "name active")
      .sort({ createdAt: -1 })
      .lean();

    const formatted = prices.map((p: any) => ({
      _id: p._id,
      product: p.product?._id || p.product,
      productName: p.product?.name || "Unknown Product",
      amount: p.amount,
      currency: p.currency || "INR",
      billingInterval: p.billingInterval,
      active: p.active !== undefined ? p.active : true,
      createdAt: p.createdAt,
    }));

    return NextResponse.json({ success: true, data: formatted });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message || "Failed to fetch prices" },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    await connectDB();
    const body = await req.json();
    const { product, amount, currency, billingInterval, active } = body;

    if (!product || amount === undefined || !billingInterval) {
      return NextResponse.json(
        { success: false, error: "Product, amount, and billing interval are required" },
        { status: 400 }
      );
    }

    if (Number(amount) <= 0) {
      return NextResponse.json(
        { success: false, error: "Amount must be greater than 0" },
        { status: 400 }
      );
    }

    const price = await Price.create({
      product,
      amount: Number(amount),
      currency: currency || "INR",
      billingInterval,
      active: active !== undefined ? Boolean(active) : true,
    });

    return NextResponse.json({ success: true, data: price }, { status: 201 });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message || "Failed to create price plan" },
      { status: 500 }
    );
  }
}

export async function PUT(req: NextRequest) {
  try {
    await connectDB();
    const body = await req.json();
    const { _id, id, amount, currency, billingInterval, active } = body;
    const targetId = _id || id;

    if (!targetId) {
      return NextResponse.json(
        { success: false, error: "Price ID is required" },
        { status: 400 }
      );
    }

    const updateFields: any = {};
    if (amount !== undefined) updateFields.amount = Number(amount);
    if (currency) updateFields.currency = currency;
    if (billingInterval) updateFields.billingInterval = billingInterval;
    if (active !== undefined) updateFields.active = Boolean(active);

    const updated = await Price.findByIdAndUpdate(targetId, updateFields, {
      new: true,
      runValidators: true,
    });

    if (!updated) {
      return NextResponse.json(
        { success: false, error: "Pricing plan not found" },
        { status: 404 }
      );
    }

    return NextResponse.json({ success: true, data: updated });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message || "Failed to update pricing plan" },
      { status: 500 }
    );
  }
}

export async function DELETE(req: NextRequest) {
  try {
    await connectDB();
    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");

    if (!id) {
      return NextResponse.json(
        { success: false, error: "Price ID is required" },
        { status: 400 }
      );
    }

    const deleted = await Price.findByIdAndDelete(id);
    if (!deleted) {
      return NextResponse.json(
        { success: false, error: "Pricing plan not found" },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      message: "Pricing plan deleted successfully",
    });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message || "Failed to delete pricing plan" },
      { status: 500 }
    );
  }
}

