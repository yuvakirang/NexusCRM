
import { AlertTriangle, X, Trash2, UserCheck, UserX } from "lucide-react";

export default function EmployeeDeleteModal({
  employee,
  action,
  onClose,
  onConfirm,
  busy = false,
}) {
  if (!employee || !action) return null;

  const isDelete = action === "delete";
  const isActive = employee.is_active;

  const employeeName =
    [employee.first_name, employee.last_name]
      .filter(Boolean)
      .join(" ") || employee.username;

  const title = isDelete
    ? "Delete Employee?"
    : isActive
      ? "Deactivate Employee?"
      : "Activate Employee?";

  const description = isDelete
    ? `Are you sure you want to permanently delete ${employeeName} (@${employee.username})? This action cannot be undone.`
    : isActive
      ? `Are you sure you want to deactivate ${employeeName}'s account? They will no longer be able to log in.`
      : `Are you sure you want to activate ${employeeName}'s account? They will be able to log in again.`;

  const confirmLabel = isDelete
    ? "Delete Employee"
    : isActive
      ? "Deactivate Account"
      : "Activate Account";

  const danger = isDelete || isActive;

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-sm"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget && !busy) {
          onClose();
        }
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="employee-confirm-title"
        className="w-full max-w-md overflow-hidden rounded-2xl bg-white shadow-2xl"
      >
        <div className="flex items-start justify-between border-b border-slate-100 px-6 py-5">
          <div className="flex items-center gap-3">
            <div
              className={`flex h-11 w-11 items-center justify-center rounded-xl ${
                danger
                  ? "bg-red-50 text-red-600"
                  : "bg-emerald-50 text-emerald-600"
              }`}
            >
              {isDelete ? (
                <Trash2 size={21} />
              ) : isActive ? (
                <UserX size={21} />
              ) : (
                <UserCheck size={21} />
              )}
            </div>

            <div>
              <h2
                id="employee-confirm-title"
                className="text-lg font-bold text-slate-900"
              >
                {title}
              </h2>
              <p className="mt-0.5 text-xs text-slate-500">
                Employee account management
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={busy}
            aria-label="Close confirmation"
            className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 disabled:opacity-50"
          >
            <X size={19} />
          </button>
        </div>

        <div className="px-6 py-6">
          <p className="text-sm leading-6 text-slate-600">
            {description}
          </p>

          {isDelete && (
            <div className="mt-4 flex items-start gap-2 rounded-xl border border-red-100 bg-red-50 p-3">
              <AlertTriangle
                size={17}
                className="mt-0.5 shrink-0 text-red-600"
              />
              <p className="text-xs leading-5 text-red-700">
                All employee account information may be permanently lost.
                Please make sure this is the correct employee.
              </p>
            </div>
          )}

          <div className="mt-6 flex justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              disabled={busy}
              className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-50 disabled:opacity-50"
            >
              Cancel
            </button>

            <button
              type="button"
              onClick={onConfirm}
              disabled={busy}
              className={`flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold text-white transition disabled:cursor-not-allowed disabled:opacity-60 ${
                danger
                  ? "bg-red-600 hover:bg-red-700"
                  : "bg-emerald-600 hover:bg-emerald-700"
              }`}
            >
              {busy ? (
                "Please wait..."
              ) : (
                <>
                  {isDelete ? <Trash2 size={16} /> : null}
                  {confirmLabel}
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}