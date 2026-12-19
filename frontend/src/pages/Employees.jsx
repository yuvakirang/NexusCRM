
import { useCallback, useEffect, useState } from "react";
import {
  Search,
  Plus,
  Users,
  UserCheck,
  UserX,
  ShieldCheck,
  Eye,
  Pencil,
  Trash2,
  RefreshCw,
  ChevronLeft,
  ChevronRight,
  X,
  Lock,
  Mail,
  Phone,
  AlertTriangle,
  CheckCircle2,
} from "lucide-react";

import api from "../services/api";
import { useAuth } from "../context/AuthContext";

const roleOptions = [
  { value: "admin", label: "Admin" },
  { value: "manager", label: "Manager" },
  { value: "sales_agent", label: "Sales Agent" },
  { value: "support_agent", label: "Support Agent" },
];

const emptyForm = {
  username: "",
  email: "",
  password: "",
  first_name: "",
  last_name: "",
  role: "sales_agent",
  phone: "",
  department: "",
  job_title: "",
  is_active: true,
};

function getErrorMessage(error) {
  const data = error.response?.data;

  if (!data) {
    return "Unable to connect to the server. Please try again.";
  }

  if (typeof data === "string") return data;
  if (data.detail) return data.detail;

  return Object.entries(data)
    .map(([field, messages]) => {
      const message = Array.isArray(messages)
        ? messages.join(", ")
        : typeof messages === "string"
          ? messages
          : JSON.stringify(messages);

      return `${field.replaceAll("_", " ")}: ${message}`;
    })
    .join("\n");
}

function getRoleLabel(role) {
  return roleOptions.find((item) => item.value === role)?.label || role;
}

