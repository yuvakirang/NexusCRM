
import { AlertTriangle, X, Trash2, Loader2 } from "lucide-react";

export default function CustomerDeleteModal({
  customer,
  onClose,
  onConfirm,
  deleting = false,
  error = "",
}) {
  if (!customer) return null;

  const customerName = [
    customer.first_name,
    customer.last_name,
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-sm">
      <div className="w-full max-w-md overflow-hidden rounded-2xl bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
          <h2 className="text-lg font-bold text-slate-900">
            Delete customer?
          </h2>

          <button
            onClick={onClose}
            disabled={deleting}
            className="rounded-lg p-2 text-slate-400 hover:bg-slate-100"
          >
            <X size={19} />
          </button>
        </div>

        <div className="p-6">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-rose-50 text-rose-600">
            <AlertTriangle size={24} />
          </div>

          <p className="mt-4 text-sm leading-6 text-slate-600">
            Are you sure you want to delete{" "}
            <strong className="text-slate-900">
              {customerName}
            </strong>
            ? This action cannot be undone.
          </p>

          {error && (
            <div className="mt-4 rounded-lg bg-rose-50 p-3 text-sm text-rose-700">
              {error}
            </div>
          )}
        </div>

        <div className="flex justify-end gap-3 border-t border-slate-100 bg-slate-50 px-6 py-4">
          <button
            onClick={onClose}
            disabled={deleting}
            className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-600 hover:bg-slate-100 disabled:opacity-50"
          >
            Cancel
          </button>

          <button
            onClick={onConfirm}
            disabled={deleting}
            className="flex items-center gap-2 rounded-xl bg-rose-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-rose-700 disabled:opacity-60"
          >
            {deleting ? (
              <Loader2 size={16} className="animate-spin" />
            ) : (
              <Trash2 size={16} />
            )}

            {deleting ? "Deleting..." : "Delete customer"}
          </button>
        </div>
      </div>
    </div>
  );
}