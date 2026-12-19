import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Ticket,
  Plus,
  Search,
  RefreshCw,
  AlertCircle,
  Clock3,
  CheckCircle2,
  AlertTriangle,
  ChevronLeft,
  ChevronRight,
  X,
} from "lucide-react";

import api from "../services/api";
import { useAuth } from "../context/AuthContext";

import TicketForm from "../components/tickets/TicketForm";
import TicketTable from "../components/tickets/TicketTable";
import TicketDeleteModal from "../components/tickets/TicketDeleteModal";
import TicketDetailsModal from "../components/tickets/TicketDetailsModal";

const PAGE_SIZE = 10;

const statusOptions = [
  { value: "", label: "All statuses" },
  { value: "open", label: "Open" },
  { value: "in_progress", label: "In Progress" },
  { value: "waiting", label: "Waiting on Customer" },
  { value: "resolved", label: "Resolved" },
  { value: "closed", label: "Closed" },
];

const priorityOptions = [
  { value: "", label: "All priorities" },
  { value: "low", label: "Low" },
  { value: "medium", label: "Medium" },
  { value: "high", label: "High" },
  { value: "urgent", label: "Urgent" },
];

const categoryOptions = [
  { value: "", label: "All categories" },
  { value: "technical", label: "Technical Support" },
  { value: "billing", label: "Billing" },
  { value: "general", label: "General Inquiry" },
  { value: "account", label: "Account" },
  { value: "other", label: "Other" },
];

async function fetchAllPages(endpoint) {
  let page = 1;
  let results = [];
  let hasNext = true;

  while (hasNext && page <= 50) {
    const response = await api.get(endpoint, {
      params: { page },
    });

    const data = response.data;

    if (Array.isArray(data)) {
      results = [...results, ...data];
      hasNext = false;
    } else {
      results = [...results, ...(data.results || [])];
      hasNext = Boolean(data.next);
      page += 1;
    }
  }

  return results;
}

function StatCard({ title, value, description, icon: Icon, color }) {
  const colors = {
    blue: "bg-blue-50 text-blue-600",
    amber: "bg-amber-50 text-amber-600",
    red: "bg-red-50 text-red-600",
    green: "bg-green-50 text-green-600",
  };

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm font-medium text-slate-500">{title}</p>
          <p className="mt-2 text-2xl font-bold text-slate-900">
            {value}
          </p>
          <p className="mt-1 text-xs text-slate-400">{description}</p>
        </div>

        <div className={`rounded-xl p-3 ${colors[color]}`}>
          <Icon size={21} />
        </div>
      </div>
    </div>
  );
}