function formatDate(value) {
  if (!value) return "—";

  return new Date(value).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function getInitials(employee) {
  const first = employee.first_name?.[0] || employee.username?.[0] || "U";
  const last = employee.last_name?.[0] || "";

  return `${first}${last}`.toUpperCase();
}

/* -------------------------------------------------------
   EMPLOYEE CREATE / EDIT / VIEW MODAL
------------------------------------------------------- */

function EmployeeModal({
  employee,
  onClose,
  onSave,
  saving,
  readOnly,
}) {
  const [form, setForm] = useState(
    employee
      ? {
          username: employee.username || "",
          email: employee.email || "",
          password: "",
          first_name: employee.first_name || "",
          last_name: employee.last_name || "",
          role: employee.role || "sales_agent",
          phone: employee.phone || "",
          department: employee.department || "",
          job_title: employee.job_title || "",
          is_active: employee.is_active ?? true,
        }
      : { ...emptyForm }
  );

  const [error, setError] = useState("");

  const updateField = (name, value) => {
    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");

    if (!form.username.trim() || !form.email.trim()) {
      setError("Username and email are required.");
      return;
    }

    if (!employee && form.password.length < 8) {
      setError("Password must contain at least 8 characters.");
      return;
    }

    try {
      await onSave(form);
    } catch (saveError) {
      setError(getErrorMessage(saveError));
    }
  };

  const inputClass =
    "w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 disabled:bg-slate-50";

  const labelClass =
    "mb-1.5 block text-sm font-medium text-slate-700";

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-sm">
      <div className="max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white shadow-2xl">
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-slate-100 bg-white px-6 py-5">
          <div>
            <h2 className="text-lg font-bold text-slate-900">
              {readOnly
                ? "Employee Details"
                : employee
                  ? "Edit Employee"
                  : "Add Employee"}
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              {readOnly
                ? "View employee information."
                : employee
                  ? "Update employee information and access."
                  : "Create a new employee account."}
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
          >
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5 p-6">
          {error && (
            <div className="whitespace-pre-line rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
              {error}
            </div>
          )}

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className={labelClass}>First Name</label>
              <input
                className={inputClass}
                value={form.first_name}
                disabled={readOnly}
                onChange={(e) =>
                  updateField("first_name", e.target.value)
                }
                placeholder="First name"
              />
            </div>

            <div>
              <label className={labelClass}>Last Name</label>
              <input
                className={inputClass}
                value={form.last_name}
                disabled={readOnly}
                onChange={(e) =>
                  updateField("last_name", e.target.value)
                }
                placeholder="Last name"
              />
            </div>

            <div>
              <label className={labelClass}>Username *</label>
              <input
                className={inputClass}
                value={form.username}
                disabled={readOnly || Boolean(employee)}
                required
                onChange={(e) =>
                  updateField("username", e.target.value)
                }
                placeholder="username"
              />
            </div>

            <div>
              <label className={labelClass}>Email *</label>
              <input
                type="email"
                className={inputClass}
                value={form.email}
                disabled={readOnly}
                required
                onChange={(e) =>
                  updateField("email", e.target.value)
                }
                placeholder="employee@example.com"
              />
            </div>

            {!readOnly && (
              <div className="sm:col-span-2">
                <label className={labelClass}>
                  Password {employee ? "(leave blank to keep current)" : "*"}
                </label>

                <div className="relative">
                  <Lock
                    size={16}
                    className="absolute left-3 top-3 text-slate-400"
                  />

                  <input
                    type="password"
                    className={`${inputClass} pl-9`}
                    value={form.password}
                    required={!employee}
                    minLength={8}
                    onChange={(e) =>
                      updateField("password", e.target.value)
                    }
                    placeholder={
                      employee
                        ? "Enter a new password only if changing it"
                        : "Minimum 8 characters"
                    }
                  />
                </div>
              </div>
            )}

            <div>
              <label className={labelClass}>Role</label>

              <select
                className={inputClass}
                value={form.role}
                disabled={readOnly}
                onChange={(e) =>
                  updateField("role", e.target.value)
                }
              >
                {roleOptions.map((role) => (
                  <option key={role.value} value={role.value}>
                    {role.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className={labelClass}>Phone</label>

              <input
                className={inputClass}
                value={form.phone}
                disabled={readOnly}
                onChange={(e) =>
                  updateField("phone", e.target.value)
                }
                placeholder="Phone number"
              />
            </div>

            <div>
              <label className={labelClass}>Department</label>

              <input
                className={inputClass}
                value={form.department}
                disabled={readOnly}
                onChange={(e) =>
                  updateField("department", e.target.value)
                }
                placeholder="e.g. Sales"
              />
            </div>

            <div>
              <label className={labelClass}>Job Title</label>

              <input
                className={inputClass}
                value={form.job_title}
                disabled={readOnly}
                onChange={(e) =>
                  updateField("job_title", e.target.value)
                }
                placeholder="e.g. Sales Executive"
              />
            </div>

            {employee && (
              <div className="sm:col-span-2">
                <label className="flex items-center gap-3 rounded-xl border border-slate-200 p-3.5">
                  <input
                    type="checkbox"
                    checked={form.is_active}
                    disabled={readOnly}
                    onChange={(e) =>
                      updateField("is_active", e.target.checked)
                    }
                    className="h-4 w-4 accent-indigo-600"
                  />

                  <span>
                    <span className="block text-sm font-medium text-slate-800">
                      Active employee account
                    </span>

                    <span className="text-xs text-slate-500">
                      Inactive employees cannot log in.
                    </span>
                  </span>
                </label>
              </div>
            )}
          </div>

          {employee && (
            <div className="rounded-xl bg-slate-50 p-3 text-xs text-slate-500">
              Joined: {formatDate(employee.date_joined)}
            </div>
          )}

          <div className="flex justify-end gap-3 border-t border-slate-100 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              {readOnly ? "Close" : "Cancel"}
            </button>

            {!readOnly && (
              <button
                type="submit"
                disabled={saving}
                className="rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {saving
                  ? "Saving..."
                  : employee
                    ? "Save Changes"
                    : "Create Employee"}
              </button>
            )}
          </div>
        </form>
      </div>
    </div>
  );
}

/* -------------------------------------------------------
   CUSTOM CONFIRMATION MODAL
------------------------------------------------------- */

function EmployeeConfirmModal({
  employee,
  action,
  busy,
  onClose,
  onConfirm,
}) {
  if (!employee || !action) return null;

  const isDelete = action === "delete";
  const isActive = employee.is_active;

  const title = isDelete
    ? "Delete Employee?"
    : isActive
      ? "Deactivate Employee?"
      : "Activate Employee?";

  const description = isDelete
    ? `Are you sure you want to permanently delete ${employee.username}? This action cannot be undone.`
    : isActive
      ? `Are you sure you want to deactivate ${employee.username}? They will no longer be able to log in.`
      : `Are you sure you want to activate ${employee.username}'s account? They will be able to log in again.`;

  const confirmLabel = isDelete
    ? "Delete Employee"
    : isActive
      ? "Deactivate Account"
      : "Activate Account";

  const danger = isDelete || isActive;

  return (
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm"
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
        <div className="p-6">
          <div
            className={`mb-5 flex h-12 w-12 items-center justify-center rounded-xl ${
              danger
                ? "bg-red-50 text-red-600"
                : "bg-emerald-50 text-emerald-600"
            }`}
          >
            {isDelete ? (
              <Trash2 size={23} />
            ) : danger ? (
              <AlertTriangle size={23} />
            ) : (
              <CheckCircle2 size={23} />
            )}
          </div>

          <h2
            id="employee-confirm-title"
            className="text-xl font-bold text-slate-900"
          >
            {title}
          </h2>

          <p className="mt-2 text-sm leading-6 text-slate-500">
            {description}
          </p>

          <div className="mt-5 rounded-xl border border-slate-100 bg-slate-50 p-4">
            <p className="font-semibold text-slate-800">
              {employee.first_name || employee.last_name
                ? `${employee.first_name || ""} ${employee.last_name || ""}`.trim()
                : employee.username}
            </p>

            <p className="mt-1 text-xs text-slate-500">
              @{employee.username} · {getRoleLabel(employee.role)}
            </p>

            <p className="mt-1 text-xs text-slate-500">
              {employee.email}
            </p>
          </div>
        </div>

        <div className="flex flex-col-reverse gap-2 border-t border-slate-100 bg-slate-50/70 px-6 py-4 sm:flex-row sm:justify-end">
          <button
            type="button"
            disabled={busy}
            onClick={onClose}
            className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-100 disabled:opacity-50"
          >
            Cancel
          </button>

          <button
            type="button"
            disabled={busy}
            onClick={onConfirm}
            className={`rounded-xl px-4 py-2.5 text-sm font-semibold text-white transition disabled:cursor-not-allowed disabled:opacity-60 ${
              danger
                ? "bg-red-600 hover:bg-red-700"
                : "bg-emerald-600 hover:bg-emerald-700"
            }`}
          >
            {busy ? (
              <span className="flex items-center justify-center gap-2">
                <RefreshCw size={15} className="animate-spin" />
                Processing...
              </span>
            ) : (
              confirmLabel
            )}
          </button>
        </div>
      </div>
    </div>
  );
}

/* -------------------------------------------------------
   EMPLOYEES PAGE
------------------------------------------------------- */

export default function Employees() {
  const { user } = useAuth();

  const isAdmin = user?.role === "admin" || user?.is_superuser;
  const canView = isAdmin || user?.role === "manager";

  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [count, setCount] = useState(0);
  const [nextPage, setNextPage] = useState(false);
  const [previousPage, setPreviousPage] = useState(false);

  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("");

  const [modalEmployee, setModalEmployee] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [readOnly, setReadOnly] = useState(false);

  const [saving, setSaving] = useState(false);
  const [pageError, setPageError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  const [confirmAction, setConfirmAction] = useState(null);
  const [confirmBusy, setConfirmBusy] = useState(false);

  /* Search debounce */

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(search.trim());
      setPage(1);
    }, 350);

    return () => clearTimeout(timer);
  }, [search]);

  /* Fetch employees */

  const fetchEmployees = useCallback(async () => {
    if (!canView) {
      setLoading(false);
      return;
    }

    setLoading(true);
    setPageError("");

    try {
      const params = {
        page,
        ordering: "-date_joined",
      };

      if (debouncedSearch) params.search = debouncedSearch;
      if (roleFilter) params.role = roleFilter;

      const response = await api.get("/auth/employees/", { params });
      const data = response.data;

      if (Array.isArray(data)) {
        setEmployees(data);
        setCount(data.length);
        setNextPage(false);
        setPreviousPage(false);
      } else {
        setEmployees(data.results || []);
        setCount(data.count || 0);
        setNextPage(Boolean(data.next));
        setPreviousPage(Boolean(data.previous));
      }
    } catch (error) {
      setPageError(getErrorMessage(error));
      setEmployees([]);
      setCount(0);
    } finally {
      setLoading(false);
    }
  }, [canView, page, debouncedSearch, roleFilter]);

  useEffect(() => {
    fetchEmployees();
  }, [fetchEmployees]);

  /* Employee modal handlers */

  const openCreateModal = () => {
    setModalEmployee(null);
    setReadOnly(false);
    setModalOpen(true);
  };

  const openEditModal = (employee) => {
    setModalEmployee(employee);
    setReadOnly(false);
    setModalOpen(true);
  };

  const openViewModal = (employee) => {
    setModalEmployee(employee);
    setReadOnly(true);
    setModalOpen(true);
  };

  const closeModal = () => {
    if (saving) return;

    setModalOpen(false);
    setModalEmployee(null);
    setReadOnly(false);
  };

  /* Create and update employee */

  const handleSave = async (form) => {
    setSaving(true);
    setPageError("");
    setSuccessMessage("");

    try {
      const payload = {
        username: form.username.trim(),
        email: form.email.trim().toLowerCase(),
        first_name: form.first_name.trim(),
        last_name: form.last_name.trim(),
        role: form.role,
        phone: form.phone.trim(),
        department: form.department.trim(),
        job_title: form.job_title.trim(),
        is_active: form.is_active,
      };

      if (form.password) {
        payload.password = form.password;
      }

      if (modalEmployee) {
        await api.patch(
          `/auth/employees/${modalEmployee.id}/`,
          payload
        );

        setSuccessMessage("Employee updated successfully.");
      } else {
        payload.password = form.password;

        await api.post("/auth/employees/", payload);

        setSuccessMessage("Employee created successfully.");
      }

      setModalOpen(false);
      setModalEmployee(null);
      setReadOnly(false);

      await fetchEmployees();
    } finally {
      setSaving(false);
    }
  };

  /* Open delete confirmation */

  const handleDelete = (employee) => {
    if (String(employee.id) === String(user?.id)) {
      setPageError("You cannot delete your own administrator account.");
      return;
    }

    setPageError("");
    setSuccessMessage("");

    setConfirmAction({
      type: "delete",
      employee,
    });
  };

  /* Open activate / deactivate confirmation */

  const handleToggleStatus = (employee) => {
    if (
      String(employee.id) === String(user?.id) &&
      employee.is_active
    ) {
      setPageError("You cannot deactivate your own account.");
      return;
    }

    setPageError("");
    setSuccessMessage("");

    setConfirmAction({
      type: "status",
      employee,
    });
  };

  /* Execute confirmed action */

  const handleConfirmAction = async () => {
    if (!confirmAction || confirmBusy) return;

    const { type, employee } = confirmAction;

    setConfirmBusy(true);
    setPageError("");
    setSuccessMessage("");

    try {
      if (type === "delete") {
        await api.delete(`/auth/employees/${employee.id}/`);

        setSuccessMessage("Employee deleted successfully.");
        setConfirmAction(null);

        if (employees.length === 1 && page > 1) {
          setPage((previous) => previous - 1);
        } else {
          await fetchEmployees();
        }
      } else {
        const activate = !employee.is_active;

        await api.patch(`/auth/employees/${employee.id}/`, {
          is_active: activate,
        });

        setSuccessMessage(
          activate
            ? "Employee activated successfully."
            : "Employee deactivated successfully."
        );

        setConfirmAction(null);

        await fetchEmployees();
      }
    } catch (error) {
      setPageError(getErrorMessage(error));
    } finally {
      setConfirmBusy(false);
    }
  };

  /* Statistics */

  const activeCount = employees.filter(
    (employee) => employee.is_active
  ).length;

  const inactiveCount = employees.filter(
    (employee) => !employee.is_active
  ).length;

  if (!canView) {
    return (
      <div className="rounded-2xl border border-amber-200 bg-amber-50 p-6 text-sm text-amber-800">
        You do not have permission to view the employee directory.
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}

      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Employees
          </h1>

          <p className="mt-1 text-sm text-slate-500">
            Manage employee accounts, roles and access permissions.
          </p>
        </div>

        <div className="flex gap-2">
          <button
            onClick={fetchEmployees}
            disabled={loading}
            className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-50 disabled:opacity-50"
          >
            <RefreshCw
              size={16}
              className={loading ? "animate-spin" : ""}
            />
            Refresh
          </button>

          {isAdmin && (
            <button
              onClick={openCreateModal}
              className="flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700"
            >
              <Plus size={17} />
              Add Employee
            </button>
          )}
        </div>
      </div>

      {/* Success message */}

      {successMessage && (
        <div className="flex items-center justify-between rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700">
          {successMessage}

          <button
            onClick={() => setSuccessMessage("")}
            className="text-emerald-600 hover:text-emerald-800"
          >
            <X size={17} />
          </button>
        </div>
      )}

      {/* Error message */}

      {pageError && (
        <div className="whitespace-pre-line rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {pageError}
        </div>
      )}

      {/* Statistics */}

      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-slate-500">
                Total Employees
              </p>

              <p className="mt-2 text-2xl font-bold text-slate-900">
                {count}
              </p>
            </div>

            <div className="rounded-xl bg-indigo-50 p-3 text-indigo-600">
              <Users size={21} />
            </div>
          </div>

          <p className="mt-2 text-xs text-slate-400">
            Employee directory records
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-slate-500">
                Active on This Page
              </p>

              <p className="mt-2 text-2xl font-bold text-emerald-600">
                {activeCount}
              </p>
            </div>

            <div className="rounded-xl bg-emerald-50 p-3 text-emerald-600">
              <UserCheck size={21} />
            </div>
          </div>

          <p className="mt-2 text-xs text-slate-400">
            Accounts enabled
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-slate-500">
                Inactive on This Page
              </p>

              <p className="mt-2 text-2xl font-bold text-amber-600">
                {inactiveCount}
              </p>
            </div>

            <div className="rounded-xl bg-amber-50 p-3 text-amber-600">
              <UserX size={21} />
            </div>
          </div>

          <p className="mt-2 text-xs text-slate-400">
            Accounts disabled
          </p>
        </div>
      </div>

      {/* Employee table */}

      <div className="rounded-2xl border border-slate-200 bg-white shadow-sm">
        {/* Search and filters */}

        <div className="flex flex-col gap-3 border-b border-slate-100 p-4 sm:flex-row sm:items-center">
          <div className="relative flex-1">
            <Search
              size={17}
              className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
            />

            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search name, username, email or department..."
              className="w-full rounded-xl border border-slate-200 py-2.5 pl-10 pr-4 text-sm outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
            />
          </div>

          <select
            value={roleFilter}
            onChange={(e) => {
              setRoleFilter(e.target.value);
              setPage(1);
            }}
            className="rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-700 outline-none focus:border-indigo-500"
          >
            <option value="">All Roles</option>

            {roleOptions.map((role) => (
              <option key={role.value} value={role.value}>
                {role.label}
              </option>
            ))}
          </select>
        </div>

        {/* Table */}

        <div className="overflow-x-auto">
          <table className="w-full min-w-[850px] text-left">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50/80">
                {[
                  "Employee",
                  "Contact",
                  "Department",
                  "Role",
                  "Status",
                  "Joined",
                  "Actions",
                ].map((heading) => (
                  <th
                    key={heading}
                    className="px-5 py-3.5 text-xs font-semibold uppercase tracking-wider text-slate-500"
                  >
                    {heading}
                  </th>
                ))}
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td
                    colSpan="7"
                    className="px-5 py-16 text-center text-sm text-slate-500"
                  >
                    <RefreshCw
                      size={20}
                      className="mx-auto mb-2 animate-spin text-indigo-500"
                    />

                    Loading employees...
                  </td>
                </tr>
              ) : employees.length === 0 ? (
                <tr>
                  <td
                    colSpan="7"
                    className="px-5 py-16 text-center"
                  >
                    <Users
                      size={30}
                      className="mx-auto mb-3 text-slate-300"
                    />

                    <p className="font-medium text-slate-700">
                      No employees found
                    </p>

                    <p className="mt-1 text-sm text-slate-400">
                      Try changing your search or filters.
                    </p>
                  </td>
                </tr>
              ) : (
                employees.map((employee) => (
                  <tr
                    key={employee.id}
                    className="transition hover:bg-slate-50/70"
                  >
                    {/* Employee */}

                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-sm font-bold text-indigo-700">
                          {getInitials(employee)}
                        </div>

                        <div>
                          <p className="font-semibold text-slate-800">
                            {[
                              employee.first_name,
                              employee.last_name,
                            ]
                              .filter(Boolean)
                              .join(" ") || employee.username}
                          </p>

                          <p className="text-xs text-slate-400">
                            @{employee.username}
                          </p>
                        </div>
                      </div>
                    </td>

                    {/* Contact */}

                    <td className="px-5 py-4">
                      <div className="flex items-center gap-2 text-sm text-slate-700">
                        <Mail size={14} className="text-slate-400" />
                        {employee.email}
                      </div>

                      <div className="mt-1 flex items-center gap-2 text-xs text-slate-400">
                        <Phone size={13} />
                        {employee.phone || "No phone"}
                      </div>
                    </td>

                    {/* Department */}

                    <td className="px-5 py-4">
                      <p className="text-sm font-medium text-slate-700">
                        {employee.department || "—"}
                      </p>

                      <p className="mt-1 text-xs text-slate-400">
                        {employee.job_title || "—"}
                      </p>
                    </td>

                    {/* Role */}

                    <td className="px-5 py-4">
                      <span className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-50 px-2.5 py-1.5 text-xs font-semibold text-indigo-700">
                        <ShieldCheck size={13} />
                        {getRoleLabel(employee.role)}
                      </span>
                    </td>

                    {/* Status */}

                    <td className="px-5 py-4">
                      <span
                        className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1.5 text-xs font-semibold ${
                          employee.is_active
                            ? "bg-emerald-50 text-emerald-700"
                            : "bg-slate-100 text-slate-500"
                        }`}
                      >
                        <span
                          className={`h-1.5 w-1.5 rounded-full ${
                            employee.is_active
                              ? "bg-emerald-500"
                              : "bg-slate-400"
                          }`}
                        />

                        {employee.is_active ? "Active" : "Inactive"}
                      </span>
                    </td>

                    {/* Joined */}

                    <td className="px-5 py-4 text-sm text-slate-500">
                      {formatDate(employee.date_joined)}
                    </td>

                    {/* Actions */}

                    <td className="px-5 py-4">
                      <div className="flex items-center gap-1">
                        <button
                          title="View employee"
                          onClick={() => openViewModal(employee)}
                          className="rounded-lg p-2 text-slate-500 transition hover:bg-indigo-50 hover:text-indigo-600"
                        >
                          <Eye size={16} />
                        </button>

                        {isAdmin && (
                          <>
                            <button
                              title="Edit employee"
                              onClick={() => openEditModal(employee)}
                              className="rounded-lg p-2 text-slate-500 transition hover:bg-indigo-50 hover:text-indigo-600"
                            >
                              <Pencil size={16} />
                            </button>

                            <button
                              title={
                                employee.is_active
                                  ? "Deactivate employee"
                                  : "Activate employee"
                              }
                              onClick={() =>
                                handleToggleStatus(employee)
                              }
                              className="rounded-lg p-2 text-slate-500 transition hover:bg-amber-50 hover:text-amber-600"
                            >
                              {employee.is_active ? (
                                <UserX size={16} />
                              ) : (
                                <UserCheck size={16} />
                              )}
                            </button>

                            <button
                              title="Delete employee"
                              onClick={() => handleDelete(employee)}
                              className="rounded-lg p-2 text-slate-500 transition hover:bg-red-50 hover:text-red-600"
                            >
                              <Trash2 size={16} />
                            </button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}

        <div className="flex flex-col justify-between gap-3 border-t border-slate-100 px-5 py-4 sm:flex-row sm:items-center">
          <p className="text-sm text-slate-500">
            Showing {employees.length} employee
            {employees.length === 1 ? "" : "s"} · {count} total records
          </p>

          <div className="flex items-center gap-2">
            <button
              disabled={!previousPage || loading}
              onClick={() => setPage((previous) => previous - 1)}
              className="flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <ChevronLeft size={16} />
              Previous
            </button>

            <span className="rounded-lg bg-indigo-50 px-3 py-2 text-sm font-semibold text-indigo-700">
              {page}
            </span>

            <button
              disabled={!nextPage || loading}
              onClick={() => setPage((previous) => previous + 1)}
              className="flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
            >
              Next
              <ChevronRight size={16} />
            </button>
          </div>
        </div>
      </div>

      {/* Create / Edit / View modal */}

      {modalOpen && (
        <EmployeeModal
          key={modalEmployee?.id || "new-employee"}
          employee={modalEmployee}
          readOnly={readOnly}
          saving={saving}
          onClose={closeModal}
          onSave={handleSave}
        />
      )}

      {/* Custom confirmation modal */}

      {confirmAction && (
        <EmployeeConfirmModal
          employee={confirmAction.employee}
          action={confirmAction.type}
          busy={confirmBusy}
          onClose={() => {
            if (!confirmBusy) {
              setConfirmAction(null);
            }
          }}
          onConfirm={handleConfirmAction}
        />
      )}
    </div>
  );
}