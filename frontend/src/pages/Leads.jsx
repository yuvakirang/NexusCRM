
import { useCallback, useEffect, useState } from "react";
import {
  Search,
  Plus,
  Users,
  Target,
  IndianRupee,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  RefreshCw,
  Eye,
  X,
} from "lucide-react";

import api from "../services/api";
import { useAuth } from "../context/AuthContext";

import LeadForm from "../components/leads/LeadForm";
import LeadTable from "../components/leads/LeadTable";
import LeadDeleteModal from "../components/leads/LeadDeleteModal";
import LeadConvertModal from "../components/leads/LeadConvertModal";

const statusOptions = [
  { value: "new", label: "New" },
  { value: "contacted", label: "Contacted" },
  { value: "qualified", label: "Qualified" },
  { value: "proposal", label: "Proposal" },
  { value: "negotiation", label: "Negotiation" },
  { value: "converted", label: "Converted" },
  { value: "lost", label: "Lost" },
];

const priorityOptions = [
  { value: "low", label: "Low" },
  { value: "medium", label: "Medium" },
  { value: "high", label: "High" },
  { value: "urgent", label: "Urgent" },
];

const sourceOptions = [
  { value: "website", label: "Website" },
  { value: "referral", label: "Referral" },
  { value: "social_media", label: "Social Media" },
  { value: "email", label: "Email" },
  { value: "phone", label: "Phone" },
  { value: "advertisement", label: "Advertisement" },
  { value: "other", label: "Other" },
];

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

function formatCurrency(value) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(Number(value || 0));
}

function formatLabel(value) {
  if (!value) return "—";

  return value
    .replaceAll("_", " ")
    .replace(/\b\w/g, (character) => character.toUpperCase());
}

