"use client";

import { useState, useEffect, useMemo } from "react";
import Link from "next/link";
import {
  CreditCard,
  Plus,
  Search,
  Calendar,
  CheckCircle2,
  Clock,
  XCircle,
  Smartphone,
  Building2,
  Banknote,
  FileText,
  Loader2,
  AlertCircle,
  Trash2,
} from "lucide-react";
import RecordPaymentModal from "@/components/payments/RecordPaymentModal";
import { PaymentItem, RecordPaymentInput, PaymentMethod, PaymentStatus } from "@/types/payment";

export default function PaymentsPage() {
  const [payments, setPayments] = useState<PaymentItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<"All" | PaymentStatus>("All");
  const [methodFilter, setMethodFilter] = useState<"All" | PaymentMethod>("All");

  const [isRecordModalOpen, setIsRecordModalOpen] = useState(false);

  const triggerSuccess = (msg: string) => {
    setSuccessMessage(msg);
    setTimeout(() => setSuccessMessage(null), 4000);
  };

  const fetchPayments = async () => {
    try {
      setLoading(true);
      setErrorMessage(null);
      const res = await fetch("/api/payments");
      const json = await res.json();

      if (json.success && Array.isArray(json.data)) {
        setPayments(json.data);
      } else {
        setErrorMessage(json.error || "Failed to load payment records");
      }
    } catch {
      setErrorMessage("Could not connect to database API.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPayments();
  }, []);

  const renderStatusBadge = (status: PaymentStatus) => {
    switch (status) {
      case "Successful":
        return (
          <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-medium text-emerald-700 ring-1 ring-emerald-600/20">
            <CheckCircle2 className="h-3 w-3 text-emerald-600" />
            Successful
          </span>
        );
      case "Pending":
        return (
          <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-0.5 text-[11px] font-medium text-amber-700 ring-1 ring-amber-600/20">
            <Clock className="h-3 w-3 text-amber-600" />
            Pending
          </span>
        );
      case "Failed":
        return (
          <span className="inline-flex items-center gap-1 rounded-full bg-rose-50 px-2.5 py-0.5 text-[11px] font-medium text-rose-700 ring-1 ring-rose-600/20">
            <XCircle className="h-3 w-3 text-rose-600" />
            Failed
          </span>
        );
    }
  };

  const renderMethodBadge = (method: PaymentMethod) => {
    switch (method) {
      case "UPI":
        return (
          <div className="flex items-center gap-1.5 font-medium text-slate-800">
            <Smartphone className="h-3.5 w-3.5 text-indigo-600" />
            <span>UPI</span>
          </div>
        );
      case "Card":
        return (
          <div className="flex items-center gap-1.5 font-medium text-slate-800">
            <CreditCard className="h-3.5 w-3.5 text-blue-600" />
            <span>Card (Simulated)</span>
          </div>
        );
      case "Bank Transfer":
        return (
          <div className="flex items-center gap-1.5 font-medium text-slate-800">
            <Building2 className="h-3.5 w-3.5 text-amber-600" />
            <span>Bank Transfer</span>
          </div>
        );
      case "Cash":
        return (
          <div className="flex items-center gap-1.5 font-medium text-slate-800">
            <Banknote className="h-3.5 w-3.5 text-emerald-600" />
            <span>Cash</span>
          </div>
        );
    }
  };

  const filteredPayments = useMemo(() => {
    return payments.filter((pay) => {
      const matchesSearch =
        pay.paymentId.toLowerCase().includes(searchQuery.toLowerCase()) ||
        pay.invoiceNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
        pay.customerName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        pay.referenceId.toLowerCase().includes(searchQuery.toLowerCase());

      const matchesStatus =
        statusFilter === "All" ? true : pay.status === statusFilter;

      const matchesMethod =
        methodFilter === "All" ? true : pay.method === methodFilter;

      return matchesSearch && matchesStatus && matchesMethod;
    });
  }, [payments, searchQuery, statusFilter, methodFilter]);

  const stats = useMemo(() => {
    const successfulAmount = payments
      .filter((p) => p.status === "Successful")
      .reduce((acc, p) => acc + p.amount, 0);

    const pendingAmount = payments
      .filter((p) => p.status === "Pending")
      .reduce((acc, p) => acc + p.amount, 0);

    const failedCount = payments.filter((p) => p.status === "Failed").length;

    return {
      totalCollected: successfulAmount,
      pendingClearance: pendingAmount,
      failedAttempts: failedCount,
      totalCount: payments.length,
    };
  }, [payments]);

  const handleRecordPayment = async (data: RecordPaymentInput) => {
    try {
      const res = await fetch("/api/payments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      const json = await res.json();

      if (json.success) {
        triggerSuccess(`Payment of ₹${data.amount.toLocaleString("en-IN")} recorded!`);
        fetchPayments();
      } else {
        alert(json.error || "Failed to record payment");
      }
    } catch {
      alert("Network error: Could not record payment");
    }
  };

  const handleDeletePayment = async (id: string, ref: string) => {
    if (!confirm(`Are you sure you want to delete payment ${ref}?`)) return;

    try {
      const res = await fetch(`/api/payments?id=${id}`, {
        method: "DELETE",
      });
      const json = await res.json();

      if (json.success) {
        setPayments(payments.filter((p) => p._id !== id));
        triggerSuccess(`Payment ${ref} deleted.`);
      } else {
        alert(json.error || "Failed to delete payment");
      }
    } catch {
      alert("Network error: Could not delete payment");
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
            onClick={fetchPayments}
            className="font-semibold underline hover:text-rose-900 ml-2"
          >
            Retry
          </button>
        </div>
      )}

      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
              Payment Records
            </h1>
            <span className="rounded-md bg-indigo-50 px-2 py-0.5 text-[11px] font-semibold text-indigo-700 ring-1 ring-indigo-600/20">
              Sandbox
            </span>
          </div>
          <p className="mt-1 text-xs sm:text-sm text-slate-500">
            Track customer transactions, reconciliation history, and settlement statuses.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setIsRecordModalOpen(true)}
          className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-4 py-2 text-xs font-semibold text-white shadow-xs hover:bg-indigo-500 transition-colors"
        >
          <Plus className="h-4 w-4" />
          Record Payment
        </button>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div className="rounded-xl border border-slate-200/80 bg-white p-4 shadow-xs">
          <span className="text-xs font-medium text-slate-500">
            Total Collected
          </span>
          <div className="mt-2 text-xl sm:text-2xl font-bold text-emerald-700">
            ₹{stats.totalCollected.toLocaleString("en-IN")}
          </div>
          <span className="text-[11px] text-slate-400">Successful payments</span>
        </div>

        <div className="rounded-xl border border-slate-200/80 bg-white p-4 shadow-xs">
          <span className="text-xs font-medium text-slate-500">
            Pending Clearance
          </span>
          <div className="mt-2 text-xl sm:text-2xl font-bold text-amber-700">
            ₹{stats.pendingClearance.toLocaleString("en-IN")}
          </div>
          <span className="text-[11px] text-slate-400">In settlement queue</span>
        </div>

        <div className="rounded-xl border border-slate-200/80 bg-white p-4 shadow-xs">
          <span className="text-xs font-medium text-slate-500">
            Failed Attempts
          </span>
          <div className="mt-2 text-xl sm:text-2xl font-bold text-rose-700">
            {stats.failedAttempts}
          </div>
          <span className="text-[11px] text-slate-400">Requires retry</span>
        </div>

        <div className="rounded-xl border border-slate-200/80 bg-white p-4 shadow-xs">
          <span className="text-xs font-medium text-slate-500">
            Total Records
          </span>
          <div className="mt-2 text-xl sm:text-2xl font-bold text-slate-900">
            {stats.totalCount}
          </div>
          <span className="text-[11px] text-slate-400">Logged transactions</span>
        </div>
      </div>

      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between rounded-xl border border-slate-200/80 bg-white p-4 shadow-xs">
        <div className="relative flex-1 max-w-md">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by Invoice, Payment ID, Customer, or Ref..."
            className="h-9 w-full rounded-lg border border-slate-200 bg-slate-50/50 pl-9 pr-3 text-xs text-slate-900 placeholder-slate-400 outline-none transition focus:border-indigo-500 focus:bg-white focus:ring-1 focus:ring-indigo-500"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex rounded-lg bg-slate-100 p-1 text-xs font-medium text-slate-600">
            {(["All", "Successful", "Pending", "Failed"] as const).map(
              (status) => (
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
              )
            )}
          </div>

          <div className="flex rounded-lg bg-slate-100 p-1 text-xs font-medium text-slate-600">
            {(["All", "UPI", "Card", "Bank Transfer", "Cash"] as const).map(
              (method) => (
                <button
                  key={method}
                  type="button"
                  onClick={() => setMethodFilter(method)}
                  className={`rounded-md px-2.5 py-1 transition-colors ${
                    methodFilter === method
                      ? "bg-white text-slate-900 shadow-2xs font-semibold"
                      : "hover:text-slate-900"
                  }`}
                >
                  {method}
                </button>
              )
            )}
          </div>
        </div>
      </div>

      <div className="rounded-xl border border-slate-200/80 bg-white shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50/70 text-slate-500 font-semibold">
                <th className="py-3.5 px-5">Transaction ID</th>
                <th className="py-3.5 px-5">Invoice Ref</th>
                <th className="py-3.5 px-5">Customer</th>
                <th className="py-3.5 px-5">Method</th>
                <th className="py-3.5 px-5">Amount</th>
                <th className="py-3.5 px-5">Date</th>
                <th className="py-3.5 px-5">Status</th>
                <th className="py-3.5 px-5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td colSpan={8} className="py-12 text-center text-slate-400">
                    <Loader2 className="mx-auto h-6 w-6 animate-spin text-indigo-600 mb-2" />
                    <p className="text-xs font-medium text-slate-500">
                      Loading payment records from database...
                    </p>
                  </td>
                </tr>
              ) : filteredPayments.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-12 text-center text-slate-400">
                    <CreditCard className="mx-auto h-8 w-8 text-slate-300 mb-2" />
                    <p className="text-sm font-medium text-slate-600">
                      No payments found
                    </p>
                    <p className="text-xs text-slate-400 mt-1">
                      {searchQuery
                        ? "Try adjusting your search criteria"
                        : "Click 'Record Payment' above to record a settlement receipt."}
                    </p>
                  </td>
                </tr>
              ) : (
                filteredPayments.map((pay) => (
                  <tr
                    key={pay._id}
                    className="hover:bg-slate-50/70 transition-colors"
                  >
                    <td className="py-4 px-5">
                      <div className="font-mono font-bold text-slate-900">
                        {pay.paymentId}
                      </div>
                      <span className="font-mono text-[10px] text-slate-400">
                        Ref: {pay.referenceId}
                      </span>
                    </td>

                    <td className="py-4 px-5">
                      <Link
                        href="/invoices"
                        className="inline-flex items-center gap-1 font-mono font-semibold text-indigo-600 hover:text-indigo-500"
                      >
                        <FileText className="h-3.5 w-3.5" />
                        <span>{pay.invoiceNumber}</span>
                      </Link>
                    </td>

                    <td className="py-4 px-5">
                      <div className="font-semibold text-slate-900">
                        {pay.customerName}
                      </div>
                    </td>

                    <td className="py-4 px-5">
                      {renderMethodBadge(pay.method)}
                    </td>

                    <td className="py-4 px-5">
                      <div className="font-bold text-slate-900 text-sm">
                        ₹{pay.amount.toLocaleString("en-IN")}
                      </div>
                    </td>

                    <td className="py-4 px-5 text-slate-600">
                      <div className="flex items-center gap-1.5">
                        <Calendar className="h-3.5 w-3.5 text-slate-400" />
                        <span>{pay.paymentDate}</span>
                      </div>
                    </td>

                    <td className="py-4 px-5">
                      {renderStatusBadge(pay.status)}
                    </td>

                    <td className="py-4 px-5 text-right">
                      <button
                        type="button"
                        onClick={() => handleDeletePayment(pay._id, pay.paymentId)}
                        className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600 transition-colors"
                        title="Delete payment record"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        <div className="flex items-center justify-between border-t border-slate-100 px-5 py-3 text-xs text-slate-500">
          <span>
            Total: <strong className="font-semibold text-slate-700">{filteredPayments.length}</strong> payment records
          </span>
          <span className="text-[11px] text-slate-400">
            Backed by MongoDB Payment Collection
          </span>
        </div>
      </div>

      <RecordPaymentModal
        isOpen={isRecordModalOpen}
        onClose={() => setIsRecordModalOpen(false)}
        onSubmit={handleRecordPayment}
      />
    </div>
  );
}
