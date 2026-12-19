
import {
  Eye,
  Pencil,
  Trash2,
  ArrowRightCircle,
  Mail,
  Phone,
  Building2,
  CalendarDays,
  Users,
} from "lucide-react";

const statusStyles = {
  new: "bg-blue-50 text-blue-700 ring-blue-600/20",
  contacted: "bg-cyan-50 text-cyan-700 ring-cyan-600/20",
  qualified: "bg-emerald-50 text-emerald-700 ring-emerald-600/20",
  proposal: "bg-violet-50 text-violet-700 ring-violet-600/20",
  negotiation: "bg-amber-50 text-amber-700 ring-amber-600/20",
  converted: "bg-green-50 text-green-700 ring-green-600/20",
  lost: "bg-red-50 text-red-700 ring-red-600/20",
};

const priorityStyles = {
  low: "bg-slate-100 text-slate-600",
  medium: "bg-blue-50 text-blue-700",
  high: "bg-orange-50 text-orange-700",
  urgent: "bg-red-50 text-red-700",
};

const formatLabel = (value) => {
  if (!value) return "—";

  return value
    .replaceAll("_", " ")
    .replace(/\b\w/g, (character) => character.toUpperCase());
};

const formatCurrency = (value) => {
  const amount = Number(value || 0);

  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount);
};

