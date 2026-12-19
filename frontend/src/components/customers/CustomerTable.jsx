
import {
  Eye,
  Pencil,
  Trash2,
  Building2,
  UserRound,
  Mail,
  Phone,
} from "lucide-react";

export default function CustomerTable({
  customers = [],
  canManage = false,
  onView,
  onEdit,
  onDelete,
  loading = false,
}) {
  const initials = (customer) =>
    `${customer.first_name?.[0] || ""}${customer.last_name?.[0] || ""}`.toUpperCase();

  const statusColors = {
    lead: "bg-blue-50 text-blue-700",
    prospect: "bg-violet-50 text-violet-700",
    active: "bg-emerald-50 text-emerald-700",
    inactive: "bg-slate-100 text-slate-600",
    lost: "bg-rose-50 text-rose-700",
  };

  if (loading) {
    return (
      <div className="flex min-h-48 items-center justify-center text-sm text-slate-500">
        Loading customers...
      </div>
    );
  }

  if (!customers.length) {
    return (
      <div className="py-16 text-center">
        <UserRound size={35} className="mx-auto text-slate-300" />
        <h3 className="mt-3 font-semibold text-slate-800">
          No customers found
        </h3>
        <p className="mt-1 text-sm text-slate-500">
          Try changing your search or filters.
        </p>
      </div>
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[850px] text-left">
        <thead className="bg-slate-50 text-[11px] uppercase tracking-wider text-slate-400">
          <tr>
            <th className="px-5 py-4 font-semibold">Customer</th>
            <th className="px-5 py-4 font-semibold">Contact</th>
            <th className="px-5 py-4 font-semibold">Company</th>
            <th className="px-5 py-4 font-semibold">Type</th>
            <th className="px-5 py-4 font-semibold">Status</th>
            <th className="px-5 py-4 font-semibold">Owner</th>
            <th className="px-5 py-4 text-right font-semibold">Actions</th>
          </tr>
        </thead>

        <tbody className="divide-y divide-slate-100">
          {customers.map((customer) => (
            <tr key={customer.id} className="transition hover:bg-slate-50/70">
              <td className="px-5 py-4">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-xs font-bold text-blue-700">
                    {initials(customer)}
                  </div>

                  <div>
                    <p className="text-sm font-semibold text-slate-800">
                      {customer.first_name} {customer.last_name}
                    </p>
                    <p className="mt-1 text-xs text-slate-400">
                      ID #{customer.id}
                    </p>
                  </div>
                </div>
              </td>

              <td className="px-5 py-4">
                <div className="space-y-1.5">
                  <p className="flex items-center gap-1.5 text-xs text-slate-600">
                    <Mail size={13} className="text-slate-400" />
                    {customer.email}
                  </p>
                  <p className="flex items-center gap-1.5 text-xs text-slate-500">
                    <Phone size={13} className="text-slate-400" />
                    {customer.phone || "—"}
                  </p>
                </div>
              </td>

              <td className="px-5 py-4 text-sm text-slate-600">
                {customer.company_name || "—"}
              </td>

              <td className="px-5 py-4">
                <span className="flex items-center gap-1.5 text-xs capitalize text-slate-600">
                  {customer.customer_type === "business" ? (
                    <Building2 size={14} />
                  ) : (
                    <UserRound size={14} />
                  )}
                  {customer.customer_type}
                </span>
              </td>

              <td className="px-5 py-4">
                <span className={`rounded-full px-2.5 py-1 text-[10px] font-semibold capitalize ${statusColors[customer.status] || "bg-slate-100 text-slate-600"}`}>
                  {customer.status}
                </span>
              </td>

              <td className="px-5 py-4 text-xs text-slate-600">
                {customer.owner_username || "Unassigned"}
              </td>

              <td className="px-5 py-4">
                <div className="flex justify-end gap-1">
                  <button
                    onClick={() => onView?.(customer)}
                    title="View customer"
                    className="rounded-lg p-2 text-slate-400 hover:bg-blue-50 hover:text-blue-600"
                  >
                    <Eye size={16} />
                  </button>

                  {canManage && (
                    <>
                      <button
                        onClick={() => onEdit?.(customer)}
                        title="Edit customer"
                        className="rounded-lg p-2 text-slate-400 hover:bg-amber-50 hover:text-amber-600"
                      >
                        <Pencil size={16} />
                      </button>

                      <button
                        onClick={() => onDelete?.(customer)}
                        title="Delete customer"
                        className="rounded-lg p-2 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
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