export default function Tickets() {
  const { user } = useAuth();

  const role = user?.role;

  const isAdminOrManager = ["admin", "manager"].includes(role);
  const isSupportAgent = role === "support_agent";

  const canCreate = [
    "admin",
    "manager",
    "support_agent",
    "sales_agent",
  ].includes(role);

  const canManage = isAdminOrManager || isSupportAgent;
  const canAssign = isAdminOrManager;
  const canEditStatus = canManage;

  const [tickets, setTickets] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [employees, setEmployees] = useState([]);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [priority, setPriority] = useState("");
  const [category, setCategory] = useState("");

  const [page, setPage] = useState(1);
  const [count, setCount] = useState(0);
  const [hasNext, setHasNext] = useState(false);
  const [hasPrevious, setHasPrevious] = useState(false);

  const [formOpen, setFormOpen] = useState(false);
  const [editingTicket, setEditingTicket] = useState(null);

  const [selectedTicket, setSelectedTicket] = useState(null);
  const [detailsOpen, setDetailsOpen] = useState(false);

  const [ticketToDelete, setTicketToDelete] = useState(null);

  useEffect(() => {
    const timer = setTimeout(() => {
      setSearch(searchInput.trim());
      setPage(1);
    }, 350);

    return () => clearTimeout(timer);
  }, [searchInput]);

  const fetchTickets = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const params = {
        page,
        ordering: "-created_at",
      };

      if (search) params.search = search;
      if (status) params.status = status;
      if (priority) params.priority = priority;
      if (category) params.category = category;

      const response = await api.get("/tickets/", { params });
      const data = response.data;

      if (Array.isArray(data)) {
        setTickets(data);
        setCount(data.length);
        setHasNext(false);
        setHasPrevious(false);
      } else {
        setTickets(data.results || []);
        setCount(data.count || 0);
        setHasNext(Boolean(data.next));
        setHasPrevious(Boolean(data.previous));
      }
    } catch (err) {
      setError(
        err.response?.data?.detail ||
          "Unable to load tickets. Please refresh and try again."
      );
    } finally {
      setLoading(false);
    }
  }, [page, search, status, priority, category]);

  const fetchReferences = useCallback(async () => {
    try {
      const customerData = await fetchAllPages("/customers/");
      setCustomers(customerData);
    } catch {
      setCustomers([]);
    }

    if (isAdminOrManager) {
      try {
        const employeeData = await fetchAllPages("/auth/employees/");
        setEmployees(
          employeeData.filter(
            (employee) => employee.role === "support_agent"
          )
        );
      } catch {
        setEmployees([]);
      }
    } else {
      setEmployees([]);
    }
  }, [isAdminOrManager]);

  useEffect(() => {
    fetchTickets();
  }, [fetchTickets]);

  useEffect(() => {
    fetchReferences();
  }, [fetchReferences]);

  const pageStats = useMemo(() => {
    return {
      open: tickets.filter(
        (ticket) =>
          ticket.status === "open" ||
          ticket.status === "in_progress" ||
          ticket.status === "waiting"
      ).length,

      urgent: tickets.filter(
        (ticket) => ticket.priority === "urgent"
      ).length,

      resolved: tickets.filter(
        (ticket) =>
          ticket.status === "resolved" ||
          ticket.status === "closed"
      ).length,
    };
  }, [tickets]);

  const clearMessages = () => {
    setError("");
    setSuccess("");
  };

  const handleCreate = () => {
    clearMessages();
    setEditingTicket(null);
    setFormOpen(true);
  };

  const handleEdit = (ticket) => {
    clearMessages();
    setEditingTicket(ticket);
    setFormOpen(true);
  };

  const handleView = (ticket) => {
    setSelectedTicket(ticket);
    setDetailsOpen(true);
  };

  const handleSave = async (payload) => {
    try {
      setSaving(true);
      clearMessages();

      if (editingTicket) {
        await api.patch(
          `/tickets/${editingTicket.id}/`,
          payload
        );
        setSuccess("Ticket updated successfully.");
      } else {
        await api.post("/tickets/", payload);
        setSuccess("Ticket created successfully.");
        setPage(1);
      }

      setFormOpen(false);
      setEditingTicket(null);

      if (editingTicket) {
        await fetchTickets();
      } else if (page === 1) {
        await fetchTickets();
      }

      if (detailsOpen && selectedTicket) {
        const refreshed = await api.get(
          `/tickets/${selectedTicket.id}/`
        );
        setSelectedTicket(refreshed.data);
      }
    } catch (err) {
      const data = err.response?.data;

      const message =
        data?.detail ||
        Object.entries(data || {})
          .map(([field, messages]) => {
            const value = Array.isArray(messages)
              ? messages.join(" ")
              : String(messages);

            return `${field}: ${value}`;
          })
          .join("\n") ||
        "Unable to save ticket.";

      setError(message);
      throw err;
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!ticketToDelete) return;

    try {
      setDeleting(true);
      clearMessages();

      await api.delete(`/tickets/${ticketToDelete.id}/`);

      setTicketToDelete(null);
      setSuccess("Ticket deleted successfully.");

      if (tickets.length === 1 && page > 1) {
        setPage((current) => current - 1);
      } else {
        await fetchTickets();
      }

      if (selectedTicket?.id === ticketToDelete.id) {
        setDetailsOpen(false);
        setSelectedTicket(null);
      }
    } catch (err) {
      setError(
        err.response?.data?.detail ||
          "Unable to delete ticket."
      );
    } finally {
      setDeleting(false);
    }
  };

  const handleCommentAdded = async () => {
    await fetchTickets();

    if (selectedTicket?.id) {
      try {
        const response = await api.get(
          `/tickets/${selectedTicket.id}/`
        );
        setSelectedTicket(response.data);
      } catch {
        // The comments component refreshes its own conversation.
      }
    }
  };

  const resetFilters = () => {
    setSearchInput("");
    setSearch("");
    setStatus("");
    setPriority("");
    setCategory("");
    setPage(1);
  };

  const totalPages = Math.max(1, Math.ceil(count / PAGE_SIZE));

  return (
    <div className="space-y-6">
      {/* Page heading */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="flex items-center gap-2">
            <Ticket size={23} className="text-blue-600" />
            <h1 className="text-2xl font-bold text-slate-900">
              Support Tickets
            </h1>
          </div>

          <p className="mt-1 text-sm text-slate-500">
            Manage customer issues, track resolutions, and handle support requests.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => {
              clearMessages();
              fetchTickets();
            }}
            disabled={loading}
            className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-50 disabled:opacity-50"
          >
            <RefreshCw
              size={16}
              className={loading ? "animate-spin" : ""}
            />
            Refresh
          </button>

          {canCreate && (
            <button
              type="button"
              onClick={handleCreate}
              className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700"
            >
              <Plus size={17} />
              Create ticket
            </button>
          )}
        </div>
      </div>

      {/* Notifications */}
      {error && (
        <div className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          <AlertCircle size={18} className="mt-0.5 shrink-0" />
          <p className="whitespace-pre-line">{error}</p>
          <button
            type="button"
            onClick={() => setError("")}
            className="ml-auto text-red-500 hover:text-red-700"
          >
            <X size={17} />
          </button>
        </div>
      )}

      {success && (
        <div className="flex items-center justify-between rounded-xl border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700">
          <span>{success}</span>
          <button
            type="button"
            onClick={() => setSuccess("")}
            className="text-green-600 hover:text-green-800"
          >
            <X size={17} />
          </button>
        </div>
      )}

      {/* Statistics */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Total tickets"
          value={count}
          description="Matching ticket records"
          icon={Ticket}
          color="blue"
        />

        <StatCard
          title="Active tickets"
          value={pageStats.open}
          description="Open, in progress, or waiting on this page"
          icon={Clock3}
          color="amber"
        />

        <StatCard
          title="Urgent tickets"
          value={pageStats.urgent}
          description="Urgent priority on this page"
          icon={AlertTriangle}
          color="red"
        />

        <StatCard
          title="Resolved / closed"
          value={pageStats.resolved}
          description="Completed tickets on this page"
          icon={CheckCircle2}
          color="green"
        />
      </div>

      {/* Search and filters */}
      <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-4">
          <div className="relative">
            <Search
              size={17}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
            />
            <input
              type="text"
              value={searchInput}
              onChange={(event) =>
                setSearchInput(event.target.value)
              }
              placeholder="Search tickets..."
              className="w-full rounded-lg border border-slate-200 py-2.5 pl-10 pr-3 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            />
          </div>

          <select
            value={status}
            onChange={(event) => {
              setStatus(event.target.value);
              setPage(1);
            }}
            className="rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-700 outline-none focus:border-blue-500"
          >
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
            className="rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-700 outline-none focus:border-blue-500"
          >
            {priorityOptions.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>

          <select
            value={category}
            onChange={(event) => {
              setCategory(event.target.value);
              setPage(1);
            }}
            className="rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-700 outline-none focus:border-blue-500"
          >
            {categoryOptions.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>

        {(searchInput || status || priority || category) && (
          <div className="mt-3 flex justify-end">
            <button
              type="button"
              onClick={resetFilters}
              className="text-sm font-medium text-blue-600 hover:text-blue-700"
            >
              Clear filters
            </button>
          </div>
        )}
      </div>

      {/* Ticket table */}
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
          <div>
            <h2 className="font-semibold text-slate-900">
              All tickets
            </h2>
            <p className="mt-1 text-xs text-slate-500">
              {count} matching record{count === 1 ? "" : "s"}
            </p>
          </div>
        </div>

        <TicketTable
          tickets={tickets}
          loading={loading}
          canManage={canManage}
          onView={handleView}
          onEdit={handleEdit}
          onDelete={setTicketToDelete}
        />

        {/* Pagination */}
        <div className="flex flex-col gap-3 border-t border-slate-200 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm text-slate-500">
            {count === 0
              ? "No records"
              : `Showing ${(page - 1) * PAGE_SIZE + 1}–${Math.min(
                  page * PAGE_SIZE,
                  count
                )} of ${count}`}
          </p>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setPage((current) => current - 1)}
              disabled={!hasPrevious || loading}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-600 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <ChevronLeft size={16} />
              Previous
            </button>

            <span className="px-2 text-sm text-slate-600">
              Page {page} of {totalPages}
            </span>

            <button
              type="button"
              onClick={() => setPage((current) => current + 1)}
              disabled={!hasNext || loading}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-600 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
            >
              Next
              <ChevronRight size={16} />
            </button>
          </div>
        </div>
      </div>

      {/* Create / Edit form */}
      <TicketForm
        isOpen={formOpen}
        onClose={() => {
          setFormOpen(false);
          setEditingTicket(null);
        }}
        onSubmit={handleSave}
        ticket={editingTicket}
        customers={customers}
        employees={employees}
        canAssign={canAssign}
        canEditStatus={canEditStatus}
        saving={saving}
      />

      {/* Ticket details and comments */}
      <TicketDetailsModal
        isOpen={detailsOpen}
        ticket={selectedTicket}
        onClose={() => {
          setDetailsOpen(false);
          setSelectedTicket(null);
        }}
        user={user}
        onCommentAdded={handleCommentAdded}
      />

      {/* Delete confirmation */}
      <TicketDeleteModal
        isOpen={Boolean(ticketToDelete)}
        ticket={ticketToDelete}
        onClose={() => setTicketToDelete(null)}
        onConfirm={handleDelete}
        deleting={deleting}
      />
    </div>
  );
}