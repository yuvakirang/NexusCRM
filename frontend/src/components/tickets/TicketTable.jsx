
import {
  Eye,
  Pencil,
  Trash2,
  AlertCircle,
  Clock,
  CheckCircle2,
} from "lucide-react";

const statusStyles = {
  open: "bg-blue-50 text-blue-700",
  in_progress: "bg-amber-50 text-amber-700",
  waiting: "bg-violet-50 text-violet-700",
  resolved: "bg-emerald-50 text-emerald-700",
  closed: "bg-slate-100 text-slate-600",
};

const priorityStyles = {
  low: "bg-slate-100 text-slate-600",
  medium: "bg-blue-50 text-blue-700",
  high: "bg-orange-50 text-orange-700",
  urgent: "bg-red-50 text-red-700",
};

const formatLabel = (value = "") =>
  value.replaceAll("_", " ").replace(/\b\w/g, (char) => char.toUpperCase());

const formatDate = (value) =>
  value
    ? new Date(value).toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      })
    : "Not scheduled";

export default function TicketTable({
  tickets = [],
  loading,
  canManage,
  onView,
  onEdit,
  onDelete,
}) {
  if (loading) {
    return (
      <div className="p-12 text-center text-sm text-slate-500">
        Loading tickets...
      </div>
    );
  }

  if (!tickets.length) {
    return (
      <div className="p-12 text-center">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-slate-100 text-slate-400">
          <AlertCircle size={23} />
        </div>
        <h3 className="mt-3 font-semibold text-slate-800">No tickets found</h3>
        <p className="mt-1 text-sm text-slate-500">
          Try changing your search or filters.
        </p>
      </div>
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[950px] text-left">
        <thead className="bg-slate-50 text-[11px] uppercase tracking-wider text-slate-400">
          <tr>
            {[
              "Ticket",
              "Customer",
              "Priority",
              "Status",
              "Assigned To",
              "SLA Due",
              "Actions",
            ].map((heading) => (
              <th key={heading} className="px-5 py-4 font-semibold">
                {heading}
              </th>
            ))}
          </tr>
        </thead>

        <tbody className="divide-y divide-slate-100">
          {tickets.map((ticket) => (
            <tr key={ticket.id} className="transition hover:bg-slate-50/70">
              <td className="px-5 py-4">
                <button
                  onClick={() => onView(ticket)}
                  className="text-left"
                >
                  <p className="text-xs font-semibold text-blue-600">
                    {ticket.ticket_number}
                  </p>
                  <p className="mt-1 max-w-[260px] truncate text-sm font-semibold text-slate-800">
                    {ticket.subject}
                  </p>
                </button>
              </td>

              <td className="px-5 py-4 text-sm text-slate-600">
                {ticket.customer_name || "—"}
              </td>

              <td className="px-5 py-4">
                <span className={`rounded-full px-2.5 py-1 text-[10px] font-semibold ${priorityStyles[ticket.priority] || priorityStyles.medium}`}>
                  {formatLabel(ticket.priority)}
                </span>
              </td>

              <td className="px-5 py-4">
                <span className={`rounded-full px-2.5 py-1 text-[10px] font-semibold ${statusStyles[ticket.status] || statusStyles.open}`}>
                  {formatLabel(ticket.status)}
                </span>
              </td>

              <td className="px-5 py-4 text-sm text-slate-600">
                {ticket.assigned_to_username || "Unassigned"}
              </td>

              <td className="px-5 py-4 text-xs text-slate-500">
                <span className="flex items-center gap-1.5">
                  {ticket.sla_due_at ? <Clock size={13} /> : <CheckCircle2 size={13} />}
                  {formatDate(ticket.sla_due_at)}
                </span>
              </td>

              <td className="px-5 py-4">
                <div className="flex items-center gap-1">
                  <button
                    onClick={() => onView(ticket)}
                    title="View ticket"
                    className="rounded-lg p-2 text-slate-400 hover:bg-blue-50 hover:text-blue-600"
                  >
                    <Eye size={16} />
                  </button>

                  {canManage && (
                    <>
                      <button
                        onClick={() => onEdit(ticket)}
                        title="Edit ticket"
                        className="rounded-lg p-2 text-slate-400 hover:bg-amber-50 hover:text-amber-600"
                      >
                        <Pencil size={16} />
                      </button>

                      <button
                        onClick={() => onDelete(ticket)}
                        title="Delete ticket"
                        className="rounded-lg p-2 text-slate-400 hover:bg-red-50 hover:text-red-600"
                      >
                        <Trash2 size={16} />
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
  );
}