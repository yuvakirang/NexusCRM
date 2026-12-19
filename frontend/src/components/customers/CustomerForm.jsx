
import { useEffect, useState } from "react";
import { X, Save, Loader2 } from "lucide-react";

const emptyForm = {
  first_name: "",
  last_name: "",
  email: "",
  phone: "",
  customer_type: "individual",
  company_name: "",
  job_title: "",
  website: "",
  status: "lead",
  source: "",
  city: "",
  state: "",
  country: "",
  address: "",
  notes: "",
};

export default function CustomerForm({
  customer,
  onClose,
  onSave,
  saving = false,
}) {
  const [form, setForm] = useState(emptyForm);
  const [error, setError] = useState("");

  useEffect(() => {
    if (customer) {
      setForm({
        ...emptyForm,
        ...customer,
      });
    } else {
      setForm(emptyForm);
    }
  }, [customer]);

  const handleChange = (event) => {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");

    if (
      form.customer_type === "business" &&
      !form.company_name.trim()
    ) {
      setError("Company name is required for business customers.");
      return;
    }

    try {
      await onSave(form);
    } catch (err) {
      setError(
        err.response?.data?.email?.[0] ||
        err.response?.data?.detail ||
        "Unable to save customer. Please check the information."
      );
    }
  };

  const inputClass =
    "mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-700 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100";

  const fields = [
    ["job_title", "Job title"],
    ["website", "Website"],
    ["source", "Source"],
    ["city", "City"],
    ["state", "State"],
    ["country", "Country"],
  ];

  return (
    <div className="fixed inset-0 z-[90] flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-sm">
      <div className="flex max-h-[92vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-100 px-6 py-5">
          <div>
            <h2 className="text-lg font-bold text-slate-900">
              {customer ? "Edit customer" : "Add new customer"}
            </h2>
            <p className="mt-1 text-xs text-slate-500">
              Enter the customer information below.
            </p>
          </div>

          <button
            onClick={onClose}
            disabled={saving}
            className="rounded-lg p-2 text-slate-400 hover:bg-slate-100"
          >
            <X size={20} />
          </button>
        </div>

        <form
          onSubmit={handleSubmit}
          className="overflow-y-auto p-6"
        >
          <div className="grid gap-5 sm:grid-cols-2">
            {[
              ["first_name", "First name", true],
              ["last_name", "Last name", true],
              ["email", "Email address", true],
              ["phone", "Phone number", false],
            ].map(([name, label, required]) => (
              <label key={name} className="text-sm font-medium text-slate-700">
                {label} {required && <span className="text-rose-500">*</span>}
                <input
                  name={name}
                  type={name === "email" ? "email" : "text"}
                  value={form[name] || ""}
                  onChange={handleChange}
                  required={required}
                  className={inputClass}
                />
              </label>
            ))}

            <label className="text-sm font-medium text-slate-700">
              Customer type *
              <select
                name="customer_type"
                value={form.customer_type}
                onChange={handleChange}
                className={inputClass}
              >
                <option value="individual">Individual</option>
                <option value="business">Business</option>
              </select>
            </label>

            <label className="text-sm font-medium text-slate-700">
              Status *
              <select
                name="status"
                value={form.status}
                onChange={handleChange}
                className={inputClass}
              >
                {["lead", "prospect", "active", "inactive", "lost"].map((status) => (
                  <option key={status} value={status}>
                    {status.charAt(0).toUpperCase() + status.slice(1)}
                  </option>
                ))}
              </select>
            </label>

            {form.customer_type === "business" && (
              <label className="text-sm font-medium text-slate-700 sm:col-span-2">
                Company name *
                <input
                  name="company_name"
                  value={form.company_name || ""}
                  onChange={handleChange}
                  required
                  className={inputClass}
                />
              </label>
            )}

            {fields.map(([name, label]) => (
              <label key={name} className="text-sm font-medium text-slate-700">
                {label}
                <input
                  name={name}
                  value={form[name] || ""}
                  onChange={handleChange}
                  className={inputClass}
                />
              </label>
            ))}

            <label className="text-sm font-medium text-slate-700 sm:col-span-2">
              Address
              <textarea
                name="address"
                rows={2}
                value={form.address || ""}
                onChange={handleChange}
                className={inputClass}
              />
            </label>

            <label className="text-sm font-medium text-slate-700 sm:col-span-2">
              Notes
              <textarea
                name="notes"
                rows={3}
                value={form.notes || ""}
                onChange={handleChange}
                className={inputClass}
              />
            </label>
          </div>

          {error && (
            <div className="mt-5 rounded-xl bg-rose-50 p-3 text-sm text-rose-700">
              {error}
            </div>
          )}

          <div className="mt-6 flex justify-end gap-3 border-t border-slate-100 pt-5">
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
              disabled={saving}
              className="flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-60"
            >
              {saving ? (
                <Loader2 size={16} className="animate-spin" />
              ) : (
                <Save size={16} />
              )}

              {saving
                ? "Saving..."
                : customer
                  ? "Save changes"
                  : "Create customer"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}