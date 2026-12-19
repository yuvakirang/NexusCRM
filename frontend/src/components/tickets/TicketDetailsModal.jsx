import { X, CalendarDays, User, Building2, Tag } from "lucide-react";
import TicketComments from "./TicketComments";

const statusLabels = {
  open: "Open",
  in_progress: "In Progress",
  waiting: "Waiting on Customer",
  resolved: "Resolved",
  closed: "Closed",
};

const priorityLabels = {
  low: "Low",
  medium: "Medium",
  high: "High",
  urgent: "Urgent",
};

const categoryLabels = {
  technical: "Technical Support",
  billing: "Billing",
  general: "General Inquiry",
  account: "Account",
  other: "Other",
};

const formatDate = (value) => {
  if (!value) return "—";

  return new Date(value).toLocaleString("en-IN", {
    dateStyle: "medium",
    timeStyle: "short",
  });
};

function DetailItem({ label, value, icon: Icon }) {
  return (
    <div className="min-w-0">
      <p className="mb-1 text-xs font-medium uppercase tracking-wide text-slate-400">
        {label}
      </p>

      <p className="flex items-center gap-2 break-words text-sm font-medium text-slate-700">
        {Icon && <Icon size={15} className="shrink-0 text-slate-400" />}
        {value || "—"}
      </p>
    </div>
  );
}

export default function TicketDetailsModal({
  isOpen,
  ticket,
  onClose,
  user,
  onCommentAdded,
}) {
  if (!isOpen || !ticket) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4">
      <div className="flex max-h-[92vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl">
        <div className="flex items-start justify-between border-b border-slate-200 px-6 py-5">
          <div className="min-w-0">
            <p className="mb-1 text-xs font-semibold uppercase tracking-wider text-blue-600">
              {ticket.ticket_number}
            </p>

            <h2 className="pr-4 text-xl font-bold text-slate-900">
              {ticket.subject}
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              Ticket details and conversation
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
            aria-label="Close"
          >
            <X size={20} />
          </button>
        </div>

        <div className="overflow-y-auto px-6 py-5">
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <DetailItem
              label="Customer"
              value={ticket.customer_name}
              icon={Building2}
            />

            <DetailItem
              label="Assigned to"
              value={ticket.assigned_to_username}
              icon={User}
            />

            <DetailItem
              label="Created by"
              value={ticket.created_by_username}
              icon={User}
            />

            <DetailItem
              label="Category"
              value={categoryLabels[ticket.category] || ticket.category}
              icon={Tag}
            />

            <DetailItem
              label="Priority"
              value={priorityLabels[ticket.priority] || ticket.priority}
            />

            <DetailItem
              label="Status"
              value={statusLabels[ticket.status] || ticket.status}
            />

            <DetailItem
              label="SLA due"
              value={formatDate(ticket.sla_due_at)}
              icon={CalendarDays}
            />

            <DetailItem
              label="Resolved at"
              value={formatDate(ticket.resolved_at)}
              icon={CalendarDays}
            />

            <DetailItem
              label="Created"
              value={formatDate(ticket.created_at)}
              icon={CalendarDays}
            />

            <DetailItem
              label="Last updated"
              value={formatDate(ticket.updated_at)}
              icon={CalendarDays}
            />
          </div>

          <div className="mt-6 rounded-xl bg-slate-50 p-4">
            <h3 className="mb-2 text-sm font-semibold text-slate-800">
              Description
            </h3>

            <p className="whitespace-pre-wrap break-words text-sm leading-6 text-slate-600">
              {ticket.description}
            </p>
          </div>

          <TicketComments
            ticket={ticket}
            user={user}
            onCommentAdded={onCommentAdded}
          />
        </div>

        <div className="flex justify-end border-t border-slate-200 px-6 py-4">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}