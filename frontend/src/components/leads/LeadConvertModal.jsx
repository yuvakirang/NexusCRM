
import {
  ArrowRightCircle,
  X,
  UserRound,
  Building2,
  Mail,
  AlertCircle,
} from "lucide-react";

const LeadConvertModal = ({
  lead,
  onClose,
  onConfirm,
  converting = false,
  error = "",
}) => {
  if (!lead) return null;

  const leadName = `${lead.first_name || ""} ${lead.last_name || ""}`.trim();

  const isUnavailable = ["converted", "lost"].includes(lead.status);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-sm">
      <div className="w-full max-w-md overflow-hidden rounded-2xl bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-100 px-6 py-5">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
              <ArrowRightCircle size={23} />
            </div>

            <div>
              <h2 className="text-lg font-semibold text-slate-900">
                Convert Lead
              </h2>
              <p className="mt-0.5 text-sm text-slate-500">
                Create a customer from this lead
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={converting}
            className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 disabled:opacity-50"
            aria-label="Close dialog"
          >
            <X size={19} />
          </button>
        </div>

        <div className="space-y-5 px-6 py-6">
          <div>
            <p className="text-sm leading-6 text-slate-600">
              Are you sure you want to convert this lead into a customer?
            </p>
          </div>

          <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white text-indigo-600 shadow-sm">
                <UserRound size={19} />
              </div>

              <div className="min-w-0">
                <p className="truncate text-sm font-semibold text-slate-900">
                  {leadName || "Unnamed Lead"}
                </p>

                <div className="mt-1 flex items-center gap-1.5 text-xs text-slate-500">
                  <Mail size={12} />
                  <span className="truncate">{lead.email}</span>
                </div>
              </div>
            </div>

            {lead.company_name && (
              <div className="mt-3 flex items-center gap-2 border-t border-slate-200 pt-3 text-sm text-slate-600">
                <Building2 size={15} className="text-slate-400" />
                {lead.company_name}
              </div>
            )}
          </div>

          <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-4">
            <p className="text-sm font-semibold text-emerald-800">
              What happens next?
            </p>

            <ul className="mt-2 space-y-2 text-sm text-emerald-700">
              <li>• A new customer record will be created.</li>
              <li>• The lead status will change to Converted.</li>
              <li>• The lead will be linked to the new customer.</li>
            </ul>
          </div>

          {isUnavailable && (
            <div className="flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50 p-3 text-sm text-amber-800">
              <AlertCircle size={17} className="mt-0.5 shrink-0" />
              This lead cannot be converted because its status is{" "}
              {lead.status}.
            </div>
          )}

          {error && (
            <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
              {error}
            </div>
          )}
        </div>

        <div className="flex justify-end gap-3 border-t border-slate-100 bg-slate-50/80 px-6 py-4">
          <button
            type="button"
            onClick={onClose}
            disabled={converting}
            className="rounded-xl border border-slate-200 bg-white px-5 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-100 disabled:opacity-50"
          >
            Cancel
          </button>

          <button
            type="button"
            onClick={onConfirm}
            disabled={converting || isUnavailable}
            className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <ArrowRightCircle size={17} />
            {converting ? "Converting..." : "Confirm Conversion"}
          </button>
        </div>
      </div>
    </div>
  );
};

export default LeadConvertModal;