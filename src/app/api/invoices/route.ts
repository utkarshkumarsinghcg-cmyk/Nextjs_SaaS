import { NextRequest, NextResponse } from "next/server";
import connectDB from "@/lib/mongodb";
import Invoice from "@/models/Invoice";
import Customer from "@/models/Customer";

export async function GET() {
  try {
    await connectDB();
    Customer.init();

    const invoices = await Invoice.find()
      .populate("customer", "name email phone billingAddress")
      .sort({ createdAt: -1 })
      .lean();

    const formatted = invoices.map((inv: any) => {
      const cust = inv.customer || {};
      return {
        _id: inv._id,
        invoiceNumber: inv.invoiceNumber,
        customerId: cust._id || inv.customer,
        customerName: cust.name || "Unknown Customer",
        customerEmail: cust.email || "",
        customerBillingAddress: cust.billingAddress || "",
        subscriptionId: inv.subscription,
        lineItems: inv.lineItems || [],
        subtotal: inv.subtotal || 0,
        discount: inv.discount || 0,
        tax: inv.tax || 0,
        total: inv.total || 0,
        status: inv.status || "Draft",
        dueDate: inv.dueDate
          ? new Date(inv.dueDate).toISOString().split("T")[0]
          : "",
        createdAt: inv.createdAt
          ? new Date(inv.createdAt).toLocaleDateString("en-US", {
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
      { success: false, error: error.message || "Failed to fetch invoices" },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    await connectDB();
    const body = await req.json();
    const { customerId, customer, lineItems, discount, tax, dueDate, status } = body;

    const targetCustomer = customerId || customer;

    if (!targetCustomer || !lineItems || !lineItems.length || !dueDate) {
      return NextResponse.json(
        { success: false, error: "Customer, line items, and due date are required" },
        { status: 400 }
      );
    }

    const count = await Invoice.countDocuments();
    const invoiceNumber = `INV-2026-00${(count + 1).toString().padStart(2, "0")}`;

    const subtotal = lineItems.reduce(
      (sum: number, it: any) => sum + (Number(it.amount) || 0),
      0
    );
    const numDiscount = Number(discount) || 0;
    const numTax = Number(tax) || 0;
    const total = Math.max(0, subtotal - numDiscount + numTax);

    const invoice = await Invoice.create({
      customer: targetCustomer,
      invoiceNumber,
      lineItems,
      subtotal,
      discount: numDiscount,
      tax: numTax,
      total,
      dueDate: new Date(dueDate),
      status: status || "Pending",
    });

    return NextResponse.json({ success: true, data: invoice }, { status: 201 });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message || "Failed to create invoice" },
      { status: 500 }
    );
  }
}

export async function PUT(req: NextRequest) {
  try {
    await connectDB();
    const body = await req.json();
    const { _id, id, status, dueDate, discount, tax } = body;
    const targetId = _id || id;

    if (!targetId) {
      return NextResponse.json(
        { success: false, error: "Invoice ID is required" },
        { status: 400 }
      );
    }

    const updateFields: any = {};
    if (status) updateFields.status = status;
    if (dueDate) updateFields.dueDate = new Date(dueDate);
    if (discount !== undefined) updateFields.discount = Number(discount);
    if (tax !== undefined) updateFields.tax = Number(tax);

    const updated = await Invoice.findByIdAndUpdate(targetId, updateFields, {
      new: true,
      runValidators: true,
    });

    if (!updated) {
      return NextResponse.json(
        { success: false, error: "Invoice not found" },
        { status: 404 }
      );
    }

    return NextResponse.json({ success: true, data: updated });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message || "Failed to update invoice" },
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
        { success: false, error: "Invoice ID is required" },
        { status: 400 }
      );
    }

    const deleted = await Invoice.findByIdAndDelete(id);
    if (!deleted) {
      return NextResponse.json(
        { success: false, error: "Invoice not found" },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      message: "Invoice deleted successfully",
    });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message || "Failed to delete invoice" },
      { status: 500 }
    );
  }
}

