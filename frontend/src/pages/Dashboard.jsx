import { useCallback, useEffect, useState } from "react";
import {
  Activity,
  AlertCircle,
  BriefcaseBusiness,
  CalendarDays,
  CheckCircle2,
  Clock3,
  RefreshCw,
  Ticket,
  TrendingUp,
  Users,
  UserRoundPlus,
} from "lucide-react";
import api from "../services/api";

const PIPELINE_STAGES = [
  { key: "qualification", label: "Qualification" },
  { key: "needs_analysis", label: "Needs Analysis" },
  { key: "proposal", label: "Proposal" },
  { key: "negotiation", label: "Negotiation" },
  { key: "won", label: "Won" },
  { key: "lost", label: "Lost" },
];

const ACTIVE_TICKET_STATUSES = ["open", "in_progress", "waiting"];

async function fetchAllPages(endpoint) {
  const records = [];
  let page = 1;

  while (page <= 100) {
    const response = await api.get(endpoint, {
      params: { page },
    });

    const payload = response.data;

    if (Array.isArray(payload)) {
      records.push(...payload);
      break;
    }

    const results = payload?.results;

    if (!Array.isArray(results)) {
      break;
    }

    records.push(...results);

    if (!payload.next) {
      break;
    }

    page += 1;
  }

  return records;
}

function formatCurrency(value) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(Number(value) || 0);
}

function formatDate(value) {
  if (!value) return "—";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "—";

  return date.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function formatLabel(value) {
  if (!value) return "—";

  return value
    .replaceAll("_", " ")
    .replace(/\b\w/g, (letter) => letter.toUpperCase());
}

function StatCard({ title, value, description, icon: Icon, iconStyle }) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm font-medium text-slate-500">{title}</p>
          <h3 className="mt-3 text-2xl font-bold tracking-tight text-slate-900">
            {value}
          </h3>
          <p className="mt-2 text-xs text-slate-500">{description}</p>
        </div>

        <div className={`rounded-xl p-3 ${iconStyle}`}>
          <Icon size={21} />
        </div>
      </div>
    </div>
  );
}

