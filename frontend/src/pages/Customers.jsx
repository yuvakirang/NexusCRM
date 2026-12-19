
import { useCallback, useEffect, useState } from "react";
import {
  Search,
  Plus,
  Users,
  Building2,
  Eye,
  ChevronLeft,
  ChevronRight,
  RefreshCw,
} from "lucide-react";

import api from "../services/api";
import { useAuth } from "../context/AuthContext";

import CustomerForm from "../components/customers/CustomerForm";
import CustomerDeleteModal from "../components/customers/CustomerDeleteModal";
import CustomerTable from "../components/customers/CustomerTable";

const statusOptions = [
  { value: "lead", label: "Lead" },
  { value: "prospect", label: "Prospect" },
  { value: "active", label: "Active" },
  { value: "inactive", label: "Inactive" },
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

export default function Customers() {
  const { user } = useAuth();

  const role = user?.role;

  const canManage =
    user?.is_superuser ||
    ["admin", "manager", "sales_agent"].includes(role);

  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [count, setCount] = useState(0);
  const [nextPage, setNextPage] = useState(false);
  const [previousPage, setPreviousPage] = useState(false);

  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");

  const [status, setStatus] = useState("");
  const [customerType, setCustomerType] = useState("");
  const [country, setCountry] = useState("");

  const [modalCustomer, setModalCustomer] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [readOnly, setReadOnly] = useState(false);

  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [deleteCustomer, setDeleteCustomer] = useState(null);
  const [deleteError, setDeleteError] = useState("");
  const [pageError, setPageError] = useState("");

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(search.trim());
      setPage(1);
    }, 350);

    return () => clearTimeout(timer);
  }, [search]);

  const fetchCustomers = useCallback(async () => {
    setLoading(true);
    setPageError("");

    try {
      const params = {
        page,
        ordering: "-created_at",
      };

      if (debouncedSearch) params.search = debouncedSearch;
      if (status) params.status = status;
      if (customerType) params.customer_type = customerType;
      if (country) params.country = country;

      const response = await api.get("/customers/", { params });
      const data = response.data;

      if (Array.isArray(data)) {
        setCustomers(data);
        setCount(data.length);
        setNextPage(false);
        setPreviousPage(false);
      } else {
        setCustomers(data.results || []);
        setCount(data.count || 0);
        setNextPage(Boolean(data.next));
        setPreviousPage(Boolean(data.previous));
      }
    } catch (error) {
      setPageError(getErrorMessage(error));
      setCustomers([]);
      setCount(0);
    } finally {
      setLoading(false);
    }
  }, [page, debouncedSearch, status, customerType, country]);

  useEffect(() => {
    fetchCustomers();
  }, [fetchCustomers]);

  const openCreateModal = () => {
    setModalCustomer(null);
    setReadOnly(false);
    setModalOpen(true);
  };

  const openEditModal = (customer) => {
    setModalCustomer(customer);
    setReadOnly(false);
    setModalOpen(true);
  };

  const openViewModal = (customer) => {
    setModalCustomer(customer);
    setReadOnly(true);
    setModalOpen(true);
  };

  const closeModal = () => {
    setModalOpen(false);
    setModalCustomer(null);
    setReadOnly(false);
  };

  const handleSave = async (form) => {
    setSaving(true);

    try {
      const payload = {
        first_name: form.first_name,
        last_name: form.last_name,
        email: form.email,
        phone: form.phone,
        customer_type: form.customer_type,
        company_name: form.company_name,
        job_title: form.job_title,
        website: form.website,
        address: form.address,
        city: form.city,
        state: form.state,
        country: form.country,
        status: form.status,
        source: form.source,
        notes: form.notes,
      };

      if (modalCustomer) {
        await api.patch(
          `/customers/${modalCustomer.id}/`,
          payload
        );
      } else {
        await api.post("/customers/", payload);
      }

      closeModal();
      await fetchCustomers();
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteCustomer) return;

    setDeleting(true);
    setDeleteError("");

    try {
      await api.delete(`/customers/${deleteCustomer.id}/`);

      setDeleteCustomer(null);

      if (customers.length === 1 && page > 1) {
        setPage((previous) => previous - 1);
      } else {
        await fetchCustomers();
      }
    } catch (error) {
      setDeleteError(getErrorMessage(error));
    } finally {
      setDeleting(false);
    }
  };

  const totalPages = Math.max(1, Math.ceil(count / 10));

  const clearFilters = () => {
    setSearch("");
    setDebouncedSearch("");
    setStatus("");
    setCustomerType("");
    setCountry("");
    setPage(1);
  };

  const inputClass =
    "rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-700 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100";

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-slate-900">
            Customers
          </h2>

          <p className="mt-1 text-sm text-slate-500">
            Manage your customer relationships and information.
          </p>
        </div>

        <div className="flex gap-2">
          <button
            onClick={fetchCustomers}
            disabled={loading}
            className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-600 hover:bg-slate-50"
          >
            <RefreshCw
              size={16}
              className={loading ? "animate-spin" : ""}
            />
            Refresh
          </button>

          {canManage && (
            <button
              onClick={openCreateModal}
              className="flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white shadow-lg shadow-blue-200 hover:bg-blue-700"
            >
              <Plus size={17} />
              Add customer
            </button>
          )}
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <p className="text-sm text-slate-500">Total customers</p>
            <div className="rounded-xl bg-blue-50 p-2.5 text-blue-600">
              <Users size={20} />
            </div>
          </div>

          <h3 className="mt-3 text-2xl font-bold text-slate-900">
            {count}
          </h3>

          <p className="mt-1 text-xs text-slate-400">
            Matching customer records
          </p>
        </div>

        <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <p className="text-sm text-slate-500">Current page</p>
            <div className="rounded-xl bg-violet-50 p-2.5 text-violet-600">
              <Building2 size={20} />
            </div>
          </div>

          <h3 className="mt-3 text-2xl font-bold text-slate-900">
            {page} / {totalPages}
          </h3>

          <p className="mt-1 text-xs text-slate-400">
            10 records per page
          </p>
        </div>

        <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <p className="text-sm text-slate-500">Account access</p>
            <div className="rounded-xl bg-emerald-50 p-2.5 text-emerald-600">
              <Eye size={20} />
            </div>
          </div>

          <h3 className="mt-3 text-lg font-bold capitalize text-slate-900">
            {role?.replaceAll("_", " ") || "User"}
          </h3>

          <p className="mt-1 text-xs text-slate-400">
            {canManage ? "Customer management access" : "Read-only access"}
          </p>
        </div>
      </div>

      <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
        <div className="flex flex-col gap-3 xl:flex-row">
          <div className="relative flex-1">
            <Search
              size={17}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
            />

            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search name, email, phone or company..."
              className="w-full rounded-xl border border-slate-200 py-2.5 pl-10 pr-4 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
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
            value={customerType}
            onChange={(event) => {
              setCustomerType(event.target.value);
              setPage(1);
            }}
            className={inputClass}
          >
            <option value="">All types</option>
            <option value="individual">Individual</option>
            <option value="business">Business</option>
          </select>

          <input
            value={country}
            onChange={(event) => {
              setCountry(event.target.value);
              setPage(1);
            }}
            placeholder="Country filter"
            className={inputClass}
          />

          <button
            onClick={clearFilters}
            className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-600 hover:bg-slate-50"
          >
            Clear
          </button>
        </div>
      </div>

      <div className="overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-sm">
        <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
          <div>
            <h3 className="font-bold text-slate-900">
              Customer directory
            </h3>

            <p className="mt-1 text-xs text-slate-400">
              {count} customer record{count !== 1 ? "s" : ""}
            </p>
          </div>

          <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700">
            Live API
          </span>
        </div>

        {pageError && (
          <div className="m-5 whitespace-pre-line rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">
            {pageError}
          </div>
        )}

        <CustomerTable
          customers={customers}
          canManage={canManage}
          loading={loading}
          onView={openViewModal}
          onEdit={openEditModal}
          onDelete={(customer) => {
            setDeleteCustomer(customer);
            setDeleteError("");
          }}
        />

        <div className="flex flex-col justify-between gap-3 border-t border-slate-100 px-5 py-4 sm:flex-row sm:items-center">
          <p className="text-xs text-slate-400">
            Showing {count === 0 ? 0 : (page - 1) * 10 + 1}–
            {Math.min(page * 10, count)} of {count} customers
          </p>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setPage((previous) => previous - 1)}
              disabled={!previousPage || loading}
              className="flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <ChevronLeft size={15} />
              Previous
            </button>

            <span className="px-2 text-xs font-semibold text-slate-600">
              {page} / {totalPages}
            </span>

            <button
              onClick={() => setPage((previous) => previous + 1)}
              disabled={!nextPage || loading}
              className="flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
            >
              Next
              <ChevronRight size={15} />
            </button>
          </div>
        </div>
      </div>

      {modalOpen && (
        <CustomerForm
          key={modalCustomer?.id ?? "new"}
          customer={modalCustomer}
          onClose={closeModal}
          onSave={handleSave}
          saving={saving}
          readOnly={readOnly}
        />
      )}

      {deleteCustomer && (
        <CustomerDeleteModal
          customer={deleteCustomer}
          onClose={() => {
            setDeleteCustomer(null);
            setDeleteError("");
          }}
          onConfirm={handleDelete}
          deleting={deleting}
          error={deleteError}
        />
      )}
    </div>
  );
}