
import { useEffect, useRef, useState } from "react";
import {
  Navigate,
  Route,
  Routes,
  useNavigate,
} from "react-router-dom";

import { useAuth } from "./context/AuthContext";
import api from "./services/api";

import Login from "./pages/Login";
import ProtectedRoute from "./components/ProtectedRoute";
import Dashboard from "./pages/Dashboard";
import Customers from "./pages/Customers";
import Leads from "./pages/Leads";
import Deals from "./pages/Deals";
import Tickets from "./pages/Tickets";
import Employees from "./pages/Employees";
import SettingsPage from "./pages/Settings";

import {
  LayoutDashboard,
  Users,
  UserRoundPlus,
  BriefcaseBusiness,
  Ticket as TicketIcon,
  UserCog,
  Settings,
  Search,
  Bell,
  ChevronDown,
  Menu,
  X,
  Activity,
  LogOut,
  UserRound,
  ShieldCheck,
  LoaderCircle,
  ArrowUpRight,
} from "lucide-react";

// --------------------------------------------------
// USER HELPERS
// --------------------------------------------------

const getDisplayName = (user) => {
  const fullName = [user?.first_name, user?.last_name]
    .filter(Boolean)
    .join(" ")
    .trim();

  return fullName || user?.username || "User";
};

const getInitials = (user) => {
  const name = getDisplayName(user);

  return name
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() || "")
    .join("");
};

const formatRole = (role) => {
  if (!role) return "Team member";

  return role.replaceAll("_", " ");
};

// --------------------------------------------------
// SIDEBAR NAVIGATION
// --------------------------------------------------

const navigation = [
  { name: "Dashboard", icon: LayoutDashboard },
  { name: "Customers", icon: Users },
  { name: "Leads", icon: UserRoundPlus },
  { name: "Deals", icon: BriefcaseBusiness },
  { name: "Tickets", icon: TicketIcon },
  { name: "Employees", icon: UserCog },
];

// --------------------------------------------------
// GLOBAL SEARCH CONFIGURATION
// --------------------------------------------------

const searchResources = [
  {
    page: "Customers",
    endpoint: "/customers/",
    icon: Users,
  },
  {
    page: "Leads",
    endpoint: "/leads/",
    icon: UserRoundPlus,
  },
  {
    page: "Deals",
    endpoint: "/deals/",
    icon: BriefcaseBusiness,
  },
  {
    page: "Tickets",
    endpoint: "/tickets/",
    icon: TicketIcon,
  },
  {
    page: "Employees",
    endpoint: "/auth/employees/",
    icon: UserCog,
  },
];

const getSearchItems = (data) => {
  if (Array.isArray(data)) return data;

  if (Array.isArray(data?.results)) {
    return data.results;
  }

  if (Array.isArray(data?.data)) {
    return data.data;
  }

  return [];
};

const getSearchableText = (item) => {
  return Object.entries(item || {})
    .filter(([, value]) =>
      ["string", "number"].includes(typeof value)
    )
    .map(([, value]) => String(value))
    .join(" ")
    .toLowerCase();
};

const getResultTitle = (page, item) => {
  if (page === "Customers" || page === "Leads") {
    const fullName = [
      item.first_name,
      item.last_name,
    ]
      .filter(Boolean)
      .join(" ")
      .trim();

    return (
      fullName ||
      item.name ||
      item.company_name ||
      `Record #${item.id}`
    );
  }

  if (page === "Deals") {
    return (
      item.name ||
      item.title ||
      item.deal_name ||
      item.customer_name ||
      `Deal #${item.id}`
    );
  }

  if (page === "Tickets") {
    return (
      item.subject ||
      item.title ||
      item.ticket_number ||
      item.ticket_id ||
      `Ticket #${item.id}`
    );
  }

  if (page === "Employees") {
    const fullName = [
      item.first_name,
      item.last_name,
    ]
      .filter(Boolean)
      .join(" ")
      .trim();

    return (
      fullName ||
      item.username ||
      item.email ||
      `Employee #${item.id}`
    );
  }

  return `Record #${item.id}`;
};

