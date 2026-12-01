"use client";

import { useState, useEffect, useMemo } from "react";
import {
  Users,
  Search,
  Plus,
  Edit,
  Trash2,
  Eye,
  Mail,
  Phone,
  Filter,
  Loader2,
  AlertCircle,
  CheckCircle2,
} from "lucide-react";
import CustomerModal from "@/components/customers/CustomerModal";
import CustomerDetailsModal from "@/components/customers/CustomerDetailsModal";
import { CustomerItem, CustomerFormData } from "@/types/customer";

export default function CustomersPage() {
  const [customers, setCustomers] = useState<CustomerItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<"All" | "Active" | "Inactive">("All");

  const [isFormModalOpen, setIsFormModalOpen] = useState(false);
  const [editingCustomer, setEditingCustomer] = useState<CustomerItem | null>(null);
  const [viewingCustomer, setViewingCustomer] = useState<CustomerItem | null>(null);

  const fetchCustomers = async () => {
    try {
      setLoading(true);
      setErrorMessage(null);
      const res = await fetch("/api/customers");
      const json = await res.json();

      if (json.success && Array.isArray(json.data)) {
        const formatted: CustomerItem[] = json.data.map((c: any) => ({
          _id: c._id,
          name: c.name,
          email: c.email,
          phone: c.phone,
          billingAddress: c.billingAddress,
          createdAt: c.createdAt
            ? new Date(c.createdAt).toLocaleDateString("en-US", {
                month: "short",
                day: "2-digit",
                year: "numeric",
              })
            : "Recently",
          status: "Active",
        }));
        setCustomers(formatted);
      } else {
        setErrorMessage(json.error || "Failed to load customers from database");
      }
    } catch {
      setErrorMessage("Could not connect to API. Please ensure MongoDB is running.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCustomers();
  }, []);

  const triggerSuccess = (msg: string) => {
    setSuccessMessage(msg);
    setTimeout(() => setSuccessMessage(null), 4000);
  };

  const filteredCustomers = useMemo(() => {
    return customers.filter((cust) => {
      const matchesSearch =
        cust.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        cust.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
        cust.phone.toLowerCase().includes(searchQuery.toLowerCase()) ||
        cust.billingAddress.toLowerCase().includes(searchQuery.toLowerCase());

      const matchesStatus =
        statusFilter === "All" ? true : cust.status === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [customers, searchQuery, statusFilter]);

  const handleCreateCustomer = async (formData: CustomerFormData) => {
    try {
      const res = await fetch("/api/customers", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });
      const json = await res.json();

      if (json.success && json.data) {
        const created: CustomerItem = {
          _id: json.data._id,
          name: json.data.name,
          email: json.data.email,
          phone: json.data.phone,
          billingAddress: json.data.billingAddress,
          createdAt: new Date().toLocaleDateString("en-US", {
            month: "short",
            day: "2-digit",
            year: "numeric",
          }),
          status: "Active",
        };
        setCustomers([created, ...customers]);
        triggerSuccess(`Customer "${created.name}" created successfully!`);
      } else {
        alert(json.error || "Failed to create customer");
      }
    } catch {
      alert("Network error: Could not create customer");
    }
  };

  const handleUpdateCustomer = async (formData: CustomerFormData) => {
    if (!editingCustomer) return;
    try {
      const res = await fetch("/api/customers", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ _id: editingCustomer._id, ...formData }),
      });
      const json = await res.json();

      if (json.success && json.data) {
        setCustomers(
          customers.map((c) =>
            c._id === editingCustomer._id ? { ...c, ...formData } : c
          )
        );
        triggerSuccess(`Customer "${formData.name}" updated successfully!`);
      } else {
        alert(json.error || "Failed to update customer");
      }
    } catch {
      alert("Network error: Could not update customer");
    } finally {
      setEditingCustomer(null);
    }
  };

  const handleDeleteCustomer = async (id: string, name: string) => {
    if (!confirm(`Are you sure you want to delete ${name}?`)) return;

    try {
      const res = await fetch(`/api/customers?id=${id}`, {
        method: "DELETE",
      });
      const json = await res.json();

      if (json.success) {
        setCustomers(customers.filter((c) => c._id !== id));
        if (viewingCustomer?._id === id) {
          setViewingCustomer(null);
        }
        triggerSuccess(`Customer "${name}" deleted.`);
      } else {
        alert(json.error || "Failed to delete customer");
      }
    } catch {
      alert("Network error: Could not delete customer");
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
            onClick={fetchCustomers}
            className="font-semibold underline hover:text-rose-900 ml-2"
          >
            Retry
          </button>
        </div>
      )}

      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            Customers
          </h1>
          <p className="mt-1 text-xs sm:text-sm text-slate-500">
            Create, search, and manage your billing client profiles in MongoDB.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            setEditingCustomer(null);
            setIsFormModalOpen(true);
          }}
          className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-4 py-2.5 text-xs font-semibold text-white shadow-xs hover:bg-indigo-500 transition-colors"
        >
          <Plus className="h-4 w-4" />
          Add Customer
        </button>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between rounded-xl border border-slate-200/80 bg-white p-4 shadow-xs">
        <div className="relative flex-1 max-w-md">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by name, email, phone, or address..."
            className="h-9 w-full rounded-lg border border-slate-200 bg-slate-50/50 pl-9 pr-3 text-xs text-slate-900 placeholder-slate-400 outline-none transition focus:border-indigo-500 focus:bg-white focus:ring-1 focus:ring-indigo-500"
          />
        </div>

        <div className="flex items-center gap-2">
          <Filter className="h-3.5 w-3.5 text-slate-400 hidden sm:block" />
          <div className="flex rounded-lg bg-slate-100 p-1 text-xs font-medium text-slate-600">
            {(["All", "Active", "Inactive"] as const).map((filter) => (
              <button
                key={filter}
                type="button"
                onClick={() => setStatusFilter(filter)}
                className={`rounded-md px-3 py-1 transition-colors ${
                  statusFilter === filter
                    ? "bg-white text-slate-900 shadow-2xs font-semibold"
                    : "hover:text-slate-900"
                }`}
              >
                {filter}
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
                <th className="py-3.5 px-5">Customer</th>
                <th className="py-3.5 px-5">Contact Details</th>
                <th className="py-3.5 px-5">Billing Address</th>
                <th className="py-3.5 px-5">Status</th>
                <th className="py-3.5 px-5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td colSpan={5} className="py-12 text-center text-slate-400">
                    <Loader2 className="mx-auto h-6 w-6 animate-spin text-indigo-600 mb-2" />
                    <p className="text-xs font-medium text-slate-500">
                      Loading customers from database...
                    </p>
                  </td>
                </tr>
              ) : filteredCustomers.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-12 text-center text-slate-400">
                    <Users className="mx-auto h-8 w-8 text-slate-300 mb-2" />
                    <p className="text-sm font-medium text-slate-600">
                      No customers found
                    </p>
                    <p className="text-xs text-slate-400 mt-1">
                      {searchQuery
                        ? "Try clearing your search query"
                        : "Click 'Add Customer' above to create your first client profile."}
                    </p>
                  </td>
                </tr>
              ) : (
                filteredCustomers.map((customer) => (
                  <tr
                    key={customer._id}
                    className="hover:bg-slate-50/70 transition-colors"
                  >
                    <td className="py-4 px-5">
                      <div className="flex items-center gap-3">
                        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-indigo-50 font-bold text-indigo-700 text-xs">
                          {customer.name.substring(0, 2).toUpperCase()}
                        </div>
                        <div>
                          <button
                            type="button"
                            onClick={() => setViewingCustomer(customer)}
                            className="font-semibold text-slate-900 hover:text-indigo-600 transition-colors text-left"
                          >
                            {customer.name}
                          </button>
                          <div className="text-[11px] text-slate-400 font-mono">
                            {customer._id}
                          </div>
                        </div>
                      </div>
                    </td>

                    <td className="py-4 px-5">
                      <div className="space-y-1">
                        <div className="flex items-center gap-1.5 text-slate-600">
                          <Mail className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                          <span>{customer.email}</span>
                        </div>
                        <div className="flex items-center gap-1.5 text-slate-600">
                          <Phone className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                          <span>{customer.phone}</span>
                        </div>
                      </div>
                    </td>

                    <td className="py-4 px-5 max-w-xs text-slate-600">
                      <p className="truncate text-xs" title={customer.billingAddress}>
                        {customer.billingAddress}
                      </p>
                      <span className="text-[11px] text-slate-400">
                        Joined {customer.createdAt}
                      </span>
                    </td>

                    <td className="py-4 px-5">
                      <span className="inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-medium bg-emerald-50 text-emerald-700 ring-1 ring-emerald-600/20">
                        {customer.status || "Active"}
                      </span>
                    </td>

                    <td className="py-4 px-5 text-right">
                      <div className="flex items-center justify-end gap-1">
                        <button
                          type="button"
                          onClick={() => setViewingCustomer(customer)}
                          className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
                          title="View Details"
                        >
                          <Eye className="h-4 w-4" />
                        </button>

                        <button
                          type="button"
                          onClick={() => {
                            setEditingCustomer(customer);
                            setIsFormModalOpen(true);
                          }}
                          className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-indigo-600"
                          title="Edit Customer"
                        >
                          <Edit className="h-4 w-4" />
                        </button>

                        <button
                          type="button"
                          onClick={() =>
                            handleDeleteCustomer(customer._id, customer.name)
                          }
                          className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                          title="Delete Customer"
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
            Showing <strong className="font-semibold text-slate-700">{filteredCustomers.length}</strong> customers
          </span>
          <span className="text-[11px] text-slate-400">
            Backed by MongoDB Customer Collection
          </span>
        </div>
      </div>

      <CustomerModal
        isOpen={isFormModalOpen}
        onClose={() => {
          setIsFormModalOpen(false);
          setEditingCustomer(null);
        }}
        onSubmit={editingCustomer ? handleUpdateCustomer : handleCreateCustomer}
        initialData={editingCustomer}
      />

      <CustomerDetailsModal
        customer={viewingCustomer}
        isOpen={!!viewingCustomer}
        onClose={() => setViewingCustomer(null)}
        onEdit={(customer) => {
          setEditingCustomer(customer);
          setIsFormModalOpen(true);
        }}
      />
    </div>
  );
}
