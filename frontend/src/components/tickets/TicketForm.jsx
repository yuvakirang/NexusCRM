
import { useEffect, useState } from "react";
import { X, Save, LoaderCircle } from "lucide-react";

const initialForm = {
  customer: "",
  subject: "",
  description: "",
  category: "general",
  priority: "medium",
  status: "open",
  assigned_to: "",
  sla_due_at: "",
};

const CATEGORIES = [
  ["technical", "Technical Support"],
  ["billing", "Billing"],
  ["general", "General Inquiry"],
  ["account", "Account"],
  ["other", "Other"],
];

const PRIORITIES = [
  ["low", "Low"],
  ["medium", "Medium"],
  ["high", "High"],
  ["urgent", "Urgent"],
];

const STATUSES = [
  ["open", "Open"],
  ["in_progress", "In Progress"],
  ["waiting", "Waiting on Customer"],
  ["resolved", "Resolved"],
  ["closed", "Closed"],
];

export default function TicketForm({
  isOpen,
  onClose,
  onSubmit,
  ticket,
  customers = [],
  employees = [],
  canAssign = false,
  canEditStatus = false,
  saving = false,
}) {
  const [form, setForm] = useState(initialForm);
  const [errors, setErrors] = useState({});

  const isEditing = Boolean(ticket);

  useEffect(() => {
    if (!isOpen) return;

    if (ticket) {
      setForm({
        customer: String(ticket.customer || ""),
        subject: ticket.subject || "",
        description: ticket.description || "",
        category: ticket.category || "general",
        priority: ticket.priority || "medium",
        status: ticket.status || "open",
        assigned_to: ticket.assigned_to
          ? String(ticket.assigned_to)
          : "",
        sla_due_at: ticket.sla_due_at
          ? ticket.sla_due_at.slice(0, 16)
          : "",
      });
    } else {
      setForm(initialForm);
    }

    setErrors({});
  }, [ticket, isOpen]);

  const updateField = (field, value) => {
    setForm((previous) => ({ ...previous, [field]: value }));
    setErrors((previous) => ({
      ...previous,
      [field]: "",
      non_field_errors: "",
    }));
  };

  const validate = () => {
    const next = {};

    if (!form.customer) next.customer = "Select a customer.";
    if (!form.subject.trim()) next.subject = "Subject is required.";
    if (!form.description.trim()) {
      next.description = "Description is required.";
    }

    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!validate()) return;

    const payload = {
      subject: form.subject.trim(),
      description: form.description.trim(),
      category: form.category,
      priority: form.priority,
    };

    if (!isEditing) {
      payload.customer = Number(form.customer);
    }

    if (canEditStatus) {
      payload.status = form.status;
    }

    if (canAssign) {
      payload.assigned_to = form.assigned_to
        ? Number(form.assigned_to)
        : null;
    }

    if (form.sla_due_at) {
      payload.sla_due_at = new Date(form.sla_due_at).toISOString();
    } else if (canAssign) {
      payload.sla_due_at = null;
    }

    try {
      await onSubmit(payload);
    } catch (error) {
      const data = error?.response?.data || {};
      const fieldErrors = {};

      Object.entries(data).forEach(([key, value]) => {
        fieldErrors[key] = Array.isArray(value)
          ? value.join(" ")
          : typeof value === "string"
            ? value
            : JSON.stringify(value);
      });

      setErrors(
        Object.keys(fieldErrors).length
          ? fieldErrors
          : { non_field_errors: "Unable to save ticket." }
      );
    }
  };

  if (!isOpen) return null;

  const inputClass =
    "w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-800 outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 disabled:bg-slate-100";

  const labelClass = "mb-2 block text-sm font-semibold text-slate-700";
  const errorClass = "mt-1 text-xs text-red-600";

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-sm">
      <div className="flex max-h-[92vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-100 px-6 py-5">
          <div>
            <h2 className="text-xl font-bold text-slate-900">
              {isEditing ? "Edit Ticket" : "Create Support Ticket"}
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              {isEditing
                ? "Update support ticket information."
                : "Create a new customer support request."}
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={saving}
            className="rounded-lg p-2 text-slate-400 hover:bg-slate-100"
          >
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="overflow-y-auto px-6 py-6">
          {errors.non_field_errors && (
            <div className="mb-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
              {errors.non_field_errors}
            </div>
          )}

          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            <div className="md:col-span-2">
              <label className={labelClass}>Customer *</label>
              <select
                className={inputClass}
                value={form.customer}
                onChange={(e) => updateField("customer", e.target.value)}
                disabled={saving || isEditing || customers.length === 0}
              >
                <option value="">Select customer</option>
                {customers.map((customer) => (
                  <option key={customer.id} value={customer.id}>
                    {customer.first_name} {customer.last_name}
                    {customer.company_name
                      ? ` — ${customer.company_name}`
                      : ""}
                  </option>
                ))}
              </select>
              {errors.customer && <p className={errorClass}>{errors.customer}</p>}
            </div>

            <div className="md:col-span-2">
              <label className={labelClass}>Subject *</label>
              <input
                className={inputClass}
                value={form.subject}
                onChange={(e) => updateField("subject", e.target.value)}
                maxLength={200}
                placeholder="Briefly describe the issue"
                disabled={saving}
              />
              {errors.subject && <p className={errorClass}>{errors.subject}</p>}
            </div>

            <div className="md:col-span-2">
              <label className={labelClass}>Description *</label>
              <textarea
                className={inputClass}
                rows={4}
                value={form.description}
                onChange={(e) => updateField("description", e.target.value)}
                placeholder="Describe the customer's issue..."
                disabled={saving}
              />
              {errors.description && (
                <p className={errorClass}>{errors.description}</p>
              )}
            </div>

            <div>
              <label className={labelClass}>Category</label>
              <select
                className={inputClass}
                value={form.category}
                onChange={(e) => updateField("category", e.target.value)}
                disabled={saving}
              >
                {CATEGORIES.map(([value, label]) => (
                  <option key={value} value={value}>{label}</option>
                ))}
              </select>
            </div>

            <div>
              <label className={labelClass}>Priority</label>
              <select
                className={inputClass}
                value={form.priority}
                onChange={(e) => updateField("priority", e.target.value)}
                disabled={saving}
              >
                {PRIORITIES.map(([value, label]) => (
                  <option key={value} value={value}>{label}</option>
                ))}
              </select>
            </div>

            {canEditStatus && (
              <div>
                <label className={labelClass}>Status</label>
                <select
                  className={inputClass}
                  value={form.status}
                  onChange={(e) => updateField("status", e.target.value)}
                  disabled={saving}
                >
                  {STATUSES.map(([value, label]) => (
                    <option key={value} value={value}>{label}</option>
                  ))}
                </select>
              </div>
            )}

            {canAssign && (
              <>
                <div>
                  <label className={labelClass}>Assign Support Agent</label>
                  <select
                    className={inputClass}
                    value={form.assigned_to}
                    onChange={(e) => updateField("assigned_to", e.target.value)}
                    disabled={saving}
                  >
                    <option value="">Unassigned</option>
                    {employees
                      .filter((employee) => employee.role === "support_agent")
                      .map((employee) => (
                        <option key={employee.id} value={employee.id}>
                          {employee.username}
                        </option>
                      ))}
                  </select>
                </div>

                <div>
                  <label className={labelClass}>SLA Due Date</label>
                  <input
                    type="datetime-local"
                    className={inputClass}
                    value={form.sla_due_at}
                    onChange={(e) => updateField("sla_due_at", e.target.value)}
                    disabled={saving}
                  />
                </div>
              </>
            )}
          </div>

          <div className="mt-7 flex justify-end gap-3 border-t border-slate-100 pt-5">
            <button
              type="button"
              onClick={onClose}
              disabled={saving}
              className="rounded-xl border border-slate-200 px-5 py-2.5 text-sm font-semibold text-slate-600 hover:bg-slate-50"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={saving || customers.length === 0}
              className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-60"
            >
              {saving ? (
                <LoaderCircle size={17} className="animate-spin" />
              ) : (
                <Save size={17} />
              )}
              {saving ? "Saving..." : isEditing ? "Save Changes" : "Create Ticket"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}