"use client";

import { X, Printer } from "lucide-react";
import { InvoiceItem, InvoiceStatus } from "@/types/invoice";

interface InvoiceDetailsModalProps {
  invoice: InvoiceItem | null;
  isOpen: boolean;
  onClose: () => void;
  onStatusChange: (invoiceId: string, newStatus: InvoiceStatus) => void;
}

export default function InvoiceDetailsModal({
  invoice,
  isOpen,
  onClose,
  onStatusChange,
}: InvoiceDetailsModalProps) {
  if (!isOpen || !invoice) return null;

  const getStatusBadge = (status: InvoiceStatus) => {
    switch (status) {
      case "Paid":
        return "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-600/20";
      case "Pending":
        return "bg-amber-50 text-amber-700 ring-1 ring-amber-600/20";
      case "Overdue":
        return "bg-rose-50 text-rose-700 ring-1 ring-rose-600/20";
      case "Draft":
        return "bg-slate-100 text-slate-700 ring-1 ring-slate-200";
    }
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div
        className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs transition-opacity"
        onClick={onClose}
      />

      <div className="relative w-full max-w-2xl max-h-[92vh] overflow-y-auto rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-100 pb-4 print:hidden">
          <div className="flex items-center gap-2">
            <span
              className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ${getStatusBadge(
                invoice.status
              )}`}
            >
              {invoice.status}
            </span>
            <span className="text-xs text-slate-400 font-mono">
              {invoice.invoiceNumber}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handlePrint}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 shadow-2xs transition-colors"
            >
              <Printer className="h-3.5 w-3.5 text-slate-500" />
              Print / PDF
            </button>
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        <div className="mt-6 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
            <div>
              <div className="flex items-center gap-2">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-600 text-white font-bold text-sm">
                  BF
                </div>
                <span className="text-lg font-bold text-slate-900">
                  BillFlow SaaS
                </span>
              </div>
              <p className="text-xs text-slate-500 mt-1">
                Enterprise Cloud Invoicing & Billing
              </p>
            </div>

            <div className="sm:text-right">
              <h2 className="text-2xl font-black text-slate-900 tracking-tight">
                INVOICE
              </h2>
              <p className="font-mono text-xs font-semibold text-indigo-600 mt-0.5">
                {invoice.invoiceNumber}
              </p>
              <div className="text-[11px] text-slate-500 mt-2 space-y-0.5">
                <p>
                  <strong>Issued:</strong> {invoice.createdAt}
                </p>
                <p>
                  <strong>Due Date:</strong> {invoice.dueDate}
                </p>
              </div>
            </div>
          </div>

          <div className="rounded-xl bg-slate-50 p-4 border border-slate-100">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
              Billed To
            </span>
            <div className="mt-1">
              <p className="text-sm font-bold text-slate-900">
                {invoice.customerName}
              </p>
              <p className="text-xs text-slate-600">{invoice.customerEmail}</p>
              <p className="text-xs text-slate-500 mt-1 max-w-md leading-relaxed">
                {invoice.customerBillingAddress || "Billing address on file"}
              </p>
            </div>
          </div>

          <div className="overflow-hidden rounded-xl border border-slate-200/80">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 border-b border-slate-200/80 text-slate-600 font-semibold">
                <tr>
                  <th className="py-3 px-4">Description</th>
                  <th className="py-3 px-4 text-center">Qty</th>
                  <th className="py-3 px-4 text-right">Unit Price</th>
                  <th className="py-3 px-4 text-right">Amount</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {invoice.lineItems.map((item, idx) => (
                  <tr key={idx}>
                    <td className="py-3 px-4 font-medium text-slate-900">
                      {item.description}
                    </td>
                    <td className="py-3 px-4 text-center text-slate-600">
                      {item.quantity}
                    </td>
                    <td className="py-3 px-4 text-right text-slate-600">
                      ₹{item.unitPrice.toLocaleString("en-IN")}
                    </td>
                    <td className="py-3 px-4 text-right font-semibold text-slate-900">
                      ₹{item.amount.toLocaleString("en-IN")}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="flex justify-end">
            <div className="w-full sm:w-64 space-y-2 text-xs">
              <div className="flex justify-between text-slate-500">
                <span>Subtotal:</span>
                <span className="font-semibold text-slate-800">
                  ₹{invoice.subtotal.toLocaleString("en-IN")}
                </span>
              </div>

              {invoice.discount > 0 && (
                <div className="flex justify-between text-slate-500">
                  <span>Discount:</span>
                  <span className="font-semibold text-rose-600">
                    -₹{invoice.discount.toLocaleString("en-IN")}
                  </span>
                </div>
              )}

              {invoice.tax > 0 && (
                <div className="flex justify-between text-slate-500">
                  <span>Tax:</span>
                  <span className="font-semibold text-slate-800">
                    +₹{invoice.tax.toLocaleString("en-IN")}
                  </span>
                </div>
              )}

              <div className="pt-2 border-t border-slate-200 flex justify-between text-base font-bold text-slate-900">
                <span>Total Amount:</span>
                <span className="text-indigo-700">
                  ₹{invoice.total.toLocaleString("en-IN")}
                </span>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-8 pt-4 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 print:hidden">
          <div className="text-xs text-slate-500">
            <span>Change status to:</span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {(["Draft", "Pending", "Paid", "Overdue"] as InvoiceStatus[]).map(
              (st) => (
                <button
                  key={st}
                  type="button"
                  onClick={() => onStatusChange(invoice._id, st)}
                  className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                    invoice.status === st
                      ? "bg-slate-900 text-white"
                      : "border border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
                  }`}
                >
                  {st}
                </button>
              )
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

