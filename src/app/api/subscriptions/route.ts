import { NextRequest, NextResponse } from "next/server";
import connectDB from "@/lib/mongodb";
import Subscription from "@/models/Subscription";
import Customer from "@/models/Customer";
import Price from "@/models/Price";
import Product from "@/models/Product";

export async function GET() {
  try {
    await connectDB();
    Customer.init();
    Product.init();
    Price.init();

    const subscriptions = await Subscription.find()
      .populate("customer", "name email phone")
      .populate({
        path: "price",
        populate: {
          path: "product",
          select: "name",
        },
      })
      .sort({ createdAt: -1 })
      .lean();

    const formatted = subscriptions.map((s: any) => {
      const cust = s.customer || {};
      const pr = s.price || {};
      const prod = pr.product || {};

      return {
        _id: s._id,
        customerId: cust._id || s.customer,
        customerName: cust.name || "Unknown Customer",
        customerEmail: cust.email || "",
        priceId: pr._id || s.price,
        planName: prod.name || "Default Plan",
        amount: pr.amount || 0,
        currency: pr.currency || "INR",
        billingInterval: pr.billingInterval || "monthly",
        startDate: s.startDate
          ? new Date(s.startDate).toISOString().split("T")[0]
          : "",
        nextBillingDate: s.nextBillingDate
          ? new Date(s.nextBillingDate).toISOString().split("T")[0]
          : "",
        status: s.status || "Active",
        createdAt: s.createdAt,
      };
    });

    return NextResponse.json({ success: true, data: formatted });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message || "Failed to fetch subscriptions" },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    await connectDB();
    const body = await req.json();
    const { customerId, customer, priceId, price, startDate, nextBillingDate, status } =
      body;

    const targetCustomer = customerId || customer;
    const targetPrice = priceId || price;

    if (!targetCustomer || !targetPrice || !nextBillingDate) {
      return NextResponse.json(
        { success: false, error: "Customer, price plan, and next billing date are required" },
        { status: 400 }
      );
    }

    const sub = await Subscription.create({
      customer: targetCustomer,
      price: targetPrice,
      startDate: startDate ? new Date(startDate) : new Date(),
      nextBillingDate: new Date(nextBillingDate),
      status: status || "Active",
    });

    return NextResponse.json({ success: true, data: sub }, { status: 201 });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message || "Failed to create subscription" },
      { status: 500 }
    );
  }
}

export async function PUT(req: NextRequest) {
  try {
    await connectDB();
    const body = await req.json();
    const { _id, id, status, priceId, price, nextBillingDate } = body;
    const targetId = _id || id;

    if (!targetId) {
      return NextResponse.json(
        { success: false, error: "Subscription ID is required" },
        { status: 400 }
      );
    }

    const updateFields: any = {};
    if (status) updateFields.status = status;
    if (priceId || price) updateFields.price = priceId || price;
    if (nextBillingDate) updateFields.nextBillingDate = new Date(nextBillingDate);

    const updated = await Subscription.findByIdAndUpdate(targetId, updateFields, {
      new: true,
      runValidators: true,
    });

    if (!updated) {
      return NextResponse.json(
        { success: false, error: "Subscription not found" },
        { status: 404 }
      );
    }

    return NextResponse.json({ success: true, data: updated });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message || "Failed to update subscription" },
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
        { success: false, error: "Subscription ID is required" },
        { status: 400 }
      );
    }

    const deleted = await Subscription.findByIdAndDelete(id);
    if (!deleted) {
      return NextResponse.json(
        { success: false, error: "Subscription not found" },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      message: "Subscription deleted successfully",
    });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message || "Failed to delete subscription" },
      { status: 500 }
    );
  }
}

