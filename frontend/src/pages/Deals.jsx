
import { useCallback, useEffect, useState } from "react";
import {
  Search,
  Plus,
  RefreshCw,
  ChevronLeft,
  ChevronRight,
  X,
  BriefcaseBusiness,
  IndianRupee,
  Trophy,
  Target,
} from "lucide-react";

import api from "../services/api";
import { useAuth } from "../context/AuthContext";

import DealForm from "../components/deals/DealForm";
import DealTable from "../components/deals/DealTable";
import DealDeleteModal from "../components/deals/DealDeleteModal";
import DealDetailsModal from "../components/deals/DealDetailsModal";

const stageOptions = [
  { value: "qualification", label: "Qualification" },
  { value: "needs_analysis", label: "Needs Analysis" },
  { value: "proposal", label: "Proposal" },
  { value: "negotiation", label: "Negotiation" },
  { value: "won", label: "Won" },
  { value: "lost", label: "Lost" },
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

async function fetchAllPages(endpoint, initialParams = {}) {
  let pageNumber = 1;
  let results = [];
  let hasNext = true;

  while (hasNext) {
    const response = await api.get(endpoint, {
      params: {
        ...initialParams,
        page: pageNumber,
      },
    });

    const data = response.data;

    if (Array.isArray(data)) {
      results = [...results, ...data];
      hasNext = false;
    } else {
      results = [...results, ...(data.results || [])];
      hasNext = Boolean(data.next);
      pageNumber += 1;
    }
  }

  return results;
}

export default function Deals() {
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

  const [deals, setDeals] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [leads, setLeads] = useState([]);
  const [employees, setEmployees] = useState([]);

  const [loading, setLoading] = useState(true);
  const [referenceLoading, setReferenceLoading] = useState(false);

  const [page, setPage] = useState(1);
  const [count, setCount] = useState(0);
  const [nextPage, setNextPage] = useState(false);
  const [previousPage, setPreviousPage] = useState(false);

  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [stage, setStage] = useState("");

  const [modalDeal, setModalDeal] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [viewDeal, setViewDeal] = useState(null);

  const [saving, setSaving] = useState(false);

  const [deleteDeal, setDeleteDeal] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState("");

  const [pageError, setPageError] = useState("");
  const [referenceError, setReferenceError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(search.trim());
      setPage(1);
    }, 350);

    return () => clearTimeout(timer);
  }, [search]);

  // Fetch deals with search, filters and pagination.
  const fetchDeals = useCallback(async () => {
    setLoading(true);
    setPageError("");

    try {
      const params = {
        page,
        ordering: "-created_at",
      };

      if (debouncedSearch) {
        params.search = debouncedSearch;
      }

      if (stage) {
        params.stage = stage;
      }

      const response = await api.get("/deals/", { params });
      const data = response.data;

      if (Array.isArray(data)) {
        setDeals(data);
        setCount(data.length);
        setNextPage(false);
        setPreviousPage(false);
      } else {
        setDeals(data.results || []);
        setCount(data.count || 0);
        setNextPage(Boolean(data.next));
        setPreviousPage(Boolean(data.previous));
      }
    } catch (error) {
      setPageError(getErrorMessage(error));
      setDeals([]);
      setCount(0);
      setNextPage(false);
      setPreviousPage(false);
    } finally {
      setLoading(false);
    }
  }, [page, debouncedSearch, stage]);

  useEffect(() => {
    fetchDeals();
  }, [fetchDeals]);

  // Load dropdown data and identify leads already linked to deals.
  const fetchReferenceData = useCallback(async () => {
    setReferenceLoading(true);
    setReferenceError("");

    try {
      const [
        customerResults,
        convertedLeads,
        allDeals,
        employeeResults,
      ] = await Promise.all([
        fetchAllPages("/customers/"),
        fetchAllPages("/leads/", { status: "converted" }),
        fetchAllPages("/deals/"),
        canAssign
          ? fetchAllPages("/auth/employees/")
          : Promise.resolve([]),
      ]);

      const linkedLeadIds = new Set(
        allDeals
          .filter((deal) => deal.lead)
          .map((deal) => String(deal.lead))
      );

      const availableLeads = convertedLeads.map((lead) => ({
        ...lead,
        has_deal: linkedLeadIds.has(String(lead.id)),
      }));

      setCustomers(customerResults);
      setLeads(availableLeads);
      setEmployees(employeeResults);
    } catch (error) {
      setReferenceError(getErrorMessage(error));
    } finally {
      setReferenceLoading(false);
    }
  }, [canAssign]);

  useEffect(() => {
    fetchReferenceData();
  }, [fetchReferenceData]);

  const openCreateModal = () => {
    setModalDeal(null);
    setModalOpen(true);
  };

  const openEditModal = (deal) => {
    setModalDeal(deal);
    setModalOpen(true);
  };

  const closeModal = () => {
    setModalOpen(false);
    setModalDeal(null);
  };

  // Create or update a deal.
  const handleSave = async (form) => {
    setSaving(true);
    setPageError("");
    setSuccessMessage("");

    try {
      const payload = { ...form };

      // Sales agents are automatically assigned by the backend.
      if (!canAssign) {
        delete payload.assigned_to;
      }

      if (modalDeal) {
        await api.patch(`/deals/${modalDeal.id}/`, payload);
      } else {
        await api.post("/deals/", payload);
      }

      closeModal();

      setSuccessMessage(
        modalDeal
          ? "Deal updated successfully."
          : "Deal created successfully."
      );

      if (!modalDeal && page !== 1) {
        setPage(1);
      } else {
        await fetchDeals();
      }

      await fetchReferenceData();
    } finally {
      setSaving(false);
    }
  };

  // Delete a deal.
  const handleDelete = async () => {
    if (!deleteDeal) return;

    setDeleting(true);
    setDeleteError("");

    try {
      await api.delete(`/deals/${deleteDeal.id}/`);

      setDeleteDeal(null);
      setSuccessMessage("Deal deleted successfully.");

      await fetchReferenceData();

      if (deals.length === 1 && page > 1) {
        setPage((previous) => previous - 1);
      } else {
        await fetchDeals();
      }
    } catch (error) {
      setDeleteError(getErrorMessage(error));
    } finally {
      setDeleting(false);
    }
  };

  const clearFilters = () => {
    setSearch("");
    setDebouncedSearch("");
    setStage("");
    setPage(1);
  };

  const totalPages = Math.max(1, Math.ceil(count / 10));

  // Current-page statistics.
  const currentPageValue = deals.reduce(
    (total, deal) => total + Number(deal.amount || 0),
    0
  );

  const wonOnPage = deals.filter(
    (deal) => deal.stage === "won"
  );

  const wonValue = wonOnPage.reduce(
    (total, deal) => total + Number(deal.amount || 0),
    0
  );

  const activeOnPage = deals.filter(
    (deal) => !["won", "lost"].includes(deal.stage)
  ).length;

  const inputClass =
    "rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-700 outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100";

  return (
    <div className="space-y-6">

      {/* Page heading */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-slate-900">
            Deals
          </h2>

          <p className="mt-1 text-sm text-slate-500">
            Track sales opportunities, manage deal stages, and monitor revenue.
          </p>
        </div>

        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => {
              fetchDeals();
              fetchReferenceData();
            }}
            disabled={loading || referenceLoading}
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
              Add deal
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
            className="shrink-0"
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
            <p className="text-sm text-slate-500">Total deals</p>
            <div className="rounded-xl bg-indigo-50 p-2.5 text-indigo-600">
              <BriefcaseBusiness size={20} />
            </div>
          </div>

          <h3 className="mt-3 text-2xl font-bold text-slate-900">
            {count}
          </h3>

          <p className="mt-1 text-xs text-slate-400">
            Matching deal records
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
            <p className="text-sm text-slate-500">Active deals</p>
            <div className="rounded-xl bg-blue-50 p-2.5 text-blue-600">
              <Target size={20} />
            </div>
          </div>

          <h3 className="mt-3 text-2xl font-bold text-slate-900">
            {activeOnPage}
          </h3>

          <p className="mt-1 text-xs text-slate-400">
            Current page only
          </p>
        </div>

        <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <p className="text-sm text-slate-500">Won revenue</p>
            <div className="rounded-xl bg-violet-50 p-2.5 text-violet-600">
              <Trophy size={20} />
            </div>
          </div>

          <h3 className="mt-3 text-2xl font-bold text-slate-900">
            {formatCurrency(wonValue)}
          </h3>

          <p className="mt-1 text-xs text-slate-400">
            Current page only
          </p>
        </div>

      </div>

      {/* Search and filters */}
      <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
        <div className="flex flex-col gap-3 sm:flex-row">

          <div className="relative min-w-0 flex-1">
            <Search
              size={17}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
            />

            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search deal, customer or lead..."
              className="w-full rounded-xl border border-slate-200 py-2.5 pl-10 pr-4 text-sm outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
            />
          </div>

          <select
            value={stage}
            onChange={(event) => {
              setStage(event.target.value);
              setPage(1);
            }}
            className={inputClass}
          >
            <option value="">All stages</option>

            {stageOptions.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={clearFilters}
            className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-600 transition hover:bg-slate-50"
          >
            Clear
          </button>
        </div>
      </div>

      {/* Reference data errors */}
      {referenceError && (
        <div className="whitespace-pre-line rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">
          Unable to load some dropdown data: {referenceError}
        </div>
      )}

      {/* Deal directory */}
      <div className="overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-sm">

        <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
          <div>
            <h3 className="font-bold text-slate-900">
              Deal directory
            </h3>

            <p className="mt-1 text-xs text-slate-400">
              {count} deal{count !== 1 ? "s" : ""}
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

        <DealTable
          deals={deals}
          loading={loading}
          canManage={canManage}
          onView={setViewDeal}
          onEdit={openEditModal}
          onDelete={(deal) => {
            setDeleteDeal(deal);
            setDeleteError("");
          }}
        />

        {/* Pagination */}
        <div className="flex flex-col justify-between gap-3 border-t border-slate-100 px-5 py-4 sm:flex-row sm:items-center">

          <p className="text-xs text-slate-400">
            Showing {count === 0 ? 0 : (page - 1) * 10 + 1}–
            {Math.min(page * 10, count)} of {count} deals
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
      <DealForm
        isOpen={modalOpen}
        deal={modalDeal}
        customers={customers}
        leads={leads}
        employees={employees}
        canAssign={canAssign}
        onClose={closeModal}
        onSubmit={handleSave}
        saving={saving}
      />

      {/* View */}
      <DealDetailsModal
        isOpen={Boolean(viewDeal)}
        deal={viewDeal}
        onClose={() => setViewDeal(null)}
      />

      {/* Delete */}
      <DealDeleteModal
        isOpen={Boolean(deleteDeal)}
        deal={deleteDeal}
        onClose={() => {
          setDeleteDeal(null);
          setDeleteError("");
        }}
        onConfirm={handleDelete}
        deleting={deleting}
      />

      {deleteError && (
        <div className="fixed bottom-5 right-5 z-[60] max-w-md whitespace-pre-line rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700 shadow-xl">
          <div className="flex items-start justify-between gap-3">
            <p>{deleteError}</p>
            <button
              type="button"
              onClick={() => setDeleteError("")}
              aria-label="Dismiss error"
            >
              <X size={17} />
            </button>
          </div>
        </div>
      )}

    </div>
  );
}