const formatDate = (value) => {
  if (!value) return "Not scheduled";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "—";

  return date.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

const getLeadName = (lead) =>
  `${lead.first_name || ""} ${lead.last_name || ""}`.trim() ||
  "Unnamed Lead";

const LeadTable = ({
  leads = [],
  loading = false,
  canManage = false,
  canConvert = false,
  onView,
  onEdit,
  onDelete,
  onConvert,
}) => {
  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center rounded-2xl border border-slate-200 bg-white py-20">
        <div className="h-9 w-9 animate-spin rounded-full border-4 border-indigo-100 border-t-indigo-600" />
        <p className="mt-4 text-sm font-medium text-slate-500">
          Loading leads...
        </p>
      </div>
    );
  }

  if (!leads.length) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white px-6 py-20 text-center">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600">
          <Users size={26} />
        </div>

        <h3 className="mt-4 text-base font-semibold text-slate-900">
          No leads found
        </h3>

        <p className="mx-auto mt-2 max-w-sm text-sm text-slate-500">
          Your leads will appear here. Try changing your filters or add a new lead.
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
              <th className="px-5 py-4 text-xs font-semibold uppercase tracking-wider text-slate-500">
                Lead
              </th>

              <th className="px-5 py-4 text-xs font-semibold uppercase tracking-wider text-slate-500">
                Company
              </th>

              <th className="px-5 py-4 text-xs font-semibold uppercase tracking-wider text-slate-500">
                Status
              </th>

              <th className="px-5 py-4 text-xs font-semibold uppercase tracking-wider text-slate-500">
                Priority
              </th>

              <th className="px-5 py-4 text-xs font-semibold uppercase tracking-wider text-slate-500">
                Estimated Value
              </th>

              <th className="px-5 py-4 text-xs font-semibold uppercase tracking-wider text-slate-500">
                Assigned To
              </th>

              <th className="px-5 py-4 text-xs font-semibold uppercase tracking-wider text-slate-500">
                Follow-up
              </th>

              <th className="px-5 py-4 text-right text-xs font-semibold uppercase tracking-wider text-slate-500">
                Actions
              </th>
            </tr>
          </thead>

          <tbody className="divide-y divide-slate-100">
            {leads.map((lead) => {
              const converted = lead.status === "converted";
              const lost = lead.status === "lost";

              return (
                <tr
                  key={lead.id}
                  className="transition hover:bg-slate-50/70"
                >
                  <td className="px-5 py-4">
                    <div className="flex items-start gap-3">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-sm font-bold text-indigo-700">
                        {lead.first_name?.[0]?.toUpperCase() || "L"}
                        {lead.last_name?.[0]?.toUpperCase() || ""}
                      </div>

                      <div className="min-w-0">
                        <button
                          type="button"
                          onClick={() => onView?.(lead)}
                          className="block max-w-[190px] truncate text-sm font-semibold text-slate-900 transition hover:text-indigo-600"
                        >
                          {getLeadName(lead)}
                        </button>

                        <div className="mt-1 flex items-center gap-1.5 text-xs text-slate-500">
                          <Mail size={12} />
                          <span className="max-w-[190px] truncate">
                            {lead.email}
                          </span>
                        </div>

                        {lead.phone && (
                          <div className="mt-1 flex items-center gap-1.5 text-xs text-slate-500">
                            <Phone size={12} />
                            {lead.phone}
                          </div>
                        )}
                      </div>
                    </div>
                  </td>

                  <td className="px-5 py-4">
                    <div className="flex items-center gap-2 text-sm text-slate-700">
                      <Building2 size={15} className="shrink-0 text-slate-400" />
                      <span className="max-w-[160px] truncate">
                        {lead.company_name || "Individual"}
                      </span>
                    </div>

                    <p className="mt-1 text-xs text-slate-400">
                      {formatLabel(lead.source)}
                    </p>
                  </td>

                  <td className="px-5 py-4">
                    <span
                      className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ring-inset ${
                        statusStyles[lead.status] ||
                        "bg-slate-100 text-slate-600 ring-slate-500/20"
                      }`}
                    >
                      {formatLabel(lead.status)}
                    </span>
                  </td>

                  <td className="px-5 py-4">
                    <span
                      className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${
                        priorityStyles[lead.priority] ||
                        "bg-slate-100 text-slate-600"
                      }`}
                    >
                      {formatLabel(lead.priority)}
                    </span>
                  </td>

                  <td className="px-5 py-4">
                    <span className="text-sm font-semibold tabular-nums text-slate-800">
                      {formatCurrency(lead.estimated_value)}
                    </span>
                  </td>

                  <td className="px-5 py-4">
                    <span className="text-sm text-slate-700">
                      {lead.assigned_to_username || "Unassigned"}
                    </span>
                  </td>

                  <td className="px-5 py-4">
                    <div className="flex items-center gap-2 text-sm text-slate-600">
                      <CalendarDays size={14} className="text-slate-400" />
                      {formatDate(lead.follow_up_date)}
                    </div>
                  </td>

                  <td className="px-5 py-4">
                    <div className="flex items-center justify-end gap-1">
                      <button
                        type="button"
                        onClick={() => onView?.(lead)}
                        title="View lead"
                        className="rounded-lg p-2 text-slate-400 transition hover:bg-indigo-50 hover:text-indigo-600"
                      >
                        <Eye size={17} />
                      </button>

                      {canManage && (
                        <>
                          <button
                            type="button"
                            onClick={() => onEdit?.(lead)}
                            title="Edit lead"
                            className="rounded-lg p-2 text-slate-400 transition hover:bg-blue-50 hover:text-blue-600"
                          >
                            <Pencil size={17} />
                          </button>

                          <button
                            type="button"
                            onClick={() => onDelete?.(lead)}
                            title="Delete lead"
                            className="rounded-lg p-2 text-slate-400 transition hover:bg-red-50 hover:text-red-600"
                          >
                            <Trash2 size={17} />
                          </button>
                        </>
                      )}

                      {canConvert && !converted && !lost && (
                        <button
                          type="button"
                          onClick={() => onConvert?.(lead)}
                          title="Convert to customer"
                          className="rounded-lg p-2 text-slate-400 transition hover:bg-emerald-50 hover:text-emerald-600"
                        >
                          <ArrowRightCircle size={18} />
                        </button>
                      )}

                      {converted && (
                        <span className="px-2 text-xs font-semibold text-emerald-600">
                          Converted
                        </span>
                      )}

                      {lost && (
                        <span className="px-2 text-xs text-slate-400">
                          Closed
                        </span>
                      )}
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <div className="border-t border-slate-100 px-5 py-3">
        <p className="text-xs text-slate-500">
          Showing {leads.length} lead{leads.length === 1 ? "" : "s"} on this page
        </p>
      </div>
    </div>
  );
};

export default LeadTable;