import { NextRequest, NextResponse } from "next/server";
import connectDB from "@/lib/mongodb";
import Payment from "@/models/Payment";
import Invoice from "@/models/Invoice";
import Customer from "@/models/Customer";

export async function GET() {
  try {
    await connectDB();
    Invoice.init();
    Customer.init();

    const payments = await Payment.find()
      .populate({
        path: "invoice",
        populate: {
          path: "customer",
          select: "name email",
        },
      })
      .sort({ createdAt: -1 })
      .lean();

    const formatted = payments.map((p: any) => {
      const inv = p.invoice || p.invioce || {};
      const cust = inv.customer || {};

      return {
        _id: p._id,
        paymentId: `PAY-${p._id.toString().substring(18, 24).toUpperCase()}`,
        invoiceId: inv._id || p.invoice,
        invoiceNumber: inv.invoiceNumber || "MANUAL-REC",
        customerName: cust.name || "Customer",
        amount: p.amount || 0,
        paymentDate: p.paymentDate
          ? new Date(p.paymentDate).toISOString().split("T")[0]
          : "",
        method: p.method || "UPI",
        status: p.status === "Successfull" ? "Successful" : p.status || "Pending",
        referenceId: `REF-${p._id.toString().substring(16, 24).toUpperCase()}`,
        createdAt: p.createdAt
          ? new Date(p.createdAt).toLocaleDateString("en-US", {
              month: "short",
              day: "2-digit",
              year: "numeric",
            })
          : "Recently",
      };
    });

    return NextResponse.json({ success: true, data: formatted });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message || "Failed to fetch payments" },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    await connectDB();
    const body = await req.json();
    const { invoiceNumber, amount, paymentDate, method, status } =
      body;

    if (!amount || Number(amount) <= 0 || !method) {
      return NextResponse.json(
        { success: false, error: "Valid amount and payment method are required" },
        { status: 400 }
      );
    }

    let matchedInvoice: any = null;
    if (invoiceNumber) {
      matchedInvoice = await Invoice.findOne({
        invoiceNumber: invoiceNumber.trim().toUpperCase(),
      });
    }

    const payment = await Payment.create({
      invoice: matchedInvoice?._id,
      invioce: matchedInvoice?._id,
      amount: Number(amount),
      paymentDate: paymentDate ? new Date(paymentDate) : new Date(),
      method,
      status: status || "Successful",
    });

    if (matchedInvoice && (status === "Successful" || status === "Successfull")) {
      await Invoice.findByIdAndUpdate(matchedInvoice._id, { status: "Paid" });
    }

    return NextResponse.json({ success: true, data: payment }, { status: 201 });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message || "Failed to record payment" },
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
        { success: false, error: "Payment ID is required" },
        { status: 400 }
      );
    }

    const deleted = await Payment.findByIdAndDelete(id);
    if (!deleted) {
      return NextResponse.json(
        { success: false, error: "Payment record not found" },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      message: "Payment record deleted successfully",
    });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message || "Failed to delete payment" },
      { status: 500 }
    );
  }
}

