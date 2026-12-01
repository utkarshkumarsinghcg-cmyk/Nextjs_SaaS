import Link from "next/link";
import { ChevronRight, FileText } from "lucide-react";
import { RecentInvoiceItem } from "@/types/dashboard";

interface RecentInvoicesListProps {
  invoices: RecentInvoiceItem[];
}

export default function RecentInvoicesList({ invoices }: RecentInvoicesListProps) {
  const getStatusBadge = (status: RecentInvoiceItem["status"]) => {
    switch (status) {
      case "Paid":
        return "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-600/20";
      case "Pending":
        return "bg-amber-50 text-amber-700 ring-1 ring-amber-600/20";
      case "Overdue":
        return "bg-rose-50 text-rose-700 ring-1 ring-rose-600/20";
      default:
        return "bg-slate-100 text-slate-700";
    }
  };

  return (
    <div className="rounded-xl border border-slate-200/80 bg-white shadow-xs">
      <div className="flex items-center justify-between border-b border-slate-100 p-5">
        <div>
          <h2 className="text-base font-semibold text-slate-900">
            Recent Invoices
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Latest generated invoices & statuses
          </p>
        </div>
        <Link
          href="/invoices"
          className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 hover:text-indigo-500 transition-colors"
        >
          View all
          <ChevronRight className="h-3.5 w-3.5" />
        </Link>
      </div>

      <div className="divide-y divide-slate-100">
        {invoices.length === 0 ? (
          <div className="p-8 text-center text-xs text-slate-400">
            <FileText className="mx-auto h-6 w-6 text-slate-300 mb-1.5" />
            No recent invoices created yet.
          </div>
        ) : (
          invoices.map((inv) => (
            <div
              key={inv.id}
              className="flex items-center justify-between p-4 hover:bg-slate-50/70 transition-colors"
            >
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-mono text-xs font-semibold text-slate-900">
                    {inv.invoiceNumber}
                  </span>
                  <span
                    className={`inline-flex items-center rounded-full px-2 py-0.5 text-[10px] font-medium ${getStatusBadge(
                      inv.status
                    )}`}
                  >
                    {inv.status}
                  </span>
                </div>
                <p className="text-xs text-slate-500 mt-1">{inv.customerName}</p>
              </div>

              <div className="text-right">
                <div className="text-sm font-semibold text-slate-900">
                  ₹{inv.amount.toLocaleString("en-IN")}
                </div>
                <p className="text-[11px] text-slate-400 mt-0.5">
                  Due {inv.dueDate}
                </p>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
