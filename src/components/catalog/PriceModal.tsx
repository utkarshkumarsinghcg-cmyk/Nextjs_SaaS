"use client";

import { useState, useEffect } from "react";
import { X } from "lucide-react";
import { PriceItem, PriceFormData, ProductItem, BillingInterval } from "@/types/catalog";

interface PriceModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: PriceFormData) => void;
  products: ProductItem[];
  initialData?: PriceItem | null;
  defaultProductId?: string;
}

export default function PriceModal({
  isOpen,
  onClose,
  onSubmit,
  products,
  initialData,
  defaultProductId,
}: PriceModalProps) {
  const [formData, setFormData] = useState<PriceFormData>({
    product: defaultProductId || products[0]?._id || "",
    amount: 0,
    currency: "INR",
    billingInterval: "monthly",
    active: true,
  });

  const [errors, setErrors] = useState<Partial<Record<keyof PriceFormData, string>>>({});

  useEffect(() => {
    if (initialData) {
      setFormData({
        product: initialData.product,
        amount: initialData.amount,
        currency: initialData.currency,
        billingInterval: initialData.billingInterval,
        active: initialData.active,
      });
    } else {
      setFormData({
        product: defaultProductId || products[0]?._id || "",
        amount: 0,
        currency: "INR",
        billingInterval: "monthly",
        active: true,
      });
    }
    setErrors({});
  }, [initialData, defaultProductId, products, isOpen]);

  if (!isOpen) return null;

  const validate = () => {
    const newErrors: Partial<Record<keyof PriceFormData, string>> = {};
    if (!formData.product) newErrors.product = "Please select a product";
    if (formData.amount <= 0 || isNaN(formData.amount)) {
      newErrors.amount = "Amount must be greater than 0";
    }
    if (!formData.currency.trim()) newErrors.currency = "Currency is required";
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (validate()) {
      onSubmit(formData);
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
              {initialData ? "Edit Pricing Plan" : "Add Pricing Plan"}
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Set billing frequency and pricing for a product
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
              Product *
            </label>
            <select
              value={formData.product}
              onChange={(e) =>
                setFormData({ ...formData, product: e.target.value })
              }
              className="mt-1.5 block w-full rounded-lg border border-slate-200 bg-slate-50/50 px-3.5 py-2 text-xs text-slate-900 outline-none transition focus:border-indigo-500 focus:bg-white focus:ring-1 focus:ring-indigo-500"
            >
              <option value="">Select a product...</option>
              {products.map((p) => (
                <option key={p._id} value={p._id}>
                  {p.name} {p.active ? "" : "(Disabled)"}
                </option>
              ))}
            </select>
            {errors.product && (
              <p className="mt-1 text-[11px] text-rose-500">{errors.product}</p>
            )}
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div className="col-span-2">
              <label className="block text-xs font-semibold text-slate-700">
                Amount *
              </label>
              <input
                type="number"
                min="0"
                step="0.01"
                value={formData.amount === 0 ? "" : formData.amount}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    amount: parseFloat(e.target.value) || 0,
                  })
                }
                placeholder="e.g. 4999"
                className="mt-1.5 block w-full rounded-lg border border-slate-200 bg-slate-50/50 px-3.5 py-2 text-xs text-slate-900 outline-none transition focus:border-indigo-500 focus:bg-white focus:ring-1 focus:ring-indigo-500"
              />
              {errors.amount && (
                <p className="mt-1 text-[11px] text-rose-500">{errors.amount}</p>
              )}
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700">
                Currency
              </label>
              <select
                value={formData.currency}
                onChange={(e) =>
                  setFormData({ ...formData, currency: e.target.value })
                }
                className="mt-1.5 block w-full rounded-lg border border-slate-200 bg-slate-50/50 px-3 py-2 text-xs text-slate-900 outline-none transition focus:border-indigo-500 focus:bg-white focus:ring-1 focus:ring-indigo-500"
              >
                <option value="INR">INR (₹)</option>
                <option value="USD">USD ($)</option>
                <option value="EUR">EUR (€)</option>
                <option value="GBP">GBP (£)</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-2">
              Billing Interval *
            </label>
            <div className="grid grid-cols-3 gap-2">
              {(["monthly", "yearly", "one-time"] as BillingInterval[]).map(
                (interval) => (
                  <button
                    key={interval}
                    type="button"
                    onClick={() =>
                      setFormData({ ...formData, billingInterval: interval })
                    }
                    className={`rounded-lg border p-2.5 text-center text-xs font-medium capitalize transition-all ${
                      formData.billingInterval === interval
                        ? "border-indigo-600 bg-indigo-50/60 text-indigo-700 ring-1 ring-indigo-600"
                        : "border-slate-200 bg-slate-50/50 text-slate-600 hover:border-slate-300 hover:bg-slate-100"
                    }`}
                  >
                    {interval}
                  </button>
                )
              )}
            </div>
          </div>

          <div className="flex items-center justify-between rounded-xl border border-slate-100 bg-slate-50/70 p-3.5">
            <div>
              <span className="text-xs font-semibold text-slate-800 block">
                Active Plan
              </span>
              <span className="text-[11px] text-slate-500">
                Disabled plans cannot be selected for new subscriptions
              </span>
            </div>
            <label className="relative inline-flex items-center cursor-pointer">
              <input
                type="checkbox"
                checked={formData.active}
                onChange={(e) =>
                  setFormData({ ...formData, active: e.target.checked })
                }
                className="sr-only peer"
              />
              <div className="w-10 h-5.5 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-4.5 after:w-4.5 after:transition-all peer-checked:bg-indigo-600"></div>
            </label>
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
              {initialData ? "Save Changes" : "Create Price Plan"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

