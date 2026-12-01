"use client";

import { useState, useEffect, useMemo } from "react";
import {
  FileText,
  Plus,
  Search,
  Calendar,
  Eye,
  Trash2,
  CheckCircle2,
  Clock,
  AlertTriangle,
  FileEdit,
  Loader2,
  AlertCircle,
} from "lucide-react";
import CreateInvoiceModal from "@/components/invoices/CreateInvoiceModal";
import InvoiceDetailsModal from "@/components/invoices/InvoiceDetailsModal";
import { InvoiceItem, CreateInvoiceInput, InvoiceStatus } from "@/types/invoice";
import { CustomerItem } from "@/types/customer";

export default function InvoicesPage() {
  const [invoices, setInvoices] = useState<InvoiceItem[]>([]);
  const [customers, setCustomers] = useState<CustomerItem[]>([]);

  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<"All" | InvoiceStatus>("All");

  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [viewingInvoice, setViewingInvoice] = useState<InvoiceItem | null>(null);

  const triggerSuccess = (msg: string) => {
    setSuccessMessage(msg);
    setTimeout(() => setSuccessMessage(null), 4000);
  };

  const fetchData = async () => {
    try {
      setLoading(true);
      setErrorMessage(null);

      const [resInvoices, resCusts] = await Promise.all([
        fetch("/api/invoices"),
        fetch("/api/customers"),
      ]);

      const [jsonInvoices, jsonCusts] = await Promise.all([
        resInvoices.json(),
        resCusts.json(),
      ]);

      if (jsonInvoices.success && Array.isArray(jsonInvoices.data)) {
        setInvoices(jsonInvoices.data);
      } else {
        setErrorMessage(jsonInvoices.error || "Failed to load invoices");
      }

      if (jsonCusts.success && Array.isArray(jsonCusts.data)) {
        setCustomers(jsonCusts.data);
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

  const renderStatusBadge = (status: InvoiceStatus) => {
    switch (status) {
      case "Paid":
        return (
          <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-medium text-emerald-700 ring-1 ring-emerald-600/20">
            <CheckCircle2 className="h-3 w-3 text-emerald-600" />
            Paid
          </span>
        );
      case "Pending":
        return (
          <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-0.5 text-[11px] font-medium text-amber-700 ring-1 ring-amber-600/20">
            <Clock className="h-3 w-3 text-amber-600" />
            Pending
          </span>
        );
      case "Overdue":
        return (
          <span className="inline-flex items-center gap-1 rounded-full bg-rose-50 px-2.5 py-0.5 text-[11px] font-medium text-rose-700 ring-1 ring-rose-600/20">
            <AlertTriangle className="h-3 w-3 text-rose-600" />
            Overdue
          </span>
        );
      case "Draft":
        return (
          <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-medium text-slate-700 ring-1 ring-slate-200">
            <FileEdit className="h-3 w-3 text-slate-400" />
            Draft
          </span>
        );
    }
  };

  const filteredInvoices = useMemo(() => {
    return invoices.filter((inv) => {
      const matchesSearch =
        inv.invoiceNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
        inv.customerName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        inv.customerEmail.toLowerCase().includes(searchQuery.toLowerCase());

      const matchesStatus =
        statusFilter === "All" ? true : inv.status === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [invoices, searchQuery, statusFilter]);

  const metrics = useMemo(() => {
    const totalInvoiced = invoices.reduce((acc, inv) => acc + inv.total, 0);
    const paidAmount = invoices
      .filter((i) => i.status === "Paid")
      .reduce((acc, inv) => acc + inv.total, 0);
    const pendingAmount = invoices
      .filter((i) => i.status === "Pending")
      .reduce((acc, inv) => acc + inv.total, 0);
    const overdueAmount = invoices
      .filter((i) => i.status === "Overdue")
      .reduce((acc, inv) => acc + inv.total, 0);

    return { totalInvoiced, paidAmount, pendingAmount, overdueAmount };
  }, [invoices]);

  const handleCreateInvoice = async (data: CreateInvoiceInput) => {
    try {
      const res = await fetch("/api/invoices", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      const json = await res.json();

      if (json.success) {
        triggerSuccess(`Invoice generated successfully!`);
        fetchData();
      } else {
        alert(json.error || "Failed to create invoice");
      }
    } catch {
      alert("Network error: Could not create invoice");
    }
  };

  const handleStatusChange = async (invoiceId: string, newStatus: InvoiceStatus) => {
    try {
      const res = await fetch("/api/invoices", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ _id: invoiceId, status: newStatus }),
      });
      const json = await res.json();

      if (json.success) {
        setInvoices(
          invoices.map((i) =>
            i._id === invoiceId ? { ...i, status: newStatus } : i
          )
        );
        if (viewingInvoice && viewingInvoice._id === invoiceId) {
          setViewingInvoice({ ...viewingInvoice, status: newStatus });
        }
        triggerSuccess(`Invoice status marked as ${newStatus}!`);
      } else {
        alert(json.error || "Failed to update status");
      }
    } catch {
      alert("Network error: Could not update status");
    }
  };

  const handleDeleteInvoice = async (id: string, invoiceNumber: string) => {
    if (!confirm(`Are you sure you want to delete invoice ${invoiceNumber}?`)) return;

    try {
      const res = await fetch(`/api/invoices?id=${id}`, {
        method: "DELETE",
      });
      const json = await res.json();

      if (json.success) {
        setInvoices(invoices.filter((i) => i._id !== id));
        if (viewingInvoice?._id === id) {
          setViewingInvoice(null);
        }
        triggerSuccess(`Invoice ${invoiceNumber} deleted.`);
      } else {
        alert(json.error || "Failed to delete invoice");
      }
    } catch {
      alert("Network error: Could not delete invoice");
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
            Invoices
          </h1>
          <p className="mt-1 text-xs sm:text-sm text-slate-500">
            Create, manage, and track line-item invoices and payment dues.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setIsCreateModalOpen(true)}
          className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-4 py-2 text-xs font-semibold text-white shadow-xs hover:bg-indigo-500 transition-colors"
        >
          <Plus className="h-4 w-4" />
          Create Invoice
        </button>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div className="rounded-xl border border-slate-200/80 bg-white p-4 shadow-xs">
          <span className="text-xs font-medium text-slate-500">
            Total Invoiced
          </span>
          <div className="mt-2 text-xl sm:text-2xl font-bold text-slate-900">
            ₹{metrics.totalInvoiced.toLocaleString("en-IN")}
          </div>
          <span className="text-[11px] text-slate-400">All issued invoices</span>
        </div>

        <div className="rounded-xl border border-slate-200/80 bg-white p-4 shadow-xs">
          <span className="text-xs font-medium text-slate-500">Collected</span>
          <div className="mt-2 text-xl sm:text-2xl font-bold text-emerald-700">
            ₹{metrics.paidAmount.toLocaleString("en-IN")}
          </div>
          <span className="text-[11px] text-slate-400">Paid in full</span>
        </div>

        <div className="rounded-xl border border-slate-200/80 bg-white p-4 shadow-xs">
          <span className="text-xs font-medium text-slate-500">Pending</span>
          <div className="mt-2 text-xl sm:text-2xl font-bold text-amber-700">
            ₹{metrics.pendingAmount.toLocaleString("en-IN")}
          </div>
          <span className="text-[11px] text-slate-400">Awaiting payment</span>
        </div>

        <div className="rounded-xl border border-slate-200/80 bg-white p-4 shadow-xs">
          <span className="text-xs font-medium text-slate-500">Overdue</span>
          <div className="mt-2 text-xl sm:text-2xl font-bold text-rose-700">
            ₹{metrics.overdueAmount.toLocaleString("en-IN")}
          </div>
          <span className="text-[11px] text-slate-400">Past due date</span>
        </div>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between rounded-xl border border-slate-200/80 bg-white p-4 shadow-xs">
        <div className="relative flex-1 max-w-md">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by invoice number (e.g. INV-2026-0089) or customer..."
            className="h-9 w-full rounded-lg border border-slate-200 bg-slate-50/50 pl-9 pr-3 text-xs text-slate-900 placeholder-slate-400 outline-none transition focus:border-indigo-500 focus:bg-white focus:ring-1 focus:ring-indigo-500"
          />
        </div>

        <div className="flex rounded-lg bg-slate-100 p-1 text-xs font-medium text-slate-600 overflow-x-auto">
          {(["All", "Draft", "Pending", "Paid", "Overdue"] as const).map(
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
                <th className="py-3.5 px-5">Invoice Number</th>
                <th className="py-3.5 px-5">Customer</th>
                <th className="py-3.5 px-5">Items</th>
                <th className="py-3.5 px-5">Due Date</th>
                <th className="py-3.5 px-5">Total Amount</th>
                <th className="py-3.5 px-5">Status</th>
                <th className="py-3.5 px-5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-slate-400">
                    <Loader2 className="mx-auto h-6 w-6 animate-spin text-indigo-600 mb-2" />
                    <p className="text-xs font-medium text-slate-500">
                      Loading invoices from database...
                    </p>
                  </td>
                </tr>
              ) : filteredInvoices.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-slate-400">
                    <FileText className="mx-auto h-8 w-8 text-slate-300 mb-2" />
                    <p className="text-sm font-medium text-slate-600">
                      No invoices found
                    </p>
                    <p className="text-xs text-slate-400 mt-1">
                      {searchQuery
                        ? "Try adjusting your search criteria"
                        : "Click 'Create Invoice' above to issue your first invoice."}
                    </p>
                  </td>
                </tr>
              ) : (
                filteredInvoices.map((inv) => (
                  <tr
                    key={inv._id}
                    className="hover:bg-slate-50/70 transition-colors"
                  >
                    <td className="py-4 px-5">
                      <button
                        type="button"
                        onClick={() => setViewingInvoice(inv)}
                        className="font-mono font-bold text-slate-900 hover:text-indigo-600 transition-colors text-left"
                      >
                        {inv.invoiceNumber}
                      </button>
                      <div className="text-[11px] text-slate-400">
                        {inv.createdAt}
                      </div>
                    </td>

                    <td className="py-4 px-5">
                      <div className="font-semibold text-slate-900">
                        {inv.customerName}
                      </div>
                      <div className="text-[11px] text-slate-400">
                        {inv.customerEmail}
                      </div>
                    </td>

                    <td className="py-4 px-5 text-slate-600">
                      <span className="inline-flex items-center rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-700">
                        {inv.lineItems.length} {inv.lineItems.length === 1 ? "item" : "items"}
                      </span>
                    </td>

                    <td className="py-4 px-5 text-slate-600">
                      <div className="flex items-center gap-1.5">
                        <Calendar className="h-3.5 w-3.5 text-slate-400" />
                        <span>{inv.dueDate}</span>
                      </div>
                    </td>

                    <td className="py-4 px-5">
                      <div className="font-bold text-slate-900 text-sm">
                        ₹{inv.total.toLocaleString("en-IN")}
                      </div>
                      {inv.tax > 0 && (
                        <div className="text-[10px] text-slate-400">
                          incl. ₹{inv.tax} tax
                        </div>
                      )}
                    </td>

                    <td className="py-4 px-5">
                      {renderStatusBadge(inv.status)}
                    </td>

                    <td className="py-4 px-5 text-right">
                      <div className="flex items-center justify-end gap-1">
                        <button
                          type="button"
                          onClick={() => setViewingInvoice(inv)}
                          className="rounded-lg p-1.5 text-slate-400 hover:bg-indigo-50 hover:text-indigo-600 transition-colors"
                          title="View Invoice Details"
                        >
                          <Eye className="h-4 w-4" />
                        </button>

                        {inv.status !== "Paid" && (
                          <button
                            type="button"
                            onClick={() => handleStatusChange(inv._id, "Paid")}
                            className="rounded-lg p-1.5 text-slate-400 hover:bg-emerald-50 hover:text-emerald-600 transition-colors"
                            title="Mark as Paid"
                          >
                            <CheckCircle2 className="h-4 w-4" />
                          </button>
                        )}

                        <button
                          type="button"
                          onClick={() =>
                            handleDeleteInvoice(inv._id, inv.invoiceNumber)
                          }
                          className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600 transition-colors"
                          title="Delete Invoice"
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
            Total: <strong className="font-semibold text-slate-700">{filteredInvoices.length}</strong> invoices
          </span>
          <span className="text-[11px] text-slate-400">
            Backed by MongoDB Invoice Collection
          </span>
        </div>
      </div>

      <CreateInvoiceModal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        onSubmit={handleCreateInvoice}
        customers={customers}
      />

      <InvoiceDetailsModal
        invoice={viewingInvoice}
        isOpen={!!viewingInvoice}
        onClose={() => setViewingInvoice(null)}
        onStatusChange={handleStatusChange}
      />
    </div>
  );
}
