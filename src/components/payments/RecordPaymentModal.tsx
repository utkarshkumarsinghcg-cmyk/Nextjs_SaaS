"use client";

import { useState, useEffect } from "react";
import { X, ShieldCheck, CreditCard, Smartphone, Building2, Banknote } from "lucide-react";
import { RecordPaymentInput, PaymentMethod, PaymentStatus } from "@/types/payment";

interface RecordPaymentModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: RecordPaymentInput) => void;
}

export default function RecordPaymentModal({
  isOpen,
  onClose,
  onSubmit,
}: RecordPaymentModalProps) {
  const todayStr = new Date().toISOString().split("T")[0];

  const [invoiceNumber, setInvoiceNumber] = useState("");
  const [customerName, setCustomerName] = useState("");
  const [amount, setAmount] = useState<number>(0);
  const [paymentDate, setPaymentDate] = useState(todayStr);
  const [method, setMethod] = useState<PaymentMethod>("UPI");
  const [status, setStatus] = useState<PaymentStatus>("Successful");

  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (isOpen) {
      setInvoiceNumber("");
      setCustomerName("");
      setAmount(0);
      setPaymentDate(todayStr);
      setMethod("UPI");
      setStatus("Successful");
      setErrors({});
    }
  }, [isOpen, todayStr]);

  if (!isOpen) return null;

  const validate = () => {
    const newErrors: Record<string, string> = {};
    if (!invoiceNumber.trim()) newErrors.invoiceNumber = "Invoice reference is required";
    if (!customerName.trim()) newErrors.customerName = "Customer name is required";
    if (amount <= 0 || isNaN(amount)) newErrors.amount = "Amount must be greater than 0";
    if (!paymentDate) newErrors.paymentDate = "Payment date is required";

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (validate()) {
      const generatedRef =
        method === "UPI"
          ? `UPI-${Math.floor(100000 + Math.random() * 900000)}`
          : method === "Bank Transfer"
          ? `IMPS-${Math.floor(10000000 + Math.random() * 90000000)}`
          : method === "Card"
          ? `CARD-AUTH-${Math.floor(100000 + Math.random() * 900000)}`
          : `CASH-REC-${Math.floor(1000 + Math.random() * 9000)}`;

      onSubmit({
        invoiceNumber: invoiceNumber.trim().toUpperCase(),
        customerName: customerName.trim(),
        amount,
        paymentDate,
        method,
        status,
        referenceId: generatedRef,
      });
      onClose();
    }
  };

  const methodsList: { label: PaymentMethod; icon: React.ComponentType<{ className?: string }> }[] = [
    { label: "UPI", icon: Smartphone },
    { label: "Card", icon: CreditCard },
    { label: "Bank Transfer", icon: Building2 },
    { label: "Cash", icon: Banknote },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div
        className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs transition-opacity"
        onClick={onClose}
      />

      <div className="relative w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-6 shadow-xl">
        <div className="flex items-center justify-between border-b border-slate-100 pb-4">
          <div>
            <h3 className="text-lg font-bold text-slate-900">
              Record Simulated Payment
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Log a transaction receipt against an invoice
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

        <div className="mt-4 rounded-xl bg-indigo-50/70 border border-indigo-100 p-3 text-xs flex items-start gap-2.5 text-indigo-900">
          <ShieldCheck className="h-4 w-4 text-indigo-600 shrink-0 mt-0.5" />
          <div>
            <span className="font-semibold">Simulated Environment:</span> No
            actual bank accounts, CVVs, or payment gateways are accessed. All
            transactions are logged safely in sandbox mode.
          </div>
        </div>

        <form onSubmit={handleSubmit} className="mt-4 space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700">
                Invoice Reference *
              </label>
              <input
                type="text"
                value={invoiceNumber}
                onChange={(e) => setInvoiceNumber(e.target.value)}
                placeholder="e.g. INV-2026-0089"
                className="mt-1.5 block w-full rounded-lg border border-slate-200 bg-slate-50/50 px-3 py-2 text-xs font-mono uppercase text-slate-900 outline-none transition focus:border-indigo-500 focus:bg-white focus:ring-1 focus:ring-indigo-500"
              />
              {errors.invoiceNumber && (
                <p className="mt-1 text-[11px] text-rose-500">
                  {errors.invoiceNumber}
                </p>
              )}
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700">
                Customer Name *
              </label>
              <input
                type="text"
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                placeholder="e.g. Acme Technologies"
                className="mt-1.5 block w-full rounded-lg border border-slate-200 bg-slate-50/50 px-3 py-2 text-xs text-slate-900 outline-none transition focus:border-indigo-500 focus:bg-white focus:ring-1 focus:ring-indigo-500"
              />
              {errors.customerName && (
                <p className="mt-1 text-[11px] text-rose-500">
                  {errors.customerName}
                </p>
              )}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700">
                Amount Paid (₹) *
              </label>
              <input
                type="number"
                min="0"
                step="0.01"
                value={amount === 0 ? "" : amount}
                onChange={(e) =>
                  setAmount(Math.max(0, parseFloat(e.target.value) || 0))
                }
                placeholder="4999.00"
                className="mt-1.5 block w-full rounded-lg border border-slate-200 bg-slate-50/50 px-3 py-2 text-xs text-slate-900 outline-none transition focus:border-indigo-500 focus:bg-white focus:ring-1 focus:ring-indigo-500"
              />
              {errors.amount && (
                <p className="mt-1 text-[11px] text-rose-500">{errors.amount}</p>
              )}
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700">
                Payment Date *
              </label>
              <input
                type="date"
                value={paymentDate}
                onChange={(e) => setPaymentDate(e.target.value)}
                className="mt-1.5 block w-full rounded-lg border border-slate-200 bg-slate-50/50 px-3 py-2 text-xs text-slate-900 outline-none transition focus:border-indigo-500 focus:bg-white focus:ring-1 focus:ring-indigo-500"
              />
              {errors.paymentDate && (
                <p className="mt-1 text-[11px] text-rose-500">
                  {errors.paymentDate}
                </p>
              )}
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-2">
              Payment Method *
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {methodsList.map((m) => {
                const Icon = m.icon;
                return (
                  <button
                    key={m.label}
                    type="button"
                    onClick={() => setMethod(m.label)}
                    className={`flex flex-col items-center justify-center p-2.5 rounded-xl border text-xs transition-all ${
                      method === m.label
                        ? "border-indigo-600 bg-indigo-50/70 text-indigo-700 ring-1 ring-indigo-600 font-semibold"
                        : "border-slate-200 bg-slate-50/50 text-slate-600 hover:border-slate-300 hover:bg-slate-100"
                    }`}
                  >
                    <Icon className="h-4 w-4 mb-1 text-slate-600" />
                    <span>{m.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-2">
              Payment Status
            </label>
            <div className="grid grid-cols-3 gap-2">
              {(["Successful", "Pending", "Failed"] as PaymentStatus[]).map(
                (st) => (
                  <button
                    key={st}
                    type="button"
                    onClick={() => setStatus(st)}
                    className={`rounded-lg border p-2 text-center text-xs font-medium transition-all ${
                      status === st
                        ? "border-indigo-600 bg-indigo-50/60 text-indigo-700 ring-1 ring-indigo-600 font-semibold"
                        : "border-slate-200 bg-slate-50/50 text-slate-600 hover:border-slate-300"
                    }`}
                  >
                    {st}
                  </button>
                )
              )}
            </div>
          </div>

          <div className="mt-6 flex items-center justify-end gap-3 border-t border-slate-100 pt-4">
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
              Record Payment
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

