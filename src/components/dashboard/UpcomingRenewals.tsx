import Link from "next/link";
import { Calendar, ChevronRight } from "lucide-react";
import { UpcomingRenewal } from "@/types/dashboard";

interface UpcomingRenewalsProps {
  renewals: UpcomingRenewal[];
}

export default function UpcomingRenewals({ renewals }: UpcomingRenewalsProps) {
  return (
    <div className="rounded-xl border border-slate-200/80 bg-white shadow-xs">
      <div className="flex items-center justify-between border-b border-slate-100 p-5">
        <div>
          <h2 className="text-base font-semibold text-slate-900">
            Upcoming Renewals
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Subscriptions renewing within the next 14 days
          </p>
        </div>
        <Link
          href="/subscriptions"
          className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 hover:text-indigo-500 transition-colors"
        >
          View all
          <ChevronRight className="h-3.5 w-3.5" />
        </Link>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead>
            <tr className="border-b border-slate-100 bg-slate-50/50 text-slate-500">
              <th className="py-3 px-5 font-medium">Customer</th>
              <th className="py-3 px-5 font-medium">Plan</th>
              <th className="py-3 px-5 font-medium">Renewal Date</th>
              <th className="py-3 px-5 font-medium">Amount</th>
              <th className="py-3 px-5 font-medium">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {renewals.length === 0 ? (
              <tr>
                <td colSpan={5} className="py-8 text-center text-slate-400">
                  No upcoming renewals scheduled.
                </td>
              </tr>
            ) : (
              renewals.map((item) => (
                <tr
                  key={item.id}
                  className="hover:bg-slate-50/70 transition-colors"
                >
                  <td className="py-3.5 px-5">
                    <div className="font-medium text-slate-900">
                      {item.customerName}
                    </div>
                    <div className="text-[11px] text-slate-500">
                      {item.customerEmail}
                    </div>
                  </td>
                  <td className="py-3.5 px-5">
                    <span className="inline-flex items-center rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-700 capitalize">
                      {item.planName} ({item.billingInterval})
                    </span>
                  </td>
                  <td className="py-3.5 px-5 text-slate-600">
                    <div className="flex items-center gap-1.5">
                      <Calendar className="h-3.5 w-3.5 text-slate-400" />
                      <span>{item.nextBillingDate}</span>
                    </div>
                  </td>
                  <td className="py-3.5 px-5 font-semibold text-slate-900">
                    ₹{item.amount.toLocaleString("en-IN")}
                  </td>
                  <td className="py-3.5 px-5">
                    <span
                      className={`inline-flex items-center rounded-full px-2 py-0.5 text-[11px] font-medium ${
                        item.status === "Active"
                          ? "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-600/20"
                          : "bg-rose-50 text-rose-700 ring-1 ring-rose-600/20"
                      }`}
                    >
                      {item.status}
                    </span>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
