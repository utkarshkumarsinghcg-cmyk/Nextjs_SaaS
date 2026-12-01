"use client";

import { useState, useEffect, useMemo } from "react";
import {
  Repeat,
  Plus,
  Search,
  Calendar,
  Play,
  Pause,
  Ban,
  ArrowUpDown,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  Clock,
  Loader2,
  AlertCircle,
} from "lucide-react";
import SubscriptionModal from "@/components/subscriptions/SubscriptionModal";
import ChangePlanModal from "@/components/subscriptions/ChangePlanModal";
import {
  SubscriptionItem,
  CreateSubscriptionInput,
  SubscriptionStatus,
} from "@/types/subscription";
import { CustomerItem } from "@/types/customer";
import { PriceItem } from "@/types/catalog";

export default function SubscriptionsPage() {
  const [subscriptions, setSubscriptions] = useState<SubscriptionItem[]>([]);
  const [customers, setCustomers] = useState<CustomerItem[]>([]);
  const [prices, setPrices] = useState<PriceItem[]>([]);

  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<"All" | SubscriptionStatus>("All");

  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [planChangeTarget, setPlanChangeTarget] = useState<SubscriptionItem | null>(null);

  const triggerSuccess = (msg: string) => {
    setSuccessMessage(msg);
    setTimeout(() => setSuccessMessage(null), 4000);
  };

  const fetchData = async () => {
    try {
      setLoading(true);
      setErrorMessage(null);

      const [resSubs, resCusts, resPrices] = await Promise.all([
        fetch("/api/subscriptions"),
        fetch("/api/customers"),
        fetch("/api/prices"),
      ]);

      const [jsonSubs, jsonCusts, jsonPrices] = await Promise.all([
        resSubs.json(),
        resCusts.json(),
        resPrices.json(),
      ]);

      if (jsonSubs.success && Array.isArray(jsonSubs.data)) {
        setSubscriptions(jsonSubs.data);
      } else {
        setErrorMessage(jsonSubs.error || "Failed to load subscriptions");
      }

      if (jsonCusts.success && Array.isArray(jsonCusts.data)) {
        setCustomers(jsonCusts.data);
      }

      if (jsonPrices.success && Array.isArray(jsonPrices.data)) {
        setPrices(jsonPrices.data);
      }
    } catch {
      setErrorMessage("Could not connect to database API.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const renderStatusBadge = (status: SubscriptionStatus) => {
    switch (status) {
      case "Active":
        return (
          <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-medium text-emerald-700 ring-1 ring-emerald-600/20">
            <CheckCircle2 className="h-3 w-3 text-emerald-600" />
            Active
          </span>
        );
      case "Paused":
        return (
          <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-0.5 text-[11px] font-medium text-amber-700 ring-1 ring-amber-600/20">
            <Clock className="h-3 w-3 text-amber-600" />
            Paused
          </span>
        );
      case "Past Due":
        return (
          <span className="inline-flex items-center gap-1 rounded-full bg-rose-50 px-2.5 py-0.5 text-[11px] font-medium text-rose-700 ring-1 ring-rose-600/20">
            <AlertTriangle className="h-3 w-3 text-rose-600" />
            Past Due
          </span>
        );
      case "Cancelled":
        return (
          <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-medium text-slate-600 ring-1 ring-slate-200">
            <XCircle className="h-3 w-3 text-slate-400" />
            Cancelled
          </span>
        );
    }
  };

  const filteredSubscriptions = useMemo(() => {
    return subscriptions.filter((sub) => {
      const matchesSearch =
        sub.customerName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        sub.customerEmail.toLowerCase().includes(searchQuery.toLowerCase()) ||
        sub.planName.toLowerCase().includes(searchQuery.toLowerCase());

      const matchesStatus =
        statusFilter === "All" ? true : sub.status === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [subscriptions, searchQuery, statusFilter]);

  const counts = useMemo(() => {
    return {
      active: subscriptions.filter((s) => s.status === "Active").length,
      paused: subscriptions.filter((s) => s.status === "Paused").length,
      pastDue: subscriptions.filter((s) => s.status === "Past Due").length,
      cancelled: subscriptions.filter((s) => s.status === "Cancelled").length,
    };
  }, [subscriptions]);

  const handleCreateSubscription = async (data: CreateSubscriptionInput) => {
    try {
      const res = await fetch("/api/subscriptions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      const json = await res.json();

      if (json.success) {
        triggerSuccess("Subscription created successfully!");
        fetchData();
      } else {
        alert(json.error || "Failed to create subscription");
      }
    } catch {
      alert("Network error: Could not create subscription");
    }
  };

  const handleTogglePause = async (sub: SubscriptionItem) => {
    const newStatus: SubscriptionStatus =
      sub.status === "Active" ? "Paused" : "Active";

    try {
      const res = await fetch("/api/subscriptions", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ _id: sub._id, status: newStatus }),
      });
      const json = await res.json();

      if (json.success) {
        setSubscriptions(
          subscriptions.map((s) =>
            s._id === sub._id ? { ...s, status: newStatus } : s
          )
        );
        triggerSuccess(
          `Subscription ${newStatus === "Paused" ? "paused" : "resumed"}!`
        );
      } else {
        alert(json.error || "Failed to update subscription status");
      }
    } catch {
      alert("Network error: Could not update subscription");
    }
  };

  const handleCancelSubscription = async (sub: SubscriptionItem) => {
    if (!confirm(`Cancel subscription for ${sub.customerName}?`)) return;

    try {
      const res = await fetch("/api/subscriptions", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ _id: sub._id, status: "Cancelled" }),
      });
      const json = await res.json();

      if (json.success) {
        setSubscriptions(
          subscriptions.map((s) =>
            s._id === sub._id ? { ...s, status: "Cancelled" } : s
          )
        );
        triggerSuccess(`Subscription for ${sub.customerName} cancelled.`);
      } else {
        alert(json.error || "Failed to cancel subscription");
      }
    } catch {
      alert("Network error: Could not cancel subscription");
    }
  };

  const handlePlanChange = async (subscriptionId: string, newPriceId: string) => {
    try {
      const res = await fetch("/api/subscriptions", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ _id: subscriptionId, priceId: newPriceId }),
      });
      const json = await res.json();

      if (json.success) {
        triggerSuccess("Subscription plan changed successfully!");
        fetchData();
      } else {
        alert(json.error || "Failed to change subscription plan");
      }
    } catch {
      alert("Network error: Could not change plan");
    }
  };

  return (
    <div className="space-y-6">
      {successMessage && (
        <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-semibold text-emerald-800 shadow-xs">
          <CheckCircle2 className="h-4 w-4 text-emerald-600" />
          <span>{successMessage}</span>
        </div>
      )}

      {errorMessage && (
        <div className="flex items-center justify-between rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs text-rose-800 shadow-xs">
          <div className="flex items-center gap-2">
            <AlertCircle className="h-4 w-4 text-rose-600" />
            <span>{errorMessage}</span>
          </div>
          <button
            type="button"
            onClick={fetchData}
            className="font-semibold underline hover:text-rose-900 ml-2"
          >
            Retry
          </button>
        </div>
      )}

      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            Subscriptions
          </h1>
          <p className="mt-1 text-xs sm:text-sm text-slate-500">
            Monitor client renewals, manage active recurring plans, and handle upgrades.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setIsCreateModalOpen(true)}
          className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-4 py-2 text-xs font-semibold text-white shadow-xs hover:bg-indigo-500 transition-colors"
        >
          <Plus className="h-4 w-4" />
          Create Subscription
        </button>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div className="rounded-xl border border-slate-200/80 bg-white p-4 shadow-xs">
          <span className="text-xs font-medium text-slate-500">Active</span>
          <div className="mt-2 text-2xl font-bold text-emerald-700">
            {counts.active}
          </div>
          <span className="text-[11px] text-slate-400">Auto-renewing</span>
        </div>

        <div className="rounded-xl border border-slate-200/80 bg-white p-4 shadow-xs">
          <span className="text-xs font-medium text-slate-500">Paused</span>
          <div className="mt-2 text-2xl font-bold text-amber-700">
            {counts.paused}
          </div>
          <span className="text-[11px] text-slate-400">Billing halted</span>
        </div>

        <div className="rounded-xl border border-slate-200/80 bg-white p-4 shadow-xs">
          <span className="text-xs font-medium text-slate-500">Past Due</span>
          <div className="mt-2 text-2xl font-bold text-rose-700">
            {counts.pastDue}
          </div>
          <span className="text-[11px] text-slate-400">Needs collection</span>
        </div>

        <div className="rounded-xl border border-slate-200/80 bg-white p-4 shadow-xs">
          <span className="text-xs font-medium text-slate-500">Cancelled</span>
          <div className="mt-2 text-2xl font-bold text-slate-700">
            {counts.cancelled}
          </div>
          <span className="text-[11px] text-slate-400">Churned</span>
        </div>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between rounded-xl border border-slate-200/80 bg-white p-4 shadow-xs">
        <div className="relative flex-1 max-w-md">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by customer, email, or plan..."
            className="h-9 w-full rounded-lg border border-slate-200 bg-slate-50/50 pl-9 pr-3 text-xs text-slate-900 placeholder-slate-400 outline-none transition focus:border-indigo-500 focus:bg-white focus:ring-1 focus:ring-indigo-500"
          />
        </div>

        <div className="flex rounded-lg bg-slate-100 p-1 text-xs font-medium text-slate-600 overflow-x-auto">
          {(["All", "Active", "Paused", "Past Due", "Cancelled"] as const).map(
            (status) => (
              <button
                key={status}
                type="button"
                onClick={() => setStatusFilter(status)}
                className={`rounded-md px-3 py-1 whitespace-nowrap transition-colors ${
                  statusFilter === status
                    ? "bg-white text-slate-900 shadow-2xs font-semibold"
                    : "hover:text-slate-900"
                }`}
              >
                {status}
              </button>
            )
          )}
        </div>
      </div>

      <div className="rounded-xl border border-slate-200/80 bg-white shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50/70 text-slate-500 font-semibold">
                <th className="py-3.5 px-5">Customer</th>
                <th className="py-3.5 px-5">Plan & Pricing</th>
                <th className="py-3.5 px-5">Start Date</th>
                <th className="py-3.5 px-5">Next Billing</th>
                <th className="py-3.5 px-5">Status</th>
                <th className="py-3.5 px-5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-slate-400">
                    <Loader2 className="mx-auto h-6 w-6 animate-spin text-indigo-600 mb-2" />
                    <p className="text-xs font-medium text-slate-500">
                      Loading subscriptions from database...
                    </p>
                  </td>
                </tr>
              ) : filteredSubscriptions.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-slate-400">
                    <Repeat className="mx-auto h-8 w-8 text-slate-300 mb-2" />
                    <p className="text-sm font-medium text-slate-600">
                      No subscriptions found
                    </p>
                    <p className="text-xs text-slate-400 mt-1">
                      {searchQuery
                        ? "Try clearing your search query"
                        : "Click 'Create Subscription' above to enroll a customer."}
                    </p>
                  </td>
                </tr>
              ) : (
                filteredSubscriptions.map((sub) => (
                  <tr
                    key={sub._id}
                    className="hover:bg-slate-50/70 transition-colors"
                  >
                    <td className="py-4 px-5">
                      <div className="flex items-center gap-3">
                        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-indigo-50 font-bold text-indigo-700">
                          {sub.customerName.substring(0, 2).toUpperCase()}
                        </div>
                        <div>
                          <div className="font-semibold text-slate-900">
                            {sub.customerName}
                          </div>
                          <span className="text-[11px] text-slate-400">
                            {sub.customerEmail}
                          </span>
                        </div>
                      </div>
                    </td>

                    <td className="py-4 px-5">
                      <div className="font-semibold text-slate-900">
                        {sub.planName}
                      </div>
                      <div className="text-slate-500 text-[11px] flex items-center gap-1 mt-0.5">
                        <span className="font-bold text-slate-700">
                          ₹{sub.amount.toLocaleString("en-IN")}
                        </span>
                        <span>/{sub.billingInterval}</span>
                      </div>
                    </td>

                    <td className="py-4 px-5 text-slate-600">
                      <div className="flex items-center gap-1.5">
                        <Calendar className="h-3.5 w-3.5 text-slate-400" />
                        <span>{sub.startDate}</span>
                      </div>
                    </td>

                    <td className="py-4 px-5 text-slate-700 font-medium">
                      <div className="flex items-center gap-1.5">
                        <Calendar className="h-3.5 w-3.5 text-indigo-500" />
                        <span>{sub.nextBillingDate}</span>
                      </div>
                    </td>

                    <td className="py-4 px-5">
                      {renderStatusBadge(sub.status)}
                    </td>

                    <td className="py-4 px-5 text-right">
                      <div className="flex items-center justify-end gap-1">
                        <button
                          type="button"
                          onClick={() => setPlanChangeTarget(sub)}
                          className="rounded-lg p-1.5 text-slate-500 hover:bg-indigo-50 hover:text-indigo-600 transition-colors"
                          title="Upgrade / Downgrade Plan"
                        >
                          <ArrowUpDown className="h-4 w-4" />
                        </button>

                        {sub.status !== "Cancelled" && (
                          <button
                            type="button"
                            onClick={() => handleTogglePause(sub)}
                            className={`rounded-lg p-1.5 transition-colors ${
                              sub.status === "Paused"
                                ? "text-emerald-600 hover:bg-emerald-50"
                                : "text-amber-600 hover:bg-amber-50"
                            }`}
                            title={
                              sub.status === "Paused"
                                ? "Resume Subscription"
                                : "Pause Subscription"
                            }
                          >
                            {sub.status === "Paused" ? (
                              <Play className="h-4 w-4" />
                            ) : (
                              <Pause className="h-4 w-4" />
                            )}
                          </button>
                        )}

                        {sub.status !== "Cancelled" && (
                          <button
                            type="button"
                            onClick={() => handleCancelSubscription(sub)}
                            className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600 transition-colors"
                            title="Cancel Subscription"
                          >
                            <Ban className="h-4 w-4" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        <div className="flex items-center justify-between border-t border-slate-100 px-5 py-3 text-xs text-slate-500">
          <span>
            Total Subscriptions: <strong className="font-semibold text-slate-700">{filteredSubscriptions.length}</strong>
          </span>
          <span className="text-[11px] text-slate-400">
            Backed by MongoDB Subscription Collection
          </span>
        </div>
      </div>

      <SubscriptionModal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        onSubmit={handleCreateSubscription}
        customers={customers}
        prices={prices}
      />

      <ChangePlanModal
        subscription={planChangeTarget}
        isOpen={!!planChangeTarget}
        onClose={() => setPlanChangeTarget(null)}
        onPlanChange={handlePlanChange}
        prices={prices}
      />
    </div>
  );
}
