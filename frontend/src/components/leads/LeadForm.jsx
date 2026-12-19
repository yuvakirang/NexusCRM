
import { useEffect, useState } from "react";
import { X, UserRound, Building2, CalendarDays } from "lucide-react";

const initialForm = {
  first_name: "",
  last_name: "",
  email: "",
  phone: "",
  company_name: "",
  job_title: "",
  website: "",
  source: "other",
  status: "new",
  priority: "medium",
  estimated_value: "0",
  assigned_to: "",
  follow_up_date: "",
  notes: "",
};

const sources = [
  { value: "website", label: "Website" },
  { value: "referral", label: "Referral" },
  { value: "social_media", label: "Social Media" },
  { value: "email", label: "Email" },
  { value: "phone", label: "Phone" },
  { value: "advertisement", label: "Advertisement" },
  { value: "other", label: "Other" },
];

const statuses = [
  { value: "new", label: "New" },
  { value: "contacted", label: "Contacted" },
  { value: "qualified", label: "Qualified" },
  { value: "proposal", label: "Proposal" },
  { value: "negotiation", label: "Negotiation" },
  { value: "converted", label: "Converted" },
  { value: "lost", label: "Lost" },
];

const priorities = [
  { value: "low", label: "Low" },
  { value: "medium", label: "Medium" },
  { value: "high", label: "High" },
  { value: "urgent", label: "Urgent" },
];

const inputClass =
  "w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 disabled:cursor-not-allowed disabled:bg-slate-100";

const labelClass =
  "mb-1.5 block text-sm font-medium text-slate-700";

const getLocalDateTime = (value) => {
  if (!value) return "";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "";

  const offset = date.getTimezoneOffset() * 60000;

  return new Date(date.getTime() - offset)
    .toISOString()
    .slice(0, 16);
};

