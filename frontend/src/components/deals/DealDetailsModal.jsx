
import { X, CalendarDays, UserRound, Building2, TrendingUp } from "lucide-react";

const stages = {
  qualification: "Qualification",
  needs_analysis: "Needs Analysis",
  proposal: "Proposal",
  negotiation: "Negotiation",
  won: "Won",
  lost: "Lost",
};

const currency = (value) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  }).format(Number(value || 0));

const dateFormat = (value) => {
  if (!value) return "Not scheduled";

  return new Date(`${value}T00:00:00`).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  });
};

export default function DealDetailsModal({ isOpen, deal, onClose }) {
  if (!isOpen || !deal) return null;

  const details = [
    ["Deal ID", `#${deal.id}`],
    ["Customer", deal.customer_name || "—"],
    ["Related Lead", deal.lead_name || "Not linked"],
    ["Amount", currency(deal.amount)],
    ["Stage", stages[deal.stage] || deal.stage],
    ["Probability", `${deal.probability}%`],
    ["Expected Close", dateFormat(deal.expected_close_date)],
    ["Assigned To", deal.assigned_to_username || "Unassigned"],
    ["Created By", deal.created_by_username || "—"],
    ["Created On", deal.created_at ? new Date(deal.created_at).toLocaleDateString("en-IN") : "—"],
    ["Last Updated", deal.updated_at ? new Date(deal.updated_at).toLocaleDateString("en-IN") : "—"],
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-sm">
      <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white shadow-2xl">
        <div className="sticky top-0 flex items-center justify-between border-b border-slate-100 bg-white px-6 py-5">
          <div>
            <h2 className="text-xl font-bold text-slate-900">
              Deal Details
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Complete opportunity information
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-2 text-slate-400 hover:bg-slate-100"
          >
            <X size={20} />
          </button>
        </div>

        <div className="p-6">
          <div className="rounded-2xl bg-gradient-to-br from-indigo-600 to-violet-700 p-6 text-white">
            <div className="flex items-center gap-2 text-sm text-indigo-100">
              <TrendingUp size={17} />
              Sales Opportunity
            </div>
            <h3 className="mt-3 text-2xl font-bold">
              {deal.name}
            </h3>
            <p className="mt-3 text-3xl font-bold">
              {currency(deal.amount)}
            </p>
            <span className="mt-4 inline-flex rounded-full bg-white/15 px-3 py-1.5 text-xs font-semibold">
              {stages[deal.stage] || deal.stage}
            </span>
          </div>

          <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
            {details.map(([label, value]) => (
              <div
                key={label}
                className="rounded-xl border border-slate-100 bg-slate-50/70 p-4"
              >
                <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">
                  {label}
                </p>
                <p className="mt-2 break-words text-sm font-semibold text-slate-800">
                  {value}
                </p>
              </div>
            ))}
          </div>

          <div className="mt-5 rounded-xl border border-slate-100 p-4">
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">
              Description
            </p>
            <p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-slate-700">
              {deal.description || "No description provided."}
            </p>
          </div>

          <div className="mt-5 flex items-center gap-2 text-xs text-slate-400">
            <CalendarDays size={14} />
            Deal record #{deal.id}
            <span className="mx-1">•</span>
            <Building2 size={14} />
            NexusCRM
          </div>
        </div>

        <div className="flex justify-end border-t border-slate-100 px-6 py-4">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}