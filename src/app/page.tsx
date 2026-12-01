"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import {
  IndianRupee,
  Repeat,
  Users,
  AlertCircle,
  TrendingUp,
  Plus,
} from "lucide-react";
import RevenueChart from "@/components/dashboard/RevenueChart";
import UpcomingRenewals from "@/components/dashboard/UpcomingRenewals";
import RecentInvoicesList from "@/components/dashboard/RecentInvoicesList";
import {
  DashboardStats,
  RevenueTrendItem,
  UpcomingRenewal,
  RecentInvoiceItem,
} from "@/types/dashboard";

const defaultStats: DashboardStats = {
  totalRevenue: 0,
  revenueGrowth: 0,
  mrr: 0,
  mrrGrowth: 0,
  activeSubscriptions: 0,
  subscriptionGrowth: 0,
  pendingInvoices: 0,
  pendingInvoicesAmount: 0,
};

export default function DashboardPage() {
  const [stats, setStats] = useState<DashboardStats>(defaultStats);
  const [revenueTrends, setRevenueTrends] = useState<RevenueTrendItem[]>([]);
  const [upcomingRenewals, setUpcomingRenewals] = useState<UpcomingRenewal[]>([]);
  const [recentInvoices, setRecentInvoices] = useState<RecentInvoiceItem[]>([]);

  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      setErrorMessage(null);
      const res = await fetch("/api/dashboard");
      const json = await res.json();

      if (json.success && json.data) {
        setStats(json.data.stats || defaultStats);
        setRevenueTrends(json.data.revenueTrends || []);
        setUpcomingRenewals(json.data.upcomingRenewals || []);
        setRecentInvoices(json.data.recentInvoices || []);
      } else {
        setErrorMessage(json.error || "Failed to load dashboard metrics");
      }
    } catch {
      setErrorMessage("Could not connect to dashboard database API.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  return (
    <div className="space-y-8">
      {errorMessage && (
        <div className="flex items-center justify-between rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs text-rose-800 shadow-xs">
          <div className="flex items-center gap-2">
            <AlertCircle className="h-4 w-4 text-rose-600" />
            <span>{errorMessage}</span>
          </div>
          <button
            type="button"
            onClick={fetchDashboardData}
            className="font-semibold underline hover:text-rose-900 ml-2"
          >
            Retry
          </button>
        </div>
      )}

      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            Billing Overview
          </h1>
          <p className="mt-1 text-xs sm:text-sm text-slate-500">
            Real-time MongoDB subscription metrics, cashflow, and upcoming renewals.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Link
            href="/customers"
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 shadow-2xs hover:bg-slate-50 transition-colors"
          >
            <Plus className="h-3.5 w-3.5 text-slate-500" />
            Add Customer
          </Link>
          <Link
            href="/invoices"
            className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3.5 py-2 text-xs font-semibold text-white shadow-xs hover:bg-indigo-500 transition-colors"
          >
            <Plus className="h-3.5 w-3.5 text-indigo-100" />
            Create Invoice
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl border border-slate-200/80 bg-white p-5 shadow-xs transition hover:shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500">
              Total Revenue
            </span>
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600">
              <IndianRupee className="h-4 w-4" />
            </span>
          </div>
          <div className="mt-4">
            <div className="text-2xl font-bold tracking-tight text-slate-900">
              {loading ? (
                <div className="h-8 w-24 bg-slate-100 animate-pulse rounded" />
              ) : (
                `₹${stats.totalRevenue.toLocaleString("en-IN")}`
              )}
            </div>
            <div className="mt-1.5 flex items-center gap-1 text-xs font-medium text-emerald-600">
              <TrendingUp className="h-3.5 w-3.5" />
              <span>+{stats.revenueGrowth}% all time</span>
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-slate-200/80 bg-white p-5 shadow-xs transition hover:shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500">
              Monthly Recurring (MRR)
            </span>
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600">
              <Repeat className="h-4 w-4" />
            </span>
          </div>
          <div className="mt-4">
            <div className="text-2xl font-bold tracking-tight text-slate-900">
              {loading ? (
                <div className="h-8 w-24 bg-slate-100 animate-pulse rounded" />
              ) : (
                `₹${stats.mrr.toLocaleString("en-IN")}`
              )}
            </div>
            <div className="mt-1.5 flex items-center gap-1 text-xs font-medium text-emerald-600">
              <TrendingUp className="h-3.5 w-3.5" />
              <span>+{stats.mrrGrowth}% active growth</span>
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-slate-200/80 bg-white p-5 shadow-xs transition hover:shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500">
              Active Subscriptions
            </span>
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-50 text-blue-600">
              <Users className="h-4 w-4" />
            </span>
          </div>
          <div className="mt-4">
            <div className="text-2xl font-bold tracking-tight text-slate-900">
              {loading ? (
                <div className="h-8 w-12 bg-slate-100 animate-pulse rounded" />
              ) : (
                stats.activeSubscriptions
              )}
            </div>
            <div className="mt-1.5 text-xs text-slate-500">
              Across all recurring pricing tiers
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-slate-200/80 bg-white p-5 shadow-xs transition hover:shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500">
              Pending Invoices
            </span>
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-amber-50 text-amber-600">
              <AlertCircle className="h-4 w-4" />
            </span>
          </div>
          <div className="mt-4">
            <div className="text-2xl font-bold tracking-tight text-slate-900">
              {loading ? (
                <div className="h-8 w-12 bg-slate-100 animate-pulse rounded" />
              ) : (
                stats.pendingInvoices
              )}
            </div>
            <div className="mt-1.5 text-xs font-medium text-amber-600">
              ₹{stats.pendingInvoicesAmount.toLocaleString("en-IN")} pending
              collection
            </div>
          </div>
        </div>
      </div>

      <div className="rounded-xl border border-slate-200/80 bg-white p-6 shadow-xs">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between mb-6">
          <div>
            <h2 className="text-base font-semibold text-slate-900">
              Revenue & MRR Growth
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Performance analysis over the past 6 months
            </p>
          </div>

          <div className="flex items-center gap-4 text-xs font-medium">
            <div className="flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-indigo-600" />
              <span className="text-slate-600">Total Revenue</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-emerald-600" />
              <span className="text-slate-600">MRR</span>
            </div>
          </div>
        </div>

        <RevenueChart
          data={
            revenueTrends.length > 0
              ? revenueTrends
              : [
                  { month: "Jun", revenue: 0, mrr: 0 },
                  { month: "Jul", revenue: 0, mrr: 0 },
                  { month: "Aug", revenue: 0, mrr: 0 },
                  { month: "Sep", revenue: 0, mrr: 0 },
                  { month: "Oct", revenue: 0, mrr: 0 },
                  { month: "Nov", revenue: 0, mrr: 0 },
                ]
          }
        />
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <UpcomingRenewals renewals={upcomingRenewals} />
        <RecentInvoicesList invoices={recentInvoices} />
      </div>
    </div>
  );
}
