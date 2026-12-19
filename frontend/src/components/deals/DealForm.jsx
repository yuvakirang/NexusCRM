
import { useEffect, useMemo, useState } from "react";
import { X, Save, LoaderCircle } from "lucide-react";

const STAGES = [
  { value: "qualification", label: "Qualification" },
  { value: "needs_analysis", label: "Needs Analysis" },
  { value: "proposal", label: "Proposal" },
  { value: "negotiation", label: "Negotiation" },
  { value: "won", label: "Won" },
  { value: "lost", label: "Lost" },
];

const initialForm = {
  name: "",
  customer: "",
  lead: "",
  amount: "",
  stage: "qualification",
  probability: 10,
  expected_close_date: "",
  assigned_to: "",
  description: "",
};

export default function DealForm({
  isOpen,
  onClose,
  onSubmit,
  deal,
  customers = [],
  leads = [],
  employees = [],
  canAssign = false,
  saving = false,
}) {
  const [form, setForm] = useState(initialForm);
  const [errors, setErrors] = useState({});

  const isEditing = Boolean(deal);

  useEffect(() => {
    if (!isOpen) return;

    if (deal) {
      setForm({
        name: deal.name || "",
        customer: deal.customer ? String(deal.customer) : "",
        lead: deal.lead ? String(deal.lead) : "",
        amount: deal.amount || "",
        stage: deal.stage || "qualification",
        probability: deal.probability ?? 10,
        expected_close_date: deal.expected_close_date || "",
        assigned_to: deal.assigned_to
          ? String(deal.assigned_to)
          : "",
        description: deal.description || "",
      });
    } else {
      setForm(initialForm);
    }

    setErrors({});
  }, [deal, isOpen]);

  const selectedCustomer = useMemo(
    () => customers.find(
      (customer) => String(customer.id) === form.customer
    ),
    [customers, form.customer]
  );

  const availableLeads = useMemo(() => {
    return leads.filter((lead) => {
      if (lead.status !== "converted") return false;

      // A converted lead must belong to the selected customer.
      if (
        form.customer &&
        String(lead.customer) !== form.customer
      ) {
        return false;
      }

      // A lead already linked to another deal cannot be reused.
      if (
        deal &&
        String(deal.lead) === String(lead.id)
      ) {
        return true;
      }

      return !lead.has_deal;
    });
  }, [leads, form.customer, deal]);

  const updateField = (field, value) => {
    setForm((previous) => {
      const updated = { ...previous, [field]: value };

      if (field === "stage") {
        if (value === "won") updated.probability = 100;
        else if (value === "lost") updated.probability = 0;
        else if (
          previous.stage === "won" ||
          previous.stage === "lost"
        ) {
          updated.probability = 10;
        }
      }

      if (field === "customer") {
        updated.lead = "";
      }

      return updated;
    });

    setErrors((previous) => ({
      ...previous,
      [field]: "",
      non_field_errors: "",
    }));
  };

  const validate = () => {
    const nextErrors = {};

    if (!form.name.trim()) {
      nextErrors.name = "Deal name is required.";
    }

    if (!form.customer) {
      nextErrors.customer = "Please select a customer.";
    }

    if (!form.amount || Number(form.amount) <= 0) {
      nextErrors.amount = "Enter an amount greater than zero.";
    }

    if (
      form.probability === "" ||
      Number(form.probability) < 0 ||
      Number(form.probability) > 100
    ) {
      nextErrors.probability =
        "Probability must be between 0 and 100.";
    }

    if (
      form.stage === "won" &&
      Number(form.probability) !== 100
    ) {
      nextErrors.probability =
        "Won deals must have 100% probability.";
    }

    if (
      form.stage === "lost" &&
      Number(form.probability) !== 0
    ) {
      nextErrors.probability =
        "Lost deals must have 0% probability.";
    }
    
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (!validate()) return;

    const payload = {
      name: form.name.trim(),
      customer: Number(form.customer),
      lead: form.lead ? Number(form.lead) : null,
      amount: Number(form.amount).toFixed(2),
      stage: form.stage,
      probability: Number(form.probability),
      expected_close_date: form.expected_close_date || null,
      description: form.description.trim(),
    };

    if (canAssign && form.assigned_to) {
      payload.assigned_to = Number(form.assigned_to);
    }

    try {
      await onSubmit(payload);
    } catch (error) {
      const responseData = error?.response?.data || {};

      const fieldErrors = {};

      Object.entries(responseData).forEach(([key, value]) => {
        fieldErrors[key] = Array.isArray(value)
          ? value.join(" ")
          : typeof value === "string"
            ? value
            : JSON.stringify(value);
      });

      setErrors(
        Object.keys(fieldErrors).length
          ? fieldErrors
          : { non_field_errors: "Unable to save this deal." }
      );
    }
  };

  if (!isOpen) return null;

  const inputClass =
    "w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 disabled:bg-slate-100";

  const labelClass =
    "mb-2 block text-sm font-semibold text-slate-700";

  const errorClass = "mt-1 text-xs text-red-600";

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-sm">
      <div className="flex max-h-[92vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-100 px-6 py-5">
          <div>
            <h2 className="text-xl font-bold text-slate-900">
              {isEditing ? "Edit Deal" : "Create New Deal"}
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              {isEditing
                ? "Update the opportunity details."
                : "Add a new sales opportunity to your pipeline."}
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={saving}
            className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
          >
            <X size={20} />
          </button>
        </div>

        <form
          onSubmit={handleSubmit}
          className="overflow-y-auto px-6 py-6"
        >
          {errors.non_field_errors && (
            <div className="mb-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
              {errors.non_field_errors}
            </div>
          )}

          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            <div className="md:col-span-2">
              <label className={labelClass}>Deal Name *</label>
              <input
                className={inputClass}
                value={form.name}
                onChange={(e) => updateField("name", e.target.value)}
                placeholder="e.g. Enterprise CRM Implementation"
                maxLength={200}
                disabled={saving}
              />
              {errors.name && (
                <p className={errorClass}>{errors.name}</p>
              )}
            </div>

            <div>
              <label className={labelClass}>Customer *</label>
              <select
                className={inputClass}
                value={form.customer}
                onChange={(e) =>
                  updateField("customer", e.target.value)
                }
                disabled={saving || customers.length === 0}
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
              {errors.customer && (
                <p className={errorClass}>{errors.customer}</p>
              )}
              {customers.length === 0 && (
                <p className={errorClass}>
                  No customers are available.
                </p>
              )}
            </div>

            <div>
              <label className={labelClass}>Related Converted Lead</label>
              <select
                className={inputClass}
                value={form.lead}
                onChange={(e) => updateField("lead", e.target.value)}
                disabled={saving || !form.customer}
              >
                <option value="">No linked lead</option>
                {availableLeads.map((lead) => (
                  <option key={lead.id} value={lead.id}>
                    {lead.first_name} {lead.last_name} — {lead.email}
                  </option>
                ))}
              </select>
              <p className="mt-1 text-xs text-slate-400">
                {selectedCustomer
                  ? "Only converted leads belonging to this customer are shown."
                  : "Select a customer first."}
              </p>
              {errors.lead && (
                <p className={errorClass}>{errors.lead}</p>
              )}
            </div>

            <div>
              <label className={labelClass}>Deal Amount (₹) *</label>
              <input
                type="number"
                min="0.01"
                step="0.01"
                className={inputClass}
                value={form.amount}
                onChange={(e) => updateField("amount", e.target.value)}
                placeholder="75000"
                disabled={saving}
              />
              {errors.amount && (
                <p className={errorClass}>{errors.amount}</p>
              )}
            </div>

            <div>
              <label className={labelClass}>Deal Stage *</label>
              <select
                className={inputClass}
                value={form.stage}
                onChange={(e) => updateField("stage", e.target.value)}
                disabled={saving}
              >
                {STAGES.map((stage) => (
                  <option key={stage.value} value={stage.value}>
                    {stage.label}
                  </option>
                ))}
              </select>
              {errors.stage && (
                <p className={errorClass}>{errors.stage}</p>
              )}
            </div>

            <div>
              <label className={labelClass}>Probability (%) *</label>
              <input
                type="number"
                min="0"
                max="100"
                className={inputClass}
                value={form.probability}
                onChange={(e) =>
                  updateField("probability", e.target.value)
                }
                disabled={saving || ["won", "lost"].includes(form.stage)}
              />
              {errors.probability && (
                <p className={errorClass}>{errors.probability}</p>
              )}
              {["won", "lost"].includes(form.stage) && (
                <p className="mt-1 text-xs text-slate-400">
                  Probability is fixed for won and lost deals.
                </p>
              )}
            </div>

            <div>
              <label className={labelClass}>Expected Close Date</label>
              <input
                type="date"
                className={inputClass}
                value={form.expected_close_date}
                onChange={(e) =>
                  updateField("expected_close_date", e.target.value)
                }
                disabled={saving}
              />
              {errors.expected_close_date && (
                <p className={errorClass}>
                  {errors.expected_close_date}
                </p>
              )}
            </div>

            {canAssign && (
              <div>
                <label className={labelClass}>Assign Employee</label>
                <select
                  className={inputClass}
                  value={form.assigned_to}
                  onChange={(e) =>
                    updateField("assigned_to", e.target.value)
                  }
                  disabled={saving}
                >
                  <option value="">Select employee</option>
                  {employees.map((employee) => (
                    <option key={employee.id} value={employee.id}>
                      {employee.username} — {employee.role}
                    </option>
                  ))}
                </select>
                {errors.assigned_to && (
                  <p className={errorClass}>{errors.assigned_to}</p>
                )}
              </div>
            )}

            <div className="md:col-span-2">
              <label className={labelClass}>Description</label>
              <textarea
                className={inputClass}
                rows={4}
                value={form.description}
                onChange={(e) =>
                  updateField("description", e.target.value)
                }
                placeholder="Add deal details, requirements, and notes..."
                disabled={saving}
              />
              {errors.description && (
                <p className={errorClass}>{errors.description}</p>
              )}
            </div>
          </div>

          <div className="mt-7 flex justify-end gap-3 border-t border-slate-100 pt-5">
            <button
              type="button"
              onClick={onClose}
              disabled={saving}
              className="rounded-xl border border-slate-200 px-5 py-2.5 text-sm font-semibold text-slate-600 transition hover:bg-slate-50 disabled:opacity-50"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={saving || customers.length === 0}
              className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-indigo-600/20 transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {saving ? (
                <LoaderCircle size={17} className="animate-spin" />
              ) : (
                <Save size={17} />
              )}
              {saving
                ? "Saving..."
                : isEditing
                  ? "Save Changes"
                  : "Create Deal"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}