function formatDate(value) {
  if (!value) return "Not scheduled";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "—";

  return date.toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function LeadDetailsModal({ lead, onClose }) {
  if (!lead) return null;

  const details = [
    ["First Name", lead.first_name],
    ["Last Name", lead.last_name],
    ["Email", lead.email],
    ["Phone", lead.phone],
    ["Company", lead.company_name],
    ["Job Title", lead.job_title],
    ["Website", lead.website],
    ["Source", formatLabel(lead.source)],
    ["Status", formatLabel(lead.status)],
    ["Priority", formatLabel(lead.priority)],
    ["Estimated Value", formatCurrency(lead.estimated_value)],
    ["Assigned To", lead.assigned_to_username || "Unassigned"],
    ["Follow-up", formatDate(lead.follow_up_date)],
    ["Created By", lead.created_by_username],
    ["Created At", formatDate(lead.created_at)],
    ["Last Updated", formatDate(lead.updated_at)],
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-sm">
      <div className="flex max-h-[90vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-100 px-6 py-5">
          <div>
            <h2 className="text-xl font-semibold text-slate-900">
              Lead Details
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              View complete lead information.
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
            aria-label="Close details"
          >
            <X size={20} />
          </button>
        </div>

        <div className="flex-1 space-y-5 overflow-y-auto px-6 py-5">
          <div className="rounded-xl bg-indigo-50 p-4">
            <p className="text-lg font-bold text-slate-900">
              {lead.first_name} {lead.last_name}
            </p>
            <p className="mt-1 text-sm text-slate-600">
              {lead.email || "No email address"}
            </p>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {details.map(([label, value]) => (
              <div key={label} className="min-w-0">
                <p className="text-xs font-medium uppercase tracking-wide text-slate-400">
                  {label}
                </p>
                <p className="mt-1 break-words text-sm font-medium text-slate-800">
                  {value || "—"}
                </p>
              </div>
            ))}
          </div>

          <div>
            <p className="text-xs font-medium uppercase tracking-wide text-slate-400">
              Notes
            </p>
            <p className="mt-2 whitespace-pre-wrap rounded-xl bg-slate-50 p-4 text-sm leading-6 text-slate-700">
              {lead.notes || "No additional notes."}
            </p>
          </div>
        </div>

        <div className="flex justify-end border-t border-slate-100 bg-slate-50 px-6 py-4">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-slate-700"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}

export default function Leads() {
  const { user } = useAuth();

  const role = user?.role;

  const canManage = [
    "admin",
    "manager",
    "sales_agent",
  ].includes(role);

  const canAssign = [
    "admin",
    "manager",
  ].includes(role);

  const canConvert = canManage;

  const [leads, setLeads] = useState([]);
  const [employees, setEmployees] = useState([]);

  const [loading, setLoading] = useState(true);
  const [employeeLoading, setEmployeeLoading] = useState(false);

  const [page, setPage] = useState(1);
  const [count, setCount] = useState(0);
  const [nextPage, setNextPage] = useState(false);
  const [previousPage, setPreviousPage] = useState(false);

  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");

  const [status, setStatus] = useState("");
  const [priority, setPriority] = useState("");
  const [source, setSource] = useState("");
  const [assignedTo, setAssignedTo] = useState("");

  const [modalLead, setModalLead] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [viewLead, setViewLead] = useState(null);

  const [saving, setSaving] = useState(false);

  const [deleteLead, setDeleteLead] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState("");

  const [convertLead, setConvertLead] = useState(null);
  const [converting, setConverting] = useState(false);
  const [convertError, setConvertError] = useState("");

  const [pageError, setPageError] = useState("");
  const [employeeError, setEmployeeError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(search.trim());
      setPage(1);
    }, 350);

    return () => clearTimeout(timer);
  }, [search]);

  const fetchLeads = useCallback(async () => {
    setLoading(true);
    setPageError("");

    try {
      const params = {
        page,
        ordering: "-created_at",
      };

      if (debouncedSearch) params.search = debouncedSearch;
      if (status) params.status = status;
      if (priority) params.priority = priority;
      if (source) params.source = source;
      if (assignedTo) params.assigned_to = assignedTo;

      const response = await api.get("/leads/", { params });
      const data = response.data;

      if (Array.isArray(data)) {
        setLeads(data);
        setCount(data.length);
        setNextPage(false);
        setPreviousPage(false);
      } else {
        setLeads(data.results || []);
        setCount(data.count || 0);
        setNextPage(Boolean(data.next));
        setPreviousPage(Boolean(data.previous));
      }
    } catch (error) {
      setPageError(getErrorMessage(error));
      setLeads([]);
      setCount(0);
      setNextPage(false);
      setPreviousPage(false);
    } finally {
      setLoading(false);
    }
  }, [
    page,
    debouncedSearch,
    status,
    priority,
    source,
    assignedTo,
  ]);

  useEffect(() => {
    fetchLeads();
  }, [fetchLeads]);

  const fetchEmployees = useCallback(async () => {
    if (!canAssign) return;

    setEmployeeLoading(true);
    setEmployeeError("");

    try {
      let pageNumber = 1;
      let allEmployees = [];
      let hasNext = true;

      while (hasNext) {
        const response = await api.get("/auth/employees/", {
          params: { page: pageNumber },
        });

        const data = response.data;

        if (Array.isArray(data)) {
          allEmployees = data;
          hasNext = false;
        } else {
          allEmployees = [
            ...allEmployees,
            ...(data.results || []),
          ];

          hasNext = Boolean(data.next);
          pageNumber += 1;
        }
      }

      setEmployees(allEmployees);
    } catch (error) {
      setEmployeeError(getErrorMessage(error));
      setEmployees([]);
    } finally {
      setEmployeeLoading(false);
    }
  }, [canAssign]);

  useEffect(() => {
    fetchEmployees();
  }, [fetchEmployees]);

  const openCreateModal = () => {
    setModalLead(null);
    setModalOpen(true);
  };

  const openEditModal = (lead) => {
    setModalLead(lead);
    setModalOpen(true);
  };

  const closeModal = () => {
    setModalOpen(false);
    setModalLead(null);
  };

  const handleSave = async (form) => {
    setSaving(true);
    setPageError("");
    setSuccessMessage("");

    try {
      const payload = { ...form };

      // Sales agents must retain their backend-managed assignment.
      if (!canAssign) {
        delete payload.assigned_to;
      }

      if (modalLead) {
        await api.patch(`/leads/${modalLead.id}/`, payload);
      } else {
        await api.post("/leads/", payload);
      }

      closeModal();

      setSuccessMessage(
        modalLead
          ? "Lead updated successfully."
          : "Lead created successfully."
      );

      if (!modalLead && page !== 1) {
        setPage(1);
      } else {
        await fetchLeads();
      }
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteLead) return;

    setDeleting(true);
    setDeleteError("");

    try {
      await api.delete(`/leads/${deleteLead.id}/`);

      setDeleteLead(null);
      setSuccessMessage("Lead deleted successfully.");

      if (leads.length === 1 && page > 1) {
        setPage((previous) => previous - 1);
      } else {
        await fetchLeads();
      }
    } catch (error) {
      setDeleteError(getErrorMessage(error));
    } finally {
      setDeleting(false);
    }
  };

  const handleConvert = async () => {
    if (!convertLead) return;

    setConverting(true);
    setConvertError("");

    try {
      const response = await api.post(
        `/leads/${convertLead.id}/convert/`
      );

      const data = response.data;

      setConvertLead(null);

      setSuccessMessage(
        data.detail ||
        `Lead successfully converted into customer ${data.customer_name || ""}.`
      );

      await fetchLeads();
    } catch (error) {
      setConvertError(getErrorMessage(error));
    } finally {
      setConverting(false);
    }
  };

  const totalPages = Math.max(1, Math.ceil(count / 10));

  const clearFilters = () => {
    setSearch("");
    setDebouncedSearch("");
    setStatus("");
    setPriority("");
    setSource("");
    setAssignedTo("");
    setPage(1);
  };

  const currentPageValue = leads.reduce(
    (total, lead) => total + Number(lead.estimated_value || 0),
    0
  );

  const qualifiedOnPage = leads.filter(
    (lead) => lead.status === "qualified"
  ).length;

  const convertedOnPage = leads.filter(
    (lead) => lead.status === "converted"
  ).length;

  const inputClass =
    "rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-700 outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100";

  return (
    <div className="space-y-6">
      {/* Page heading */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-slate-900">
            Leads
          </h2>

          <p className="mt-1 text-sm text-slate-500">
            Manage prospects, track opportunities, and grow your sales pipeline.
          </p>
        </div>

        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => {
              fetchLeads();
              fetchEmployees();
            }}
            disabled={loading || employeeLoading}
            className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-600 transition hover:bg-slate-50 disabled:opacity-50"
          >
            <RefreshCw
              size={16}
              className={loading ? "animate-spin" : ""}
            />
            Refresh
          </button>

          {canManage && (
            <button
              type="button"
              onClick={openCreateModal}
              className="flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-lg shadow-indigo-200 transition hover:bg-indigo-700"
            >
              <Plus size={17} />
              Add lead
            </button>
          )}
        </div>
      </div>

      {/* Success message */}
      {successMessage && (
        <div className="flex items-start justify-between gap-3 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
          <p>{successMessage}</p>

          <button
            type="button"
            onClick={() => setSuccessMessage("")}
            className="shrink-0 text-emerald-700 hover:text-emerald-900"
            aria-label="Dismiss message"
          >
            <X size={17} />
          </button>
        </div>
      )}

      {/* Summary cards */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <p className="text-sm text-slate-500">Total leads</p>
            <div className="rounded-xl bg-indigo-50 p-2.5 text-indigo-600">
              <Users size={20} />
            </div>
          </div>

          <h3 className="mt-3 text-2xl font-bold text-slate-900">
            {count}
          </h3>

          <p className="mt-1 text-xs text-slate-400">
            Matching lead records
          </p>
        </div>

        <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <p className="text-sm text-slate-500">Pipeline value</p>
            <div className="rounded-xl bg-emerald-50 p-2.5 text-emerald-600">
              <IndianRupee size={20} />
            </div>
          </div>

          <h3 className="mt-3 text-2xl font-bold text-slate-900">
            {formatCurrency(currentPageValue)}
          </h3>

          <p className="mt-1 text-xs text-slate-400">
            Current page only
          </p>
        </div>

        <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <p className="text-sm text-slate-500">Qualified leads</p>
            <div className="rounded-xl bg-blue-50 p-2.5 text-blue-600">
              <Target size={20} />
            </div>
          </div>

          <h3 className="mt-3 text-2xl font-bold text-slate-900">
            {qualifiedOnPage}
          </h3>

          <p className="mt-1 text-xs text-slate-400">
            On current page
          </p>
        </div>

        <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <p className="text-sm text-slate-500">Converted leads</p>
            <div className="rounded-xl bg-violet-50 p-2.5 text-violet-600">
              <CheckCircle2 size={20} />
            </div>
          </div>

          <h3 className="mt-3 text-2xl font-bold text-slate-900">
            {convertedOnPage}
          </h3>

          <p className="mt-1 text-xs text-slate-400">
            On current page
          </p>
        </div>
      </div>

      {/* Filters */}
      <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
        <div className="flex flex-col gap-3 xl:flex-row">
          <div className="relative min-w-0 flex-1">
            <Search
              size={17}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
            />

            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search name, email, phone or company..."
              className="w-full rounded-xl border border-slate-200 py-2.5 pl-10 pr-4 text-sm outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
            />
          </div>

          <select
            value={status}
            onChange={(event) => {
              setStatus(event.target.value);
              setPage(1);
            }}
            className={inputClass}
          >
            <option value="">All statuses</option>
            {statusOptions.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>

          <select
            value={priority}
            onChange={(event) => {
              setPriority(event.target.value);
              setPage(1);
            }}
            className={inputClass}
          >
            <option value="">All priorities</option>
            {priorityOptions.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>

          <select
            value={source}
            onChange={(event) => {
              setSource(event.target.value);
              setPage(1);
            }}
            className={inputClass}
          >
            <option value="">All sources</option>
            {sourceOptions.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>

          {canAssign && (
            <select
              value={assignedTo}
              onChange={(event) => {
                setAssignedTo(event.target.value);
                setPage(1);
              }}
              className={inputClass}
            >
              <option value="">All employees</option>
              {employees.map((employee) => {
                const name = [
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
                    {name || employee.username}
                  </option>
                );
              })}
            </select>
          )}

          <button
            type="button"
            onClick={clearFilters}
            className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-600 transition hover:bg-slate-50"
          >
            Clear
          </button>
        </div>

        {employeeError && canAssign && (
          <p className="mt-3 text-xs text-amber-700">
            Employee directory unavailable: {employeeError}
          </p>
        )}
      </div>

      {/* Lead directory */}
      <div className="overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-sm">
        <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
          <div>
            <h3 className="font-bold text-slate-900">
              Lead directory
            </h3>

            <p className="mt-1 text-xs text-slate-400">
              {count} lead record{count !== 1 ? "s" : ""}
            </p>
          </div>

          <span className="rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700">
            Live API
          </span>
        </div>

        {pageError && (
          <div className="m-5 whitespace-pre-line rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">
            {pageError}
          </div>
        )}

        <LeadTable
          leads={leads}
          loading={loading}
          canManage={canManage}
          canConvert={canConvert}
          onView={setViewLead}
          onEdit={openEditModal}
          onDelete={(lead) => {
            setDeleteLead(lead);
            setDeleteError("");
          }}
          onConvert={(lead) => {
            setConvertLead(lead);
            setConvertError("");
          }}
        />

        {/* Pagination */}
        <div className="flex flex-col justify-between gap-3 border-t border-slate-100 px-5 py-4 sm:flex-row sm:items-center">
          <p className="text-xs text-slate-400">
            Showing {count === 0 ? 0 : (page - 1) * 10 + 1}–
            {Math.min(page * 10, count)} of {count} leads
          </p>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setPage((previous) => previous - 1)}
              disabled={!previousPage || loading}
              className="flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-600 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <ChevronLeft size={15} />
              Previous
            </button>

            <span className="px-2 text-xs font-semibold text-slate-600">
              {page} / {totalPages}
            </span>

            <button
              type="button"
              onClick={() => setPage((previous) => previous + 1)}
              disabled={!nextPage || loading}
              className="flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-600 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
            >
              Next
              <ChevronRight size={15} />
            </button>
          </div>
        </div>
      </div>

      {/* Create / Edit */}
      {modalOpen && (
        <LeadForm
          key={modalLead?.id ?? "new"}
          lead={modalLead}
          employees={employees}
          canAssign={canAssign}
          onClose={closeModal}
          onSave={handleSave}
          saving={saving}
        />
      )}

      {/* View */}
      {viewLead && (
        <LeadDetailsModal
          lead={viewLead}
          onClose={() => setViewLead(null)}
        />
      )}

      {/* Delete */}
      {deleteLead && (
        <LeadDeleteModal
          lead={deleteLead}
          onClose={() => {
            setDeleteLead(null);
            setDeleteError("");
          }}
          onConfirm={handleDelete}
          deleting={deleting}
          error={deleteError}
        />
      )}

      {/* Convert */}
      {convertLead && (
        <LeadConvertModal
          lead={convertLead}
          onClose={() => {
            setConvertLead(null);
            setConvertError("");
          }}
          onConfirm={handleConvert}
          converting={converting}
          error={convertError}
        />
      )}
    </div>
  );
}