const getResultSubtitle = (page, item) => {
  if (page === "Customers" || page === "Leads") {
    return (
      item.company_name ||
      item.email ||
      item.phone ||
      page.slice(0, -1)
    );
  }

  if (page === "Deals") {
    return (
      item.customer_name ||
      item.stage ||
      "Deal"
    );
  }

  if (page === "Tickets") {
    return (
      item.status ||
      item.priority ||
      "Support ticket"
    );
  }

  if (page === "Employees") {
    return (
      item.email ||
      item.role ||
      "Team member"
    );
  }

  return page;
};

// --------------------------------------------------
// SIDEBAR
// --------------------------------------------------

function Sidebar({
  activePage,
  setActivePage,
  open,
  setOpen,
  user,
  onLogout,
  onOpenSettings,
}) {
  return (
    <>
      {open && (
        <button
          aria-label="Close sidebar overlay"
          className="fixed inset-0 z-40 bg-slate-950/40 lg:hidden"
          onClick={() => setOpen(false)}
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-[260px] flex-col bg-[#111c35] text-white transition-transform duration-300 ${
          open ? "translate-x-0" : "-translate-x-full"
        } lg:translate-x-0`}
      >
        <div className="flex h-[78px] items-center justify-between border-b border-white/10 px-6">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-500">
              <Activity size={23} />
            </div>

            <div>
              <h1 className="text-xl font-bold tracking-tight">
                NexusCRM
              </h1>

              <p className="text-[10px] font-medium uppercase tracking-[2px] text-slate-400">
                Business platform
              </p>
            </div>
          </div>

          <button
            className="rounded-lg p-2 text-slate-400 hover:bg-white/10 lg:hidden"
            onClick={() => setOpen(false)}
            aria-label="Close menu"
          >
            <X size={20} />
          </button>
        </div>

        <div className="px-5 pt-8">
          <p className="mb-4 px-3 text-[10px] font-bold uppercase tracking-[2px] text-slate-500">
            Workspace
          </p>

          <nav className="space-y-1">
            {navigation.map((item) => {
              const Icon = item.icon;
              const active = activePage === item.name;

              return (
                <button
                  key={item.name}
                  onClick={() => {
                    setActivePage(item.name);
                    setOpen(false);
                  }}
                  className={`flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left text-sm font-medium transition ${
                    active
                      ? "bg-blue-600 text-white shadow-lg shadow-blue-950/30"
                      : "text-slate-400 hover:bg-white/5 hover:text-white"
                  }`}
                >
                  <Icon size={19} />
                  {item.name}
                </button>
              );
            })}
          </nav>
        </div>

        <div className="mt-auto px-5 pb-6">
          <p className="mb-4 px-3 text-[10px] font-bold uppercase tracking-[2px] text-slate-500">
            Preferences
          </p>

          <button
            onClick={() => {
              onOpenSettings("profile");
              setOpen(false);
            }}
            className={`flex w-full items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium transition ${
              activePage === "Settings"
                ? "bg-blue-600 text-white"
                : "text-slate-400 hover:bg-white/5 hover:text-white"
            }`}
          >
            <Settings size={19} />
            Settings
          </button>

          <div className="mt-6 flex items-center gap-3 rounded-xl border border-white/10 bg-white/5 p-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-blue-500 text-sm font-bold">
              {getInitials(user)}
            </div>

            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold">
                {getDisplayName(user)}
              </p>

              <p className="truncate text-xs capitalize text-slate-400">
                {formatRole(user?.role)}
              </p>
            </div>

            <button
              type="button"
              onClick={onLogout}
              aria-label="Sign out"
              title="Sign out"
              className="rounded-lg p-2 text-slate-400 transition hover:bg-white/10 hover:text-white"
            >
              <LogOut size={17} />
            </button>
          </div>
        </div>
      </aside>
    </>
  );
}

// --------------------------------------------------
// DASHBOARD LAYOUT
// --------------------------------------------------

function DashboardLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const [activePage, setActivePage] = useState("Dashboard");
  const [sidebarOpen, setSidebarOpen] = useState(false);

  // Settings section state
  const [settingsSection, setSettingsSection] = useState("profile");

  // Search state
  const [search, setSearch] = useState("");
  const [searchResults, setSearchResults] = useState([]);
  const [searchLoading, setSearchLoading] = useState(false);
  const [searchError, setSearchError] = useState("");
  const [searchOpen, setSearchOpen] = useState(false);

  // Profile dropdown state
  const [profileOpen, setProfileOpen] = useState(false);

  // Refs
  const searchRef = useRef(null);
  const searchInputRef = useRef(null);
  const profileRef = useRef(null);

  // ------------------------------------------------
  // LOGOUT
  // ------------------------------------------------

  const handleLogout = async () => {
    setProfileOpen(false);

    try {
      await logout();
    } finally {
      navigate("/login", { replace: true });
    }
  };

  // ------------------------------------------------
  // OPEN SETTINGS SECTION
  // ------------------------------------------------

  const openSettings = (section = "profile") => {
    setSettingsSection(section);
    setActivePage("Settings");
    setProfileOpen(false);
    setSearchOpen(false);
    setSidebarOpen(false);
  };

  // ------------------------------------------------
  // GLOBAL SEARCH
  // ------------------------------------------------

  useEffect(() => {
    const query = search.trim();

    if (query.length < 2) {
      setSearchResults([]);
      setSearchLoading(false);
      setSearchError("");
      return;
    }

    let cancelled = false;

    const timer = setTimeout(async () => {
      setSearchLoading(true);
      setSearchError("");

      try {
        const responses = await Promise.allSettled(
          searchResources.map((resource) =>
            api.get(resource.endpoint, {
              params: {
                search: query,
              },
            })
          )
        );

        if (cancelled) return;

        const combinedResults = [];

        responses.forEach((response, index) => {
          if (response.status !== "fulfilled") return;

          const resource = searchResources[index];
          const items = getSearchItems(response.value.data);

          items.forEach((item) => {
            const searchableText = getSearchableText(item);

            // Local matching also protects against endpoints
            // that do not implement the DRF search filter.
            if (searchableText.includes(query.toLowerCase())) {
              combinedResults.push({
                id: `${resource.page}-${item.id}`,
                page: resource.page,
                icon: resource.icon,
                title: getResultTitle(resource.page, item),
                subtitle: getResultSubtitle(resource.page, item),
                record: item,
              });
            }
          });
        });

        setSearchResults(combinedResults.slice(0, 20));

        if (
          responses.every(
            (response) => response.status === "rejected"
          )
        ) {
          setSearchError(
            "Unable to search CRM records. Please try again."
          );
        }
      } catch (error) {
        if (!cancelled) {
          console.error("Global search failed:", error);
          setSearchError(
            "Something went wrong while searching."
          );
        }
      } finally {
        if (!cancelled) {
          setSearchLoading(false);
        }
      }
    }, 350);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [search]);

  // ------------------------------------------------
  // SELECT SEARCH RESULT
  // ------------------------------------------------

  const handleSearchResultClick = (result) => {
    setActivePage(result.page);
    setSearch("");
    setSearchResults([]);
    setSearchOpen(false);
    setSidebarOpen(false);
  };

  // ------------------------------------------------
  // OUTSIDE CLICK + KEYBOARD SHORTCUTS
  // ------------------------------------------------

  useEffect(() => {
    const handleOutsideClick = (event) => {
      if (
        searchRef.current &&
        !searchRef.current.contains(event.target)
      ) {
        setSearchOpen(false);
      }

      if (
        profileRef.current &&
        !profileRef.current.contains(event.target)
      ) {
        setProfileOpen(false);
      }
    };

    const handleKeyDown = (event) => {
      const target = event.target;

      const isTyping =
        target instanceof HTMLElement &&
        (
          target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.isContentEditable
        );

      if (
        event.key === "/" &&
        !isTyping &&
        !event.ctrlKey &&
        !event.metaKey &&
        !event.altKey
      ) {
        event.preventDefault();
        searchInputRef.current?.focus();
        setSearchOpen(true);
      }

      if (event.key === "Escape") {
        setSearchOpen(false);
        setProfileOpen(false);
      }
    };

    document.addEventListener("mousedown", handleOutsideClick);
    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  // ------------------------------------------------
  // RENDER
  // ------------------------------------------------

  return (
    <div className="min-h-screen bg-[#f6f8fc]">
      <Sidebar
        activePage={activePage}
        setActivePage={setActivePage}
        open={sidebarOpen}
        setOpen={setSidebarOpen}
        user={user}
        onLogout={handleLogout}
        onOpenSettings={openSettings}
      />

      <main className="min-h-screen lg:pl-[260px]">
        <header className="sticky top-0 z-30 flex h-[78px] items-center justify-between border-b border-slate-200/80 bg-white/95 px-4 backdrop-blur-md sm:px-7">

          {/* LEFT HEADER */}
          <div className="flex items-center gap-3">
            <button
              onClick={() => setSidebarOpen(true)}
              className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 lg:hidden"
              aria-label="Open menu"
            >
              <Menu size={22} />
            </button>

            <div>
              <h2 className="text-lg font-bold text-slate-900">
                {activePage}
              </h2>

              <p className="hidden text-xs text-slate-400 sm:block">
                Workspace / {activePage}
              </p>
            </div>
          </div>

          {/* RIGHT HEADER */}
          <div className="flex items-center gap-2 sm:gap-4">

            {/* GLOBAL SEARCH */}
            <div
              ref={searchRef}
              className="relative hidden md:block"
            >
              <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 transition focus-within:border-blue-400 focus-within:bg-white focus-within:ring-4 focus-within:ring-blue-50">
                <Search
                  size={17}
                  className="shrink-0 text-slate-400"
                />

                <input
                  ref={searchInputRef}
                  value={search}
                  onChange={(event) => {
                    setSearch(event.target.value);
                    setSearchOpen(true);
                  }}
                  onFocus={() => setSearchOpen(true)}
                  placeholder="Search anything..."
                  className="w-36 bg-transparent text-xs outline-none placeholder:text-slate-400 lg:w-48"
                  aria-label="Search CRM records"
                  aria-expanded={searchOpen}
                  aria-controls="global-search-results"
                />

                {searchLoading ? (
                  <LoaderCircle
                    size={15}
                    className="animate-spin text-blue-500"
                  />
                ) : search ? (
                  <button
                    type="button"
                    onClick={() => {
                      setSearch("");
                      setSearchResults([]);
                      searchInputRef.current?.focus();
                    }}
                    aria-label="Clear search"
                    className="rounded p-0.5 text-slate-400 hover:bg-slate-200"
                  >
                    <X size={14} />
                  </button>
                ) : (
                  <kbd className="rounded border border-slate-200 bg-white px-1.5 py-0.5 text-[10px] text-slate-400">
                    /
                  </kbd>
                )}
              </div>

              {/* SEARCH RESULTS */}
              {searchOpen && search.trim().length >= 2 && (
                <div
                  id="global-search-results"
                  className="absolute right-0 top-full z-[70] mt-3 w-[340px] overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl shadow-slate-900/10 lg:w-[420px]"
                >
                  <div className="border-b border-slate-100 px-4 py-3">
                    <p className="text-xs font-semibold text-slate-500">
                      SEARCH RESULTS
                    </p>

                    <p className="mt-1 truncate text-sm font-medium text-slate-800">
                      Results for "{search.trim()}"
                    </p>
                  </div>

                  <div className="max-h-[380px] overflow-y-auto">
                    {searchLoading && searchResults.length === 0 ? (
                      <div className="flex items-center justify-center gap-2 p-8 text-sm text-slate-500">
                        <LoaderCircle
                          size={17}
                          className="animate-spin text-blue-600"
                        />
                        Searching CRM records...
                      </div>
                    ) : searchError ? (
                      <div className="p-6 text-center text-sm text-rose-500">
                        {searchError}
                      </div>
                    ) : searchResults.length === 0 ? (
                      <div className="p-8 text-center">
                        <Search
                          size={25}
                          className="mx-auto text-slate-300"
                        />

                        <p className="mt-3 text-sm font-semibold text-slate-700">
                          No matching records found
                        </p>

                        <p className="mt-1 text-xs text-slate-400">
                          Try another name, email or keyword.
                        </p>
                      </div>
                    ) : (
                      <div className="p-2">
                        {searchResults.map((result) => {
                          const Icon = result.icon;

                          return (
                            <button
                              key={result.id}
                              type="button"
                              onClick={() =>
                                handleSearchResultClick(result)
                              }
                              className="flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left transition hover:bg-blue-50"
                            >
                              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                                <Icon size={18} />
                              </div>

                              <div className="min-w-0 flex-1">
                                <p className="truncate text-sm font-semibold text-slate-800">
                                  {result.title}
                                </p>

                                <p className="mt-0.5 truncate text-xs text-slate-400">
                                  {result.subtitle}
                                </p>
                              </div>

                              <div className="flex items-center gap-1">
                                <span className="rounded-md bg-slate-100 px-2 py-1 text-[10px] font-medium text-slate-500">
                                  {result.page}
                                </span>

                                <ArrowUpRight
                                  size={14}
                                  className="text-slate-400"
                                />
                              </div>
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </div>

                  <div className="border-t border-slate-100 bg-slate-50 px-4 py-2">
                    <p className="text-[10px] text-slate-400">
                      Search across your CRM workspace
                    </p>
                  </div>
                </div>
              )}
            </div>

            {/* NOTIFICATIONS */}
            <button
              type="button"
              aria-label="Notifications"
              title="Notifications"
              className="relative rounded-xl p-2.5 text-slate-500 hover:bg-slate-100"
            >
              <Bell size={19} />

              <span className="absolute right-2 top-2 h-2 w-2 rounded-full border-2 border-white bg-rose-500" />
            </button>

            <div className="hidden h-8 w-px bg-slate-200 sm:block" />

            {/* PROFILE DROPDOWN */}
            <div
              ref={profileRef}
              className="relative"
            >
              <button
                type="button"
                onClick={() => {
                  setProfileOpen((previous) => !previous);
                  setSearchOpen(false);
                }}
                aria-label="Open profile menu"
                aria-expanded={profileOpen}
                className="flex items-center gap-2 rounded-xl p-1.5 transition hover:bg-slate-100"
              >
                <div className="flex h-9 w-9 items-center justify-center rounded-full bg-blue-100 text-xs font-bold text-blue-700">
                  {getInitials(user)}
                </div>

                <div className="hidden text-left sm:block">
                  <p className="text-xs font-semibold text-slate-800">
                    {getDisplayName(user)}
                  </p>

                  <p className="text-[10px] capitalize text-slate-400">
                    {formatRole(user?.role)}
                  </p>
                </div>

                <ChevronDown
                  size={15}
                  className={`hidden text-slate-400 transition-transform sm:block ${
                    profileOpen ? "rotate-180" : ""
                  }`}
                />
              </button>

              {/* DROPDOWN MENU */}
              {profileOpen && (
                <div className="absolute right-0 top-full z-[70] mt-3 w-[270px] overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl shadow-slate-900/10">

                  {/* USER INFORMATION */}
                  <div className="border-b border-slate-100 bg-slate-50 p-4">
                    <div className="flex items-center gap-3">
                      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-blue-100 text-sm font-bold text-blue-700">
                        {getInitials(user)}
                      </div>

                      <div className="min-w-0">
                        <p className="truncate text-sm font-bold text-slate-800">
                          {getDisplayName(user)}
                        </p>

                        <p className="truncate text-xs text-slate-500">
                          {user?.email || user?.username}
                        </p>

                        <span className="mt-1 inline-flex rounded-md bg-blue-100 px-2 py-0.5 text-[10px] font-semibold capitalize text-blue-700">
                          {formatRole(user?.role)}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* MENU ITEMS */}
                  <div className="p-2">
                    <button
                      type="button"
                      onClick={() => openSettings("profile")}
                      className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm text-slate-700 transition hover:bg-blue-50 hover:text-blue-700"
                    >
                      <UserRound
                        size={17}
                        className="text-slate-400"
                      />

                      <span className="flex-1">
                        My Profile
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={() => openSettings("preferences")}
                      className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm text-slate-700 transition hover:bg-blue-50 hover:text-blue-700"
                    >
                      <Settings
                        size={17}
                        className="text-slate-400"
                      />

                      <span className="flex-1">
                        Account Settings
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={() => openSettings("security")}
                      className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm text-slate-700 transition hover:bg-blue-50 hover:text-blue-700"
                    >
                      <ShieldCheck
                        size={17}
                        className="text-slate-400"
                      />

                      <span className="flex-1">
                        Security Settings
                      </span>
                    </button>
                  </div>

                  {/* LOGOUT */}
                  <div className="border-t border-slate-100 p-2">
                    <button
                      type="button"
                      onClick={handleLogout}
                      className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm font-semibold text-rose-600 transition hover:bg-rose-50"
                    >
                      <LogOut size={17} />
                      Sign out
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* PAGE CONTENT */}
        <div className="mx-auto max-w-[1600px] p-4 sm:p-7">
          {activePage === "Dashboard" ? (
            <Dashboard user={user} />
          ) : activePage === "Customers" ? (
            <Customers />
          ) : activePage === "Leads" ? (
            <Leads />
          ) : activePage === "Deals" ? (
            <Deals />
          ) : activePage === "Tickets" ? (
            <Tickets />
          ) : activePage === "Employees" ? (
            <Employees />
          ) : activePage === "Settings" ? (
            <SettingsPage initialSection={settingsSection} />
          ) : (
            <div className="rounded-2xl border border-slate-100 bg-white p-8 text-center shadow-sm">
              <h2 className="text-xl font-bold text-slate-900">
                Page not found
              </h2>

              <button
                onClick={() => setActivePage("Dashboard")}
                className="mt-5 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700"
              >
                Back to dashboard
              </button>
            </div>
          )}

          <footer className="mt-8 flex flex-col justify-between gap-2 border-t border-slate-200 pt-5 text-xs text-slate-400 sm:flex-row">
            <p>
              © {new Date().getFullYear()} NexusCRM. All rights reserved.
            </p>

            <p>
              Enterprise CRM & Customer Support Platform
            </p>
          </footer>
        </div>
      </main>
    </div>
  );
}

// --------------------------------------------------
// APP ROUTES
// --------------------------------------------------

function App() {
  const { isAuthenticated } = useAuth();

  return (
    <Routes>
      <Route
        path="/login"
        element={
          isAuthenticated ? (
            <Navigate to="/" replace />
          ) : (
            <Login />
          )
        }
      />

      <Route element={<ProtectedRoute />}>
        <Route path="/*" element={<DashboardLayout />} />
      </Route>
    </Routes>
  );
}

export default App;