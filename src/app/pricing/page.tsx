"use client";

import { useState, useEffect, useMemo } from "react";
import Link from "next/link";
import {
  Tag,
  Plus,
  Search,
  Edit,
  Trash2,
  Package,
  Calendar,
  CheckCircle2,
  XCircle,
  Repeat,
  Loader2,
  AlertCircle,
} from "lucide-react";
import PriceModal from "@/components/catalog/PriceModal";
import { PriceItem, PriceFormData, ProductItem, BillingInterval } from "@/types/catalog";

export default function PricingPage() {
  const [prices, setPrices] = useState<PriceItem[]>([]);
  const [products, setProducts] = useState<ProductItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const [searchQuery, setSearchQuery] = useState("");
  const [intervalFilter, setIntervalFilter] = useState<"All" | BillingInterval>("All");
  const [statusFilter, setStatusFilter] = useState<"All" | "Active" | "Disabled">("All");

  const [isPriceModalOpen, setIsPriceModalOpen] = useState(false);
  const [editingPrice, setEditingPrice] = useState<PriceItem | null>(null);

  const triggerSuccess = (msg: string) => {
    setSuccessMessage(msg);
    setTimeout(() => setSuccessMessage(null), 4000);
  };

  const fetchData = async () => {
    try {
      setLoading(true);
      setErrorMessage(null);

      const [resPrices, resProducts] = await Promise.all([
        fetch("/api/prices"),
        fetch("/api/products"),
      ]);

      const [jsonPrices, jsonProducts] = await Promise.all([
        resPrices.json(),
        resProducts.json(),
      ]);

      if (jsonPrices.success && Array.isArray(jsonPrices.data)) {
        setPrices(
          jsonPrices.data.map((p: any) => ({
            ...p,
            createdAt: p.createdAt
              ? new Date(p.createdAt).toLocaleDateString("en-US", {
                  month: "short",
                  day: "2-digit",
                  year: "numeric",
                })
              : "Recently",
          }))
        );
      } else {
        setErrorMessage(jsonPrices.error || "Failed to load pricing plans");
      }

      if (jsonProducts.success && Array.isArray(jsonProducts.data)) {
        setProducts(jsonProducts.data);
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

  const filteredPrices = useMemo(() => {
    return prices.filter((price) => {
      const matchesSearch = (price.productName || "")
        .toLowerCase()
        .includes(searchQuery.toLowerCase());

      const matchesInterval =
        intervalFilter === "All" ? true : price.billingInterval === intervalFilter;

      const matchesStatus =
        statusFilter === "All"
          ? true
          : statusFilter === "Active"
          ? price.active
          : !price.active;

      return matchesSearch && matchesInterval && matchesStatus;
    });
  }, [prices, searchQuery, intervalFilter, statusFilter]);

  const handleCreatePrice = async (data: PriceFormData) => {
    try {
      const res = await fetch("/api/prices", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      const json = await res.json();

      if (json.success && json.data) {
        const parentProd = products.find((p) => p._id === data.product);
        const newPrice: PriceItem = {
          _id: json.data._id,
          ...data,
          productName: parentProd ? parentProd.name : "Custom Product",
          createdAt: new Date().toLocaleDateString("en-US", {
            month: "short",
            day: "2-digit",
            year: "numeric",
          }),
        };
        setPrices([newPrice, ...prices]);
        triggerSuccess("New pricing plan created successfully!");
      } else {
        alert(json.error || "Failed to create pricing plan");
      }
    } catch {
      alert("Network error: Could not create price plan");
    }
  };

  const handleUpdatePrice = async (data: PriceFormData) => {
    if (!editingPrice) return;
    try {
      const res = await fetch("/api/prices", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ _id: editingPrice._id, ...data }),
      });
      const json = await res.json();

      if (json.success) {
        const parentProd = products.find((p) => p._id === data.product);
        setPrices(
          prices.map((p) =>
            p._id === editingPrice._id
              ? {
                  ...p,
                  ...data,
                  productName: parentProd ? parentProd.name : p.productName,
                }
              : p
          )
        );
        triggerSuccess("Pricing plan updated!");
      } else {
        alert(json.error || "Failed to update pricing plan");
      }
    } catch {
      alert("Network error: Could not update price plan");
    } finally {
      setEditingPrice(null);
    }
  };

  const handleToggleStatus = async (id: string, currentActive: boolean) => {
    try {
      const res = await fetch("/api/prices", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ _id: id, active: !currentActive }),
      });
      const json = await res.json();

      if (json.success) {
        setPrices(
          prices.map((p) => (p._id === id ? { ...p, active: !p.active } : p))
        );
      }
    } catch {
      alert("Network error: Could not toggle status");
    }
  };

  const handleDeletePrice = async (id: string) => {
    if (confirm("Are you sure you want to remove this pricing plan?")) {
      try {
        const res = await fetch(`/api/prices?id=${id}`, {
          method: "DELETE",
        });
        const json = await res.json();

        if (json.success) {
          setPrices(prices.filter((p) => p._id !== id));
          triggerSuccess("Pricing plan deleted.");
        } else {
          alert(json.error || "Failed to delete pricing plan");
        }
      } catch {
        alert("Network error: Could not delete price plan");
      }
    }
  };

  const formatCurrency = (amount: number, currency: string) => {
    const symbol = currency === "INR" ? "₹" : currency === "USD" ? "$" : currency === "EUR" ? "€" : "£";
    return `${symbol}${amount.toLocaleString("en-IN")}`;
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
            Pricing Plans
          </h1>
          <p className="mt-1 text-xs sm:text-sm text-slate-500">
            Configure monthly, yearly, and one-time billing rates for your products.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Link
            href="/products"
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 shadow-2xs hover:bg-slate-50 transition-colors"
          >
            <Package className="h-3.5 w-3.5 text-slate-500" />
            Manage Products
          </Link>
          <button
            type="button"
            onClick={() => {
              setEditingPrice(null);
              setIsPriceModalOpen(true);
            }}
            className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-4 py-2 text-xs font-semibold text-white shadow-xs hover:bg-indigo-500 transition-colors"
          >
            <Plus className="h-4 w-4" />
            Add Price Plan
          </button>
        </div>
      </div>

      {!loading && prices.length > 0 && (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {prices.slice(0, 3).map((price) => (
            <div
              key={price._id}
              className="rounded-xl border border-slate-200/80 bg-white p-5 shadow-xs transition hover:shadow-sm"
            >
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center rounded-md bg-indigo-50 px-2.5 py-1 text-xs font-semibold text-indigo-700 capitalize">
                  {price.billingInterval}
                </span>
                <span
                  className={`inline-flex items-center rounded-full px-2 py-0.5 text-[10px] font-medium ${
                    price.active
                      ? "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-600/20"
                      : "bg-slate-100 text-slate-500"
                  }`}
                >
                  {price.active ? "Active" : "Disabled"}
                </span>
              </div>

              <h3 className="text-base font-bold text-slate-900 mt-3 truncate">
                {price.productName}
              </h3>

              <div className="mt-3 flex items-baseline gap-1">
                <span className="text-3xl font-extrabold tracking-tight text-slate-900">
                  {formatCurrency(price.amount, price.currency)}
                </span>
                <span className="text-xs text-slate-500">
                  {price.billingInterval === "one-time"
                    ? "single payment"
                    : `/${price.billingInterval === "monthly" ? "mo" : "yr"}`}
                </span>
              </div>

              <div className="mt-4 pt-4 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
                <span className="font-mono text-[11px] text-slate-400">
                  {price._id}
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setEditingPrice(price);
                    setIsPriceModalOpen(true);
                  }}
                  className="font-semibold text-indigo-600 hover:text-indigo-500"
                >
                  Edit Plan
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between rounded-xl border border-slate-200/80 bg-white p-4 shadow-xs">
        <div className="relative flex-1 max-w-md">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by product name..."
            className="h-9 w-full rounded-lg border border-slate-200 bg-slate-50/50 pl-9 pr-3 text-xs text-slate-900 placeholder-slate-400 outline-none transition focus:border-indigo-500 focus:bg-white focus:ring-1 focus:ring-indigo-500"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex rounded-lg bg-slate-100 p-1 text-xs font-medium text-slate-600">
            {(["All", "monthly", "yearly", "one-time"] as const).map(
              (interval) => (
                <button
                  key={interval}
                  type="button"
                  onClick={() => setIntervalFilter(interval)}
                  className={`rounded-md px-3 py-1 capitalize transition-colors ${
                    intervalFilter === interval
                      ? "bg-white text-slate-900 shadow-2xs font-semibold"
                      : "hover:text-slate-900"
                  }`}
                >
                  {interval}
                </button>
              )
            )}
          </div>

          <div className="flex rounded-lg bg-slate-100 p-1 text-xs font-medium text-slate-600">
            {(["All", "Active", "Disabled"] as const).map((status) => (
              <button
                key={status}
                type="button"
                onClick={() => setStatusFilter(status)}
                className={`rounded-md px-2.5 py-1 transition-colors ${
                  statusFilter === status
                    ? "bg-white text-slate-900 shadow-2xs font-semibold"
                    : "hover:text-slate-900"
                }`}
              >
                {status}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="rounded-xl border border-slate-200/80 bg-white shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50/70 text-slate-500 font-semibold">
                <th className="py-3.5 px-5">Plan / Product</th>
                <th className="py-3.5 px-5">Interval</th>
                <th className="py-3.5 px-5">Amount</th>
                <th className="py-3.5 px-5">Status</th>
                <th className="py-3.5 px-5">Created</th>
                <th className="py-3.5 px-5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-slate-400">
                    <Loader2 className="mx-auto h-6 w-6 animate-spin text-indigo-600 mb-2" />
                    <p className="text-xs font-medium text-slate-500">
                      Loading pricing plans...
                    </p>
                  </td>
                </tr>
              ) : filteredPrices.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-slate-400">
                    <Tag className="mx-auto h-8 w-8 text-slate-300 mb-2" />
                    <p className="text-sm font-medium text-slate-600">
                      No pricing plans found
                    </p>
                    <p className="text-xs text-slate-400 mt-1">
                      {searchQuery
                        ? "Try clearing your search query"
                        : "Click 'Add Price Plan' to attach rates to your products."}
                    </p>
                  </td>
                </tr>
              ) : (
                filteredPrices.map((price) => (
                  <tr
                    key={price._id}
                    className="hover:bg-slate-50/70 transition-colors"
                  >
                    <td className="py-4 px-5">
                      <div className="font-semibold text-slate-900">
                        {price.productName}
                      </div>
                      <span className="text-[11px] text-slate-400 font-mono">
                        {price._id}
                      </span>
                    </td>

                    <td className="py-4 px-5">
                      <span className="inline-flex items-center gap-1 rounded-md bg-slate-100 px-2.5 py-1 text-[11px] font-medium text-slate-700 capitalize">
                        <Repeat className="h-3 w-3 text-slate-400" />
                        {price.billingInterval}
                      </span>
                    </td>

                    <td className="py-4 px-5">
                      <div className="font-bold text-slate-900 text-sm">
                        {formatCurrency(price.amount, price.currency)}
                      </div>
                      <span className="text-[11px] text-slate-400">
                        {price.currency}
                      </span>
                    </td>

                    <td className="py-4 px-5">
                      <button
                        type="button"
                        onClick={() => handleToggleStatus(price._id, price.active)}
                        className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] font-medium transition-colors ${
                          price.active
                            ? "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-600/20 hover:bg-emerald-100"
                            : "bg-slate-100 text-slate-600 ring-1 ring-slate-200 hover:bg-slate-200"
                        }`}
                        title="Click to toggle status"
                      >
                        {price.active ? (
                          <>
                            <CheckCircle2 className="h-3 w-3 text-emerald-600" />
                            <span>Active</span>
                          </>
                        ) : (
                          <>
                            <XCircle className="h-3 w-3 text-slate-500" />
                            <span>Disabled</span>
                          </>
                        )}
                      </button>
                    </td>

                    <td className="py-4 px-5 text-slate-500">
                      <div className="flex items-center gap-1.5">
                        <Calendar className="h-3.5 w-3.5 text-slate-400" />
                        <span>{price.createdAt}</span>
                      </div>
                    </td>

                    <td className="py-4 px-5 text-right">
                      <div className="flex items-center justify-end gap-1">
                        <button
                          type="button"
                          onClick={() => {
                            setEditingPrice(price);
                            setIsPriceModalOpen(true);
                          }}
                          className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-indigo-600"
                          title="Edit Pricing Plan"
                        >
                          <Edit className="h-4 w-4" />
                        </button>

                        <button
                          type="button"
                          onClick={() => handleDeletePrice(price._id)}
                          className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                          title="Delete Pricing Plan"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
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
            Total: <strong className="font-semibold text-slate-700">{filteredPrices.length}</strong> pricing plans
          </span>
          <span className="text-[11px] text-slate-400">
            Backed by MongoDB Price Collection
          </span>
        </div>
      </div>

      <PriceModal
        isOpen={isPriceModalOpen}
        onClose={() => {
          setIsPriceModalOpen(false);
          setEditingPrice(null);
        }}
        onSubmit={editingPrice ? handleUpdatePrice : handleCreatePrice}
        products={products}
        initialData={editingPrice}
      />
    </div>
  );
}
