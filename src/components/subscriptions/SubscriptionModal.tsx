"use client";

import { useState, useEffect } from "react";
import { X } from "lucide-react";
import { CreateSubscriptionInput, SubscriptionStatus } from "@/types/subscription";
import { CustomerItem } from "@/types/customer";
import { PriceItem } from "@/types/catalog";

interface SubscriptionModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: CreateSubscriptionInput) => void;
  customers: CustomerItem[];
  prices: PriceItem[];
}

export default function SubscriptionModal({
  isOpen,
  onClose,
  onSubmit,
  customers,
  prices,
}: SubscriptionModalProps) {
  const todayStr = new Date().toISOString().split("T")[0];

  const [customerId, setCustomerId] = useState("");
  const [priceId, setPriceId] = useState("");
  const [startDate, setStartDate] = useState(todayStr);
  const [nextBillingDate, setNextBillingDate] = useState("");
  const [status, setStatus] = useState<SubscriptionStatus>("Active");

  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (priceId && startDate) {
      const selectedPrice = prices.find((p) => p._id === priceId);
      const start = new Date(startDate);
      if (!isNaN(start.getTime())) {
        const next = new Date(start);
        if (selectedPrice?.billingInterval === "yearly") {
          next.setFullYear(next.getFullYear() + 1);
        } else if (selectedPrice?.billingInterval === "one-time") {
          next.setDate(next.getDate() + 30);
        } else {
          next.setMonth(next.getMonth() + 1);
        }
        setNextBillingDate(next.toISOString().split("T")[0]);
      }
    }
  }, [priceId, startDate, prices]);

  useEffect(() => {
    if (isOpen) {
      setCustomerId(customers[0]?._id || "");
      setPriceId(prices[0]?._id || "");
      setStartDate(todayStr);
      setStatus("Active");
      setErrors({});
    }
  }, [isOpen, customers, prices, todayStr]);

  if (!isOpen) return null;

  const validate = () => {
    const newErrors: Record<string, string> = {};
    if (!customerId) newErrors.customerId = "Please select a customer";
    if (!priceId) newErrors.priceId = "Please select a pricing plan";
    if (!startDate) newErrors.startDate = "Start date is required";
    if (!nextBillingDate) newErrors.nextBillingDate = "Next billing date is required";
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (validate()) {
      onSubmit({
        customerId,
        priceId,
        startDate,
        nextBillingDate,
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

      <div className="relative w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-6 shadow-xl">
        <div className="flex items-center justify-between border-b border-slate-100 pb-4">
          <div>
            <h3 className="text-lg font-bold text-slate-900">
              Create Subscription
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Enroll a customer into a recurring or one-time billing plan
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

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700">
              Customer *
            </label>
            <div className="relative mt-1.5">
              <select
                value={customerId}
                onChange={(e) => setCustomerId(e.target.value)}
                className="block w-full rounded-lg border border-slate-200 bg-slate-50/50 px-3.5 py-2 text-xs text-slate-900 outline-none transition focus:border-indigo-500 focus:bg-white focus:ring-1 focus:ring-indigo-500"
              >
                <option value="">Select a customer...</option>
                {customers.map((c) => (
                  <option key={c._id} value={c._id}>
                    {c.name} ({c.email})
                  </option>
                ))}
              </select>
            </div>
            {errors.customerId && (
              <p className="mt-1 text-[11px] text-rose-500">{errors.customerId}</p>
            )}
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700">
              Pricing Plan *
            </label>
            <div className="relative mt-1.5">
              <select
                value={priceId}
                onChange={(e) => setPriceId(e.target.value)}
                className="block w-full rounded-lg border border-slate-200 bg-slate-50/50 px-3.5 py-2 text-xs text-slate-900 outline-none transition focus:border-indigo-500 focus:bg-white focus:ring-1 focus:ring-indigo-500"
              >
                <option value="">Select a pricing plan...</option>
                {prices.map((p) => (
                  <option key={p._id} value={p._id}>
                    {p.productName || "Product"} — ₹{p.amount.toLocaleString("en-IN")}{" "}
                    ({p.billingInterval})
                  </option>
                ))}
              </select>
            </div>
            {errors.priceId && (
              <p className="mt-1 text-[11px] text-rose-500">{errors.priceId}</p>
            )}
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700">
                Start Date *
              </label>
              <input
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="mt-1.5 block w-full rounded-lg border border-slate-200 bg-slate-50/50 px-3 py-2 text-xs text-slate-900 outline-none transition focus:border-indigo-500 focus:bg-white focus:ring-1 focus:ring-indigo-500"
              />
              {errors.startDate && (
                <p className="mt-1 text-[11px] text-rose-500">{errors.startDate}</p>
              )}
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700">
                Next Billing Date *
              </label>
              <input
                type="date"
                value={nextBillingDate}
                onChange={(e) => setNextBillingDate(e.target.value)}
                className="mt-1.5 block w-full rounded-lg border border-slate-200 bg-slate-50/50 px-3 py-2 text-xs text-slate-900 outline-none transition focus:border-indigo-500 focus:bg-white focus:ring-1 focus:ring-indigo-500"
              />
              {errors.nextBillingDate && (
                <p className="mt-1 text-[11px] text-rose-500">
                  {errors.nextBillingDate}
                </p>
              )}
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-2">
              Initial Status
            </label>
            <div className="grid grid-cols-2 gap-2">
              {(["Active", "Paused"] as SubscriptionStatus[]).map((st) => (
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
              ))}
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
              Create Subscription
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