function StatusBadge({ value }) {
  const styles = {
    open: "bg-blue-50 text-blue-700",
    in_progress: "bg-amber-50 text-amber-700",
    waiting: "bg-orange-50 text-orange-700",
    resolved: "bg-emerald-50 text-emerald-700",
    closed: "bg-slate-100 text-slate-600",
    won: "bg-emerald-50 text-emerald-700",
    lost: "bg-red-50 text-red-700",
    qualification: "bg-slate-100 text-slate-700",
    needs_analysis: "bg-blue-50 text-blue-700",
    proposal: "bg-violet-50 text-violet-700",
    negotiation: "bg-amber-50 text-amber-700",
  };

  return (
    <span
      className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${
        styles[value] || "bg-slate-100 text-slate-600"
      }`}
    >
      {formatLabel(value)}
    </span>
  );
}

export default function Dashboard({ user }) {
  const [dashboardData, setDashboardData] = useState({
    customers: [],
    leads: [],
    deals: [],
    tickets: [],
  });

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadDashboard = useCallback(async () => {
    setLoading(true);
    setError("");

    const endpoints = [
      { key: "customers", url: "/customers/" },
      { key: "leads", url: "/leads/" },
      { key: "deals", url: "/deals/" },
      { key: "tickets", url: "/tickets/" },
    ];

    const results = await Promise.allSettled(
      endpoints.map((endpoint) => fetchAllPages(endpoint.url))
    );

    const nextData = {
      customers: [],
      leads: [],
      deals: [],
      tickets: [],
    };

    const failedEndpoints = [];

    results.forEach((result, index) => {
      const key = endpoints[index].key;

      if (result.status === "fulfilled") {
        nextData[key] = result.value;
      } else {
        failedEndpoints.push(key);
        console.error(`Failed to load ${key}:`, result.reason);
      }
    });

    setDashboardData(nextData);

    if (failedEndpoints.length > 0) {
      setError(
        `Could not load: ${failedEndpoints.join(
          ", "
        )}. Some dashboard figures may be incomplete.`
      );
    }

    setLoading(false);
  }, []);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  const { customers, leads, deals, tickets } = dashboardData;

  const activeLeads = leads.filter(
    (lead) => !["converted", "lost"].includes(lead.status)
  );

  const totalDealValue = deals.reduce(
    (total, deal) => total + (Number(deal.amount) || 0),
    0
  );

  const activePipelineValue = deals
    .filter((deal) => !["won", "lost"].includes(deal.stage))
    .reduce((total, deal) => total + (Number(deal.amount) || 0), 0);

  const openTickets = tickets.filter((ticket) =>
    ACTIVE_TICKET_STATUSES.includes(ticket.status)
  );

  const urgentTickets = tickets.filter(
    (ticket) =>
      ticket.priority === "urgent" &&
      ACTIVE_TICKET_STATUSES.includes(ticket.status)
  );

  const resolvedTickets = tickets.filter((ticket) =>
    ["resolved", "closed"].includes(ticket.status)
  );

  const now = new Date();

  const dueFollowUps = activeLeads.filter((lead) => {
    if (!lead.follow_up_date) return false;

    return new Date(lead.follow_up_date) <= now;
  });

  const pipeline = PIPELINE_STAGES.map((stage) => {
    const stageDeals = deals.filter((deal) => deal.stage === stage.key);

    return {
      ...stage,
      count: stageDeals.length,
      value: stageDeals.reduce(
        (total, deal) => total + (Number(deal.amount) || 0),
        0
      ),
    };
  });

  const recentDeals = [...deals]
    .sort(
      (a, b) =>
        new Date(b.created_at || 0) - new Date(a.created_at || 0)
    )
    .slice(0, 5);

  const recentTickets = [...tickets]
    .sort(
      (a, b) =>
        new Date(b.created_at || 0) - new Date(a.created_at || 0)
    )
    .slice(0, 5);

  const maxPipelineCount = Math.max(
    ...pipeline.map((stage) => stage.count),
    1
  );

  return (
    <div className="space-y-6">
      {/* Page heading */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="text-sm text-slate-500">
            Workspace / Dashboard
          </p>

          <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900">
            Welcome back, {user?.first_name || user?.username || "there"}
          </h1>

          <p className="mt-1 text-sm text-slate-500">
            Here's an overview of your CRM workspace.
          </p>
        </div>

        <button
          type="button"
          onClick={loadDashboard}
          disabled={loading}
          className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 shadow-sm transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-60"
        >
          <RefreshCw
            size={16}
            className={loading ? "animate-spin" : ""}
          />
          Refresh
        </button>
      </div>

      {/* API warning */}
      {error && (
        <div className="flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">
          <AlertCircle size={19} className="mt-0.5 shrink-0" />
          <p>{error}</p>
        </div>
      )}

      {/* Main statistics */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Total Customers"
          value={loading ? "—" : customers.length}
          description="Customers visible to your account"
          icon={Users}
          iconStyle="bg-blue-50 text-blue-600"
        />

        <StatCard
          title="Active Leads"
          value={loading ? "—" : activeLeads.length}
          description="Leads not converted or lost"
          icon={UserRoundPlus}
          iconStyle="bg-violet-50 text-violet-600"
        />

        <StatCard
          title="Total Deal Value"
          value={loading ? "—" : formatCurrency(totalDealValue)}
          description="Combined value of all visible deals"
          icon={BriefcaseBusiness}
          iconStyle="bg-emerald-50 text-emerald-600"
        />

        <StatCard
          title="Open Tickets"
          value={loading ? "—" : openTickets.length}
          description="Open, in progress, and waiting"
          icon={Ticket}
          iconStyle="bg-orange-50 text-orange-600"
        />
      </div>

      {/* Secondary statistics */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <StatCard
          title="Active Pipeline Value"
          value={loading ? "—" : formatCurrency(activePipelineValue)}
          description="Excludes won and lost deals"
          icon={TrendingUp}
          iconStyle="bg-indigo-50 text-indigo-600"
        />

        <StatCard
          title="Follow-ups Due"
          value={loading ? "—" : dueFollowUps.length}
          description="Active leads with a due follow-up date"
          icon={CalendarDays}
          iconStyle="bg-amber-50 text-amber-600"
        />

        <StatCard
          title="Resolved Tickets"
          value={loading ? "—" : resolvedTickets.length}
          description="Resolved and closed tickets"
          icon={CheckCircle2}
          iconStyle="bg-teal-50 text-teal-600"
        />
      </div>

      {/* Pipeline and support overview */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h2 className="text-base font-bold text-slate-900">
                Deal Pipeline
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                Deals grouped by their current stage
              </p>
            </div>

            <div className="rounded-xl bg-indigo-50 p-2.5 text-indigo-600">
              <Activity size={20} />
            </div>
          </div>

          {loading ? (
            <p className="py-12 text-center text-sm text-slate-500">
              Loading pipeline...
            </p>
          ) : deals.length === 0 ? (
            <p className="py-12 text-center text-sm text-slate-500">
              No deal records available.
            </p>
          ) : (
            <div className="mt-6 space-y-5">
              {pipeline.map((stage) => (
                <div key={stage.key}>
                  <div className="mb-2 flex items-center justify-between gap-3">
                    <span className="text-sm font-medium text-slate-700">
                      {stage.label}
                    </span>

                    <div className="text-right">
                      <span className="text-sm font-bold text-slate-900">
                        {stage.count}
                      </span>
                      <span className="ml-2 text-xs text-slate-500">
                        {formatCurrency(stage.value)}
                      </span>
                    </div>
                  </div>

                  <div className="h-2.5 overflow-hidden rounded-full bg-slate-100">
                    <div
                      className="h-full rounded-full bg-indigo-500 transition-all"
                      style={{
                        width: `${
                          (stage.count / maxPipelineCount) * 100
                        }%`,
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}

          <div className="mt-6 border-t border-slate-100 pt-4">
            <div className="flex items-center justify-between">
              <span className="text-sm text-slate-500">
                Active pipeline
              </span>
              <span className="text-base font-bold text-slate-900">
                {loading ? "—" : formatCurrency(activePipelineValue)}
              </span>
            </div>
          </div>
        </section>

        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h2 className="text-base font-bold text-slate-900">
                Support Overview
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                Current ticket workload
              </p>
            </div>

            <div className="rounded-xl bg-orange-50 p-2.5 text-orange-600">
              <Ticket size={20} />
            </div>
          </div>

          {loading ? (
            <p className="py-12 text-center text-sm text-slate-500">
              Loading support data...
            </p>
          ) : (
            <div className="mt-6 space-y-4">
              <div className="flex items-center justify-between rounded-xl bg-blue-50 p-4">
                <div>
                  <p className="text-sm font-medium text-blue-800">
                    Active tickets
                  </p>
                  <p className="mt-1 text-xs text-blue-600">
                    Open, in progress, and waiting
                  </p>
                </div>
                <span className="text-2xl font-bold text-blue-800">
                  {openTickets.length}
                </span>
              </div>

              <div className="flex items-center justify-between rounded-xl bg-red-50 p-4">
                <div>
                  <p className="text-sm font-medium text-red-800">
                    Urgent active tickets
                  </p>
                  <p className="mt-1 text-xs text-red-600">
                    Requiring priority attention
                  </p>
                </div>
                <span className="text-2xl font-bold text-red-800">
                  {urgentTickets.length}
                </span>
              </div>

              <div className="flex items-center justify-between rounded-xl bg-emerald-50 p-4">
                <div>
                  <p className="text-sm font-medium text-emerald-800">
                    Resolved or closed
                  </p>
                  <p className="mt-1 text-xs text-emerald-600">
                    Completed support requests
                  </p>
                </div>
                <span className="text-2xl font-bold text-emerald-800">
                  {resolvedTickets.length}
                </span>
              </div>
            </div>
          )}
        </section>
      </div>

      {/* Recent records */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
        <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="flex items-center justify-between border-b border-slate-100 p-5">
            <div>
              <h2 className="text-base font-bold text-slate-900">
                Recent Deals
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                Latest opportunities in your workspace
              </p>
            </div>
            <BriefcaseBusiness size={20} className="text-slate-400" />
          </div>

          {loading ? (
            <p className="p-8 text-center text-sm text-slate-500">
              Loading deals...
            </p>
          ) : recentDeals.length === 0 ? (
            <p className="p-8 text-center text-sm text-slate-500">
              No deals available.
            </p>
          ) : (
            <div className="divide-y divide-slate-100">
              {recentDeals.map((deal) => (
                <div
                  key={deal.id}
                  className="flex flex-col gap-2 p-4 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-slate-900">
                      {deal.name}
                    </p>
                    <p className="mt-1 text-xs text-slate-500">
                      {deal.customer_name || "Customer not specified"}
                    </p>
                    <p className="mt-1 text-xs text-slate-400">
                      Created {formatDate(deal.created_at)}
                    </p>
                  </div>

                  <div className="flex items-center justify-between gap-3 sm:flex-col sm:items-end">
                    <span className="text-sm font-bold text-slate-900">
                      {formatCurrency(deal.amount)}
                    </span>
                    <StatusBadge value={deal.stage} />
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="flex items-center justify-between border-b border-slate-100 p-5">
            <div>
              <h2 className="text-base font-bold text-slate-900">
                Recent Support Tickets
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                Latest customer support requests
              </p>
            </div>
            <Clock3 size={20} className="text-slate-400" />
          </div>

          {loading ? (
            <p className="p-8 text-center text-sm text-slate-500">
              Loading tickets...
            </p>
          ) : recentTickets.length === 0 ? (
            <p className="p-8 text-center text-sm text-slate-500">
              No tickets available.
            </p>
          ) : (
            <div className="divide-y divide-slate-100">
              {recentTickets.map((ticket) => (
                <div
                  key={ticket.id}
                  className="flex flex-col gap-2 p-4 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-indigo-600">
                      {ticket.ticket_number || `Ticket #${ticket.id}`}
                    </p>
                    <p className="mt-1 truncate text-sm font-semibold text-slate-900">
                      {ticket.subject}
                    </p>
                    <p className="mt-1 text-xs text-slate-500">
                      {ticket.customer_name || "Customer not specified"}
                    </p>
                  </div>

                  <div className="flex items-center justify-between gap-3 sm:flex-col sm:items-end">
                    <StatusBadge value={ticket.status} />
                    <span className="text-xs text-slate-500">
                      {formatDate(ticket.created_at)}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>

      {/* Follow-ups */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="flex items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-bold text-slate-900">
              Follow-ups Due
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Active leads whose follow-up date has arrived
            </p>
          </div>

          <CalendarDays size={20} className="text-slate-400" />
        </div>

        {loading ? (
          <p className="py-8 text-center text-sm text-slate-500">
            Loading follow-ups...
          </p>
        ) : dueFollowUps.length === 0 ? (
          <p className="py-8 text-center text-sm text-slate-500">
            No overdue follow-ups found.
          </p>
        ) : (
          <div className="mt-4 divide-y divide-slate-100">
            {dueFollowUps.slice(0, 5).map((lead) => (
              <div
                key={lead.id}
                className="flex flex-col gap-2 py-3 sm:flex-row sm:items-center sm:justify-between"
              >
                <div>
                  <p className="text-sm font-semibold text-slate-900">
                    {lead.first_name} {lead.last_name}
                  </p>
                  <p className="text-xs text-slate-500">
                    {lead.company_name || lead.email}
                  </p>
                </div>

                <div className="flex items-center gap-2 text-xs font-medium text-amber-700">
                  <CalendarDays size={14} />
                  Due {formatDate(lead.follow_up_date)}
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}