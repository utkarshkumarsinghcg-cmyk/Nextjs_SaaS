"use client";

import { X, Mail, Phone, MapPin, Calendar, CreditCard, Edit3 } from "lucide-react";
import { CustomerItem } from "@/types/customer";

interface CustomerDetailsModalProps {
  customer: CustomerItem | null;
  isOpen: boolean;
  onClose: () => void;
  onEdit: (customer: CustomerItem) => void;
}

export default function CustomerDetailsModal({
  customer,
  isOpen,
  onClose,
  onEdit,
}: CustomerDetailsModalProps) {
  if (!isOpen || !customer) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div
        className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs transition-opacity"
        onClick={onClose}
      />

      <div className="relative w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-6 shadow-xl">
        <div className="flex items-start justify-between border-b border-slate-100 pb-4">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-indigo-50 font-bold text-indigo-700 text-base">
              {customer.name.substring(0, 2).toUpperCase()}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-lg font-bold text-slate-900">
                  {customer.name}
                </h3>
                <span className="inline-flex items-center rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-medium text-emerald-700 ring-1 ring-emerald-600/20">
                  {customer.status || "Active"}
                </span>
              </div>
              <p className="text-xs text-slate-400 font-mono mt-0.5">
                ID: {customer._id}
              </p>
            </div>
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
          <div className="rounded-xl bg-slate-50 p-4 space-y-3">
            <div className="flex items-center gap-3 text-xs text-slate-700">
              <Mail className="h-4 w-4 text-slate-400 shrink-0" />
              <div>
                <span className="text-[11px] text-slate-400 block">Email</span>
                <span className="font-medium">{customer.email}</span>
              </div>
            </div>

            <div className="flex items-center gap-3 text-xs text-slate-700">
              <Phone className="h-4 w-4 text-slate-400 shrink-0" />
              <div>
                <span className="text-[11px] text-slate-400 block">Phone</span>
                <span className="font-medium">{customer.phone}</span>
              </div>
            </div>

            <div className="flex items-start gap-3 text-xs text-slate-700">
              <MapPin className="h-4 w-4 text-slate-400 shrink-0 mt-0.5" />
              <div>
                <span className="text-[11px] text-slate-400 block">
                  Billing Address
                </span>
                <span className="font-medium leading-relaxed">
                  {customer.billingAddress}
                </span>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 text-xs">
            <div className="rounded-xl border border-slate-100 p-3">
              <div className="flex items-center gap-2 text-slate-500">
                <CreditCard className="h-3.5 w-3.5 text-indigo-600" />
                <span>Active Plans</span>
              </div>
              <p className="text-base font-bold text-slate-900 mt-1">
                {customer.subscriptionsCount || 1}
              </p>
            </div>

            <div className="rounded-xl border border-slate-100 p-3">
              <div className="flex items-center gap-2 text-slate-500">
                <Calendar className="h-3.5 w-3.5 text-emerald-600" />
                <span>Customer Since</span>
              </div>
              <p className="text-sm font-semibold text-slate-900 mt-1">
                {customer.createdAt}
              </p>
            </div>
          </div>
        </div>

        <div className="mt-6 flex items-center justify-between border-t border-slate-100 pt-4">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            Close
          </button>

          <button
            type="button"
            onClick={() => {
              onClose();
              onEdit(customer);
            }}
            className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-4 py-2 text-xs font-semibold text-white shadow-xs hover:bg-indigo-500"
          >
            <Edit3 className="h-3.5 w-3.5" />
            Edit Customer
          </button>
        </div>
      </div>
    </div>
  );
}