const LeadForm = ({
  lead = null,
  employees = [],
  canAssign = false,
  onClose,
  onSave,
  saving = false,
}) => {
  const [form, setForm] = useState(initialForm);
  const [error, setError] = useState("");

  const isEditing = Boolean(lead);

  useEffect(() => {
    if (!lead) {
      setForm(initialForm);
      return;
    }

    setForm({
      first_name: lead.first_name || "",
      last_name: lead.last_name || "",
      email: lead.email || "",
      phone: lead.phone || "",
      company_name: lead.company_name || "",
      job_title: lead.job_title || "",
      website: lead.website || "",
      source: lead.source || "other",
      status: lead.status || "new",
      priority: lead.priority || "medium",
      estimated_value: lead.estimated_value ?? "0",
      assigned_to: lead.assigned_to
        ? String(lead.assigned_to)
        : "",
      follow_up_date: getLocalDateTime(lead.follow_up_date),
      notes: lead.notes || "",
    });
  }, [lead]);

  const handleChange = (event) => {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));

    if (error) setError("");
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");

    if (!form.first_name.trim() || !form.last_name.trim()) {
      setError("First name and last name are required.");
      return;
    }

    if (!form.email.trim()) {
      setError("Email address is required.");
      return;
    }

    const estimatedValue = Number(form.estimated_value);

    if (!Number.isFinite(estimatedValue) || estimatedValue < 0) {
      setError("Estimated value must be a valid non-negative number.");
      return;
    }

    const payload = {
      ...form,
      first_name: form.first_name.trim(),
      last_name: form.last_name.trim(),
      email: form.email.trim().toLowerCase(),
      phone: form.phone.trim(),
      company_name: form.company_name.trim(),
      job_title: form.job_title.trim(),
      website: form.website.trim(),
      estimated_value: estimatedValue.toFixed(2),
      assigned_to: canAssign && form.assigned_to
        ? Number(form.assigned_to)
        : null,
      follow_up_date: form.follow_up_date
        ? new Date(form.follow_up_date).toISOString()
        : null,
      notes: form.notes.trim(),
    };

    try {
      await onSave(payload);
    } catch (err) {
      const data = err?.response?.data;

      if (typeof data === "string") {
        setError(data);
      } else if (data && typeof data === "object") {
        const firstError = Object.entries(data)
          .map(([field, messages]) => {
            const message = Array.isArray(messages)
              ? messages.join(" ")
              : String(messages);

            return `${field}: ${message}`;
          })
          .join(" ");

        setError(firstError || "Unable to save this lead.");
      } else {
        setError("Unable to save this lead. Please try again.");
      }
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-sm">
      <div className="flex max-h-[92vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-100 px-6 py-5">
          <div>
            <h2 className="text-xl font-semibold tracking-tight text-slate-900">
              {isEditing ? "Edit Lead" : "Create New Lead"}
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              {isEditing
                ? "Update lead information and sales progress."
                : "Add a new prospect to your sales pipeline."}
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={saving}
            className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 disabled:opacity-50"
            aria-label="Close form"
          >
            <X size={20} />
          </button>
        </div>

        <form
          onSubmit={handleSubmit}
          className="flex min-h-0 flex-1 flex-col"
        >
          <div className="flex-1 space-y-6 overflow-y-auto px-6 py-5">
            {error && (
              <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                {error}
              </div>
            )}

            <section>
              <div className="mb-4 flex items-center gap-2">
                <UserRound size={18} className="text-indigo-600" />
                <h3 className="font-semibold text-slate-900">
                  Contact Information
                </h3>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className={labelClass}>
                    First Name <span className="text-red-500">*</span>
                  </label>
                  <input
                    name="first_name"
                    value={form.first_name}
                    onChange={handleChange}
                    className={inputClass}
                    placeholder="Enter first name"
                    required
                    disabled={saving}
                  />
                </div>

                <div>
                  <label className={labelClass}>
                    Last Name <span className="text-red-500">*</span>
                  </label>
                  <input
                    name="last_name"
                    value={form.last_name}
                    onChange={handleChange}
                    className={inputClass}
                    placeholder="Enter last name"
                    required
                    disabled={saving}
                  />
                </div>

                <div>
                  <label className={labelClass}>
                    Email Address <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="email"
                    name="email"
                    value={form.email}
                    onChange={handleChange}
                    className={inputClass}
                    placeholder="name@company.com"
                    required
                    disabled={saving}
                  />
                </div>

                <div>
                  <label className={labelClass}>Phone Number</label>
                  <input
                    type="tel"
                    name="phone"
                    value={form.phone}
                    onChange={handleChange}
                    className={inputClass}
                    placeholder="Enter phone number"
                    disabled={saving}
                  />
                </div>
              </div>
            </section>

            <div className="border-t border-slate-100" />

            <section>
              <div className="mb-4 flex items-center gap-2">
                <Building2 size={18} className="text-indigo-600" />
                <h3 className="font-semibold text-slate-900">
                  Company Information
                </h3>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className={labelClass}>Company Name</label>
                  <input
                    name="company_name"
                    value={form.company_name}
                    onChange={handleChange}
                    className={inputClass}
                    placeholder="Enter company name"
                    disabled={saving}
                  />
                </div>

                <div>
                  <label className={labelClass}>Job Title</label>
                  <input
                    name="job_title"
                    value={form.job_title}
                    onChange={handleChange}
                    className={inputClass}
                    placeholder="e.g. Marketing Manager"
                    disabled={saving}
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className={labelClass}>Website</label>
                  <input
                    type="url"
                    name="website"
                    value={form.website}
                    onChange={handleChange}
                    className={inputClass}
                    placeholder="https://example.com"
                    disabled={saving}
                  />
                </div>
              </div>
            </section>

            <div className="border-t border-slate-100" />

            <section>
              <div className="mb-4 flex items-center gap-2">
                <CalendarDays size={18} className="text-indigo-600" />
                <h3 className="font-semibold text-slate-900">
                  Lead Management
                </h3>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className={labelClass}>Lead Source</label>
                  <select
                    name="source"
                    value={form.source}
                    onChange={handleChange}
                    className={inputClass}
                    disabled={saving}
                  >
                    {sources.map((source) => (
                      <option key={source.value} value={source.value}>
                        {source.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className={labelClass}>Status</label>
                  <select
                    name="status"
                    value={form.status}
                    onChange={handleChange}
                    className={inputClass}
                    disabled={saving}
                  >
                    {statuses.map((status) => (
                      <option key={status.value} value={status.value}>
                        {status.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className={labelClass}>Priority</label>
                  <select
                    name="priority"
                    value={form.priority}
                    onChange={handleChange}
                    className={inputClass}
                    disabled={saving}
                  >
                    {priorities.map((priority) => (
                      <option key={priority.value} value={priority.value}>
                        {priority.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className={labelClass}>Estimated Value (₹)</label>
                  <input
                    type="number"
                    name="estimated_value"
                    value={form.estimated_value}
                    onChange={handleChange}
                    min="0"
                    step="0.01"
                    className={inputClass}
                    placeholder="0.00"
                    disabled={saving}
                  />
                </div>

                {canAssign && (
                  <div>
                    <label className={labelClass}>Assign To</label>
                    <select
                      name="assigned_to"
                      value={form.assigned_to}
                      onChange={handleChange}
                      className={inputClass}
                      disabled={saving}
                    >
                      <option value="">Unassigned</option>

                      {employees
                        .filter((employee) => employee.is_active)
                        .map((employee) => {
                          const fullName = [
                            employee.first_name,
                            employee.last_name,
                          ]
                            .filter(Boolean)
                            .join(" ");

                          return (
                            <option
                              key={employee.id}
                              value={employee.id}
                            >
                              {fullName || employee.username}
                              {" "}({employee.role})
                            </option>
                          );
                        })}
                    </select>
                  </div>
                )}

                <div>
                  <label className={labelClass}>Follow-up Date</label>
                  <input
                    type="datetime-local"
                    name="follow_up_date"
                    value={form.follow_up_date}
                    onChange={handleChange}
                    className={inputClass}
                    disabled={saving}
                  />
                </div>
              </div>
            </section>

            <div>
              <label className={labelClass}>Additional Notes</label>
              <textarea
                name="notes"
                value={form.notes}
                onChange={handleChange}
                rows={4}
                className={`${inputClass} resize-y`}
                placeholder="Add relevant details, requirements, or conversation notes..."
                disabled={saving}
              />
            </div>
          </div>

          <div className="flex justify-end gap-3 border-t border-slate-100 bg-slate-50/80 px-6 py-4">
            <button
              type="button"
              onClick={onClose}
              disabled={saving}
              className="rounded-xl border border-slate-200 bg-white px-5 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-100 disabled:opacity-50"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={saving}
              className="rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {saving
                ? "Saving..."
                : isEditing
                  ? "Save Changes"
                  : "Create Lead"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default LeadForm;