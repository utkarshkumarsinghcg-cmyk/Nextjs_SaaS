"use client";

import { useState, useEffect } from "react";
import { X, Plus, Trash2 } from "lucide-react";
import { CreateInvoiceInput, LineItem, InvoiceStatus } from "@/types/invoice";
import { CustomerItem } from "@/types/customer";

interface CreateInvoiceModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: CreateInvoiceInput) => void;
  customers: CustomerItem[];
}

export default function CreateInvoiceModal({
  isOpen,
  onClose,
  onSubmit,
  customers,
}: CreateInvoiceModalProps) {
  const getDefaultDueDate = () => {
    const d = new Date();
    d.setDate(d.getDate() + 15);
    return d.toISOString().split("T")[0];
  };

  const [customerId, setCustomerId] = useState("");
  const [dueDate, setDueDate] = useState(getDefaultDueDate());
  const [status, setStatus] = useState<InvoiceStatus>("Pending");
  const [lineItems, setLineItems] = useState<LineItem[]>([
    { description: "", quantity: 1, unitPrice: 0, amount: 0 },
  ]);
  const [discount, setDiscount] = useState<number>(0);
  const [tax, setTax] = useState<number>(0);

  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (isOpen) {
      setCustomerId(customers[0]?._id || "");
      setDueDate(getDefaultDueDate());
      setStatus("Pending");
      setLineItems([{ description: "", quantity: 1, unitPrice: 0, amount: 0 }]);
      setDiscount(0);
      setTax(0);
      setErrors({});
    }
  }, [isOpen, customers]);

  if (!isOpen) return null;

  const handleItemChange = (
    index: number,
    field: keyof LineItem,
    value: string | number
  ) => {
    const updated = [...lineItems];
    const item = { ...updated[index] };

    if (field === "description") {
      item.description = String(value);
    } else if (field === "quantity") {
      item.quantity = Math.max(1, Number(value) || 1);
      item.amount = item.quantity * item.unitPrice;
    } else if (field === "unitPrice") {
      item.unitPrice = Math.max(0, Number(value) || 0);
      item.amount = item.quantity * item.unitPrice;
    }

    updated[index] = item;
    setLineItems(updated);
  };

  const handleAddItem = () => {
    setLineItems([
      ...lineItems,
      { description: "", quantity: 1, unitPrice: 0, amount: 0 },
    ]);
  };

  const handleRemoveItem = (index: number) => {
    if (lineItems.length > 1) {
      setLineItems(lineItems.filter((_, i) => i !== index));
    }
  };

  const subtotal = lineItems.reduce((acc, item) => acc + item.amount, 0);
  const total = Math.max(0, subtotal - discount + tax);

  const validate = () => {
    const newErrors: Record<string, string> = {};
    if (!customerId) newErrors.customerId = "Please select a customer";
    if (!dueDate) newErrors.dueDate = "Due date is required";

    let hasEmptyDesc = false;
    let hasZeroPrice = false;
    lineItems.forEach((item) => {
      if (!item.description.trim()) hasEmptyDesc = true;
      if (item.unitPrice <= 0) hasZeroPrice = true;
    });

    if (hasEmptyDesc) newErrors.lineItems = "All line items must have a description";
    else if (hasZeroPrice) newErrors.lineItems = "Unit price must be greater than 0";

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (validate()) {
      onSubmit({
        customerId,
        lineItems,
        discount,
        tax,
        dueDate,
        status,
      });
      onClose();
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div
        className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs transition-opacity"
        onClick={onClose}
      />

      <div className="relative w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-2xl border border-slate-200 bg-white p-6 shadow-xl">
        <div className="flex items-center justify-between border-b border-slate-100 pb-4">
          <div>
            <h3 className="text-lg font-bold text-slate-900">
              Create New Invoice
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Generate an invoice with custom line items, tax, and discounts
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-5">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700">
                Customer *
              </label>
              <select
                value={customerId}
                onChange={(e) => setCustomerId(e.target.value)}
                className="mt-1.5 block w-full rounded-lg border border-slate-200 bg-slate-50/50 px-3 py-2 text-xs text-slate-900 outline-none transition focus:border-indigo-500 focus:bg-white focus:ring-1 focus:ring-indigo-500"
              >
                <option value="">Select a customer...</option>
                {customers.map((c) => (
                  <option key={c._id} value={c._id}>
                    {c.name}
                  </option>
                ))}
              </select>
              {errors.customerId && (
                <p className="mt-1 text-[11px] text-rose-500">{errors.customerId}</p>
              )}
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700">
                Due Date *
              </label>
              <input
                type="date"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                className="mt-1.5 block w-full rounded-lg border border-slate-200 bg-slate-50/50 px-3 py-2 text-xs text-slate-900 outline-none transition focus:border-indigo-500 focus:bg-white focus:ring-1 focus:ring-indigo-500"
              />
              {errors.dueDate && (
                <p className="mt-1 text-[11px] text-rose-500">{errors.dueDate}</p>
              )}
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700">
                Invoice Status
              </label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as InvoiceStatus)}
                className="mt-1.5 block w-full rounded-lg border border-slate-200 bg-slate-50/50 px-3 py-2 text-xs text-slate-900 outline-none transition focus:border-indigo-500 focus:bg-white focus:ring-1 focus:ring-indigo-500"
              >
                <option value="Draft">Draft</option>
                <option value="Pending">Pending (Issued)</option>
                <option value="Paid">Paid</option>
              </select>
            </div>
          </div>

          <div className="rounded-xl border border-slate-200/80 bg-slate-50/40 p-4">
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                Line Items
              </span>
              <button
                type="button"
                onClick={handleAddItem}
                className="inline-flex items-center gap-1 rounded-md bg-white border border-slate-200 px-2.5 py-1 text-xs font-medium text-indigo-600 hover:bg-indigo-50 transition-colors shadow-2xs"
              >
                <Plus className="h-3.5 w-3.5" />
                Add Item
              </button>
            </div>

            <div className="space-y-3">
              {lineItems.map((item, index) => (
                <div
                  key={index}
                  className="flex items-center gap-2 rounded-lg bg-white p-3 border border-slate-200 shadow-2xs"
                >
                  <div className="flex-1 min-w-0">
                    <input
                      type="text"
                      value={item.description}
                      onChange={(e) =>
                        handleItemChange(index, "description", e.target.value)
                      }
                      placeholder="e.g. Pro SaaS Plan Monthly Subscription"
                      className="block w-full rounded-md border border-slate-200 bg-slate-50/50 px-2.5 py-1.5 text-xs text-slate-900 outline-none focus:border-indigo-500 focus:bg-white"
                    />
                  </div>

                  <div className="w-16">
                    <input
                      type="number"
                      min="1"
                      value={item.quantity}
                      onChange={(e) =>
                        handleItemChange(index, "quantity", e.target.value)
                      }
                      className="block w-full rounded-md border border-slate-200 bg-slate-50/50 px-2 py-1.5 text-xs text-center text-slate-900 outline-none focus:border-indigo-500 focus:bg-white"
                    />
                  </div>

                  <div className="w-24">
                    <input
                      type="number"
                      min="0"
                      step="0.01"
                      placeholder="Unit Price"
                      value={item.unitPrice === 0 ? "" : item.unitPrice}
                      onChange={(e) =>
                        handleItemChange(index, "unitPrice", e.target.value)
                      }
                      className="block w-full rounded-md border border-slate-200 bg-slate-50/50 px-2.5 py-1.5 text-xs text-right text-slate-900 outline-none focus:border-indigo-500 focus:bg-white"
                    />
                  </div>

                  <div className="w-24 text-right font-semibold text-xs text-slate-800">
                    ₹{item.amount.toLocaleString("en-IN")}
                  </div>

                  <button
                    type="button"
                    disabled={lineItems.length === 1}
                    onClick={() => handleRemoveItem(index)}
                    className="p-1 text-slate-400 hover:text-rose-600 disabled:opacity-30 disabled:hover:text-slate-400"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ))}
            </div>

            {errors.lineItems && (
              <p className="mt-2 text-[11px] text-rose-500">{errors.lineItems}</p>
            )}
          </div>

          <div className="rounded-xl border border-slate-100 bg-slate-50 p-4">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="space-y-3">
                <div>
                  <label className="block text-xs font-medium text-slate-600">
                    Discount (₹)
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={discount === 0 ? "" : discount}
                    onChange={(e) =>
                      setDiscount(Math.max(0, parseFloat(e.target.value) || 0))
                    }
                    placeholder="0.00"
                    className="mt-1 block w-full rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs text-slate-900 outline-none focus:border-indigo-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-600">
                    Tax (₹)
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={tax === 0 ? "" : tax}
                    onChange={(e) =>
                      setTax(Math.max(0, parseFloat(e.target.value) || 0))
                    }
                    placeholder="0.00"
                    className="mt-1 block w-full rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs text-slate-900 outline-none focus:border-indigo-500"
                  />
                </div>
              </div>

              <div className="space-y-2 text-xs self-end">
                <div className="flex justify-between text-slate-500">
                  <span>Subtotal:</span>
                  <span className="font-semibold text-slate-800">
                    ₹{subtotal.toLocaleString("en-IN")}
                  </span>
                </div>
                <div className="flex justify-between text-slate-500">
                  <span>Discount:</span>
                  <span className="font-semibold text-rose-600">
                    -₹{discount.toLocaleString("en-IN")}
                  </span>
                </div>
                <div className="flex justify-between text-slate-500">
                  <span>Tax:</span>
                  <span className="font-semibold text-slate-800">
                    +₹{tax.toLocaleString("en-IN")}
                  </span>
                </div>
                <div className="pt-2 border-t border-slate-200 flex justify-between text-sm font-bold text-slate-900">
                  <span>Total Due:</span>
                  <span className="text-base text-indigo-700">
                    ₹{total.toLocaleString("en-IN")}
                  </span>
                </div>
              </div>
            </div>
          </div>

          <div className="flex items-center justify-end gap-3 border-t border-slate-100 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-lg bg-indigo-600 px-4 py-2 text-xs font-semibold text-white shadow-xs hover:bg-indigo-500 transition-colors"
            >
              Generate Invoice
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

