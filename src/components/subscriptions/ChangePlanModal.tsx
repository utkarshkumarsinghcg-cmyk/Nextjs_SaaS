"use client";

import { useState } from "react";
import { X, ArrowUpRight, ArrowDownRight } from "lucide-react";
import { SubscriptionItem } from "@/types/subscription";
import { PriceItem } from "@/types/catalog";

interface ChangePlanModalProps {
  subscription: SubscriptionItem | null;
  isOpen: boolean;
  onClose: () => void;
  onPlanChange: (subscriptionId: string, newPriceId: string) => void;
  prices: PriceItem[];
}

export default function ChangePlanModal({
  subscription,
  isOpen,
  onClose,
  onPlanChange,
  prices,
}: ChangePlanModalProps) {
  const [selectedPriceId, setSelectedPriceId] = useState<string>("");

  if (!isOpen || !subscription) return null;

  const currentPriceId = subscription.priceId;
  const targetPriceId = selectedPriceId || currentPriceId;
  const targetPrice = prices.find((p) => p._id === targetPriceId);

  const priceDiff = targetPrice ? targetPrice.amount - subscription.amount : 0;
  const isUpgrade = priceDiff > 0;
  const isDowngrade = priceDiff < 0;

  const handleConfirm = () => {
    if (targetPriceId && targetPriceId !== currentPriceId) {
      onPlanChange(subscription._id, targetPriceId);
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
              Upgrade / Downgrade Plan
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Change subscription pricing tier for {subscription.customerName}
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

        <div className="mt-5 space-y-4">
          <div className="rounded-xl border border-slate-100 bg-slate-50/70 p-4">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
              Current Plan
            </span>
            <div className="mt-1 flex items-baseline justify-between">
              <span className="text-sm font-bold text-slate-900">
                {subscription.planName}
              </span>
              <span className="text-sm font-bold text-slate-900">
                ₹{subscription.amount.toLocaleString("en-IN")}{" "}
                <span className="text-xs font-normal text-slate-500">
                  /{subscription.billingInterval}
                </span>
              </span>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Select New Pricing Plan
            </label>
            <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
              {prices
                .filter((p) => p.active)
                .map((plan) => {
                  const isSelected = plan._id === targetPriceId;
                  const isCurrent = plan._id === currentPriceId;
                  return (
                    <div
                      key={plan._id}
                      onClick={() => setSelectedPriceId(plan._id)}
                      className={`cursor-pointer rounded-xl border p-3 text-xs transition-all flex items-center justify-between ${
                        isSelected
                          ? "border-indigo-600 bg-indigo-50/60 ring-1 ring-indigo-600"
                          : "border-slate-200 hover:border-slate-300 hover:bg-slate-50/60"
                      }`}
                    >
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-semibold text-slate-900">
                            {plan.productName || "Product"}
                          </span>
                          {isCurrent && (
                            <span className="rounded-md bg-slate-200 px-1.5 py-0.2 text-[10px] text-slate-600 font-medium">
                              Current
                            </span>
                          )}
                        </div>
                        <span className="text-[11px] text-slate-500 capitalize">
                          {plan.billingInterval} billing
                        </span>
                      </div>

                      <div className="text-right">
                        <span className="font-bold text-slate-900 text-sm">
                          ₹{plan.amount.toLocaleString("en-IN")}
                        </span>
                      </div>
                    </div>
                  );
                })}
            </div>
          </div>

          {targetPrice && targetPrice._id !== currentPriceId && (
            <div
              className={`rounded-xl p-3 text-xs flex items-center gap-2.5 ${
                isUpgrade
                  ? "bg-emerald-50 text-emerald-800 border border-emerald-200"
                  : isDowngrade
                  ? "bg-amber-50 text-amber-800 border border-amber-200"
                  : "bg-slate-50 text-slate-700"
              }`}
            >
              {isUpgrade ? (
                <ArrowUpRight className="h-4 w-4 text-emerald-600 shrink-0" />
              ) : (
                <ArrowDownRight className="h-4 w-4 text-amber-600 shrink-0" />
              )}
              <div>
                <span className="font-semibold">
                  {isUpgrade ? "Plan Upgrade: " : "Plan Downgrade: "}
                </span>
                <span>
                  Price will change from ₹
                  {subscription.amount.toLocaleString("en-IN")} to ₹
                  {targetPrice.amount.toLocaleString("en-IN")} (
                  {priceDiff > 0 ? `+₹${priceDiff.toLocaleString("en-IN")}` : `-₹${Math.abs(priceDiff).toLocaleString("en-IN")}`}
                  ) on next renewal.
                </span>
              </div>
            </div>
          )}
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
            type="button"
            disabled={!targetPriceId || targetPriceId === currentPriceId}
            onClick={handleConfirm}
            className="rounded-lg bg-indigo-600 px-4 py-2 text-xs font-semibold text-white shadow-xs hover:bg-indigo-500 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Confirm Plan Change
          </button>
        </div>
      </div>
    </div>
  );
}

