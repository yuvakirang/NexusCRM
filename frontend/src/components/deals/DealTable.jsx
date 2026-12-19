
import {
  Eye,
  Pencil,
  Trash2,
  CalendarDays,
  TrendingUp,
} from "lucide-react";

const stageStyles = {
  qualification: "bg-slate-100 text-slate-700",
  needs_analysis: "bg-blue-100 text-blue-700",
  proposal: "bg-violet-100 text-violet-700",
  negotiation: "bg-amber-100 text-amber-700",
  won: "bg-emerald-100 text-emerald-700",
  lost: "bg-red-100 text-red-700",
};

const stageLabels = {
  qualification: "Qualification",
  needs_analysis: "Needs Analysis",
  proposal: "Proposal",
  negotiation: "Negotiation",
  won: "Won",
  lost: "Lost",
};

const formatCurrency = (amount) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(Number(amount || 0));

const formatDate = (date) => {
  if (!date) return "Not scheduled";

  return new Date(`${date}T00:00:00`).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

export default function DealTable({
  deals = [],
  loading = false,
  canManage = false,
  onView,
  onEdit,
  onDelete,
}) {
  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center rounded-2xl border border-slate-100 bg-white py-20">
        <div className="h-9 w-9 animate-spin rounded-full border-4 border-indigo-100 border-t-indigo-600" />
        <p className="mt-4 text-sm font-medium text-slate-500">
          Loading deals...
        </p>
      </div>
    );
  }

  if (deals.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-16 text-center">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600">
          <TrendingUp size={26} />
        </div>

        <h3 className="mt-4 text-lg font-bold text-slate-900">
          No deals found
        </h3>

        <p className="mt-2 text-sm text-slate-500">
          Your sales opportunities will appear here.
        </p>
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[1050px] text-left">
          <thead className="border-b border-slate-100 bg-slate-50/80">
            <tr>
              {[
                "Deal",
                "Customer",
                "Amount",
                "Stage",
                "Probability",
                "Expected Close",
                "Assigned To",
                "Actions",
              ].map((heading) => (
                <th
                  key={heading}
                  className="px-5 py-4 text-xs font-bold uppercase tracking-wider text-slate-500"
                >
                  {heading}
                </th>
              ))}
            </tr>
          </thead>

          <tbody className="divide-y divide-slate-100">
            {deals.map((deal) => (
              <tr
                key={deal.id}
                className="transition hover:bg-slate-50/70"
              >
                <td className="px-5 py-4">
                  <div className="max-w-[220px]">
                    <p className="truncate text-sm font-bold text-slate-800">
                      {deal.name}
                    </p>
                    <p className="mt-1 text-xs text-slate-400">
                      Deal #{deal.id}
                    </p>
                  </div>
                </td>

                <td className="px-5 py-4">
                  <div className="max-w-[190px]">
                    <p className="truncate text-sm font-semibold text-slate-700">
                      {deal.customer_name || "Unknown customer"}
                    </p>
                    {deal.lead_name && (
                      <p className="mt-1 truncate text-xs text-slate-400">
                        Lead: {deal.lead_name}
                      </p>
                    )}
                  </div>
                </td>

                <td className="whitespace-nowrap px-5 py-4">
                  <span className="text-sm font-bold text-slate-800">
                    {formatCurrency(deal.amount)}
                  </span>
                </td>

                <td className="px-5 py-4">
                  <span
                    className={`inline-flex whitespace-nowrap rounded-full px-3 py-1.5 text-xs font-semibold ${
                      stageStyles[deal.stage] ||
                      "bg-slate-100 text-slate-700"
                    }`}
                  >
                    {stageLabels[deal.stage] || deal.stage}
                  </span>
                </td>

                <td className="px-5 py-4">
                  <div className="flex items-center gap-2">
                    <div className="h-1.5 w-16 overflow-hidden rounded-full bg-slate-100">
                      <div
                        className="h-full rounded-full bg-indigo-500"
                        style={{
                          width: `${Math.min(
                            100,
                            Math.max(0, Number(deal.probability || 0))
                          )}%`,
                        }}
                      />
                    </div>
                    <span className="text-xs font-semibold text-slate-600">
                      {deal.probability}%
                    </span>
                  </div>
                </td>

                <td className="whitespace-nowrap px-5 py-4">
                  <div className="flex items-center gap-2 text-sm text-slate-600">
                    <CalendarDays
                      size={15}
                      className="text-slate-400"
                    />
                    {formatDate(deal.expected_close_date)}
                  </div>
                </td>

                <td className="px-5 py-4">
                  <span className="text-sm text-slate-600">
                    {deal.assigned_to_username || "Unassigned"}
                  </span>
                </td>

                <td className="px-5 py-4">
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => onView?.(deal)}
                      title="View deal"
                      className="rounded-lg p-2 text-slate-400 transition hover:bg-indigo-50 hover:text-indigo-600"
                    >
                      <Eye size={17} />
                    </button>

                    {canManage && (
                      <>
                        <button
                          type="button"
                          onClick={() => onEdit?.(deal)}
                          title="Edit deal"
                          className="rounded-lg p-2 text-slate-400 transition hover:bg-amber-50 hover:text-amber-600"
                        >
                          <Pencil size={17} />
                        </button>

                        <button
                          type="button"
                          onClick={() => onDelete?.(deal)}
                          title="Delete deal"
                          className="rounded-lg p-2 text-slate-400 transition hover:bg-red-50 hover:text-red-600"
                        >
                          <Trash2 size={17} />
                        </button>
                      </>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="border-t border-slate-100 px-5 py-3">
        <p className="text-xs text-slate-400">
          Showing {deals.length} deal{deals.length === 1 ? "" : "s"}
        </p>
      </div>
    </div>
  );
}