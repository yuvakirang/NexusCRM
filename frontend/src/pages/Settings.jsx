
import { useEffect, useState } from "react";

import {
  Activity,
  AlertCircle,
  Building2,
  CheckCircle2,
  Eye,
  EyeOff,
  LockKeyhole,
  Monitor,
  RefreshCw,
  Save,
  ShieldCheck,
  SlidersHorizontal,
  UserRound,
} from "lucide-react";

import api from "../services/api";
import { useAuth } from "../context/AuthContext";

const sections = [
  { id: "profile", label: "Profile", icon: UserRound },
  { id: "security", label: "Security", icon: ShieldCheck },
  { id: "preferences", label: "Preferences", icon: SlidersHorizontal },
  { id: "workspace", label: "Workspace", icon: Building2 },
  { id: "system", label: "System Status", icon: Activity },
];

const inputClass =
  "w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 disabled:bg-slate-50";

const labelClass =
  "mb-1.5 block text-sm font-medium text-slate-700";

const emptyProfile = {
  first_name: "",
  last_name: "",
  email: "",
  phone: "",
  department: "",
  job_title: "",
};

const emptyPassword = {
  current_password: "",
  new_password: "",
  confirm_password: "",
};

function isValidSection(section) {
  return sections.some((item) => item.id === section);
}

function getErrorMessage(error) {
  const data = error.response?.data;

  if (!data) {
    return "Unable to connect to the server. Please try again.";
  }

  if (typeof data === "string") {
    return data;
  }

  if (data.detail) {
    return data.detail;
  }

  if (data.error) {
    return data.error;
  }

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
  if (!role) return "Team member";

  return role
    .replaceAll("_", " ")
    .replace(/\b\w/g, (letter) => letter.toUpperCase());
}

function getHealthValue(value) {
  if (value === null || value === undefined) {
    return "Not available";
  }

  if (typeof value === "object") {
    return JSON.stringify(value);
  }

  return String(value);
}

function StatusMessage({ type = "success", children }) {
  const success = type === "success";

  return (
    <div
      role="status"
      className={`flex items-start gap-2 rounded-xl border px-4 py-3 text-sm ${
        success
          ? "border-emerald-200 bg-emerald-50 text-emerald-700"
          : "border-red-200 bg-red-50 text-red-700"
      }`}
    >
      {success ? (
        <CheckCircle2 size={18} className="mt-0.5 shrink-0" />
      ) : (
        <AlertCircle size={18} className="mt-0.5 shrink-0" />
      )}

      <span className="whitespace-pre-line">{children}</span>
    </div>
  );
}

function SectionHeading({ title, description }) {
  return (
    <div className="mb-6">
      <h2 className="text-lg font-bold text-slate-900">{title}</h2>
      <p className="mt-1 text-sm text-slate-500">{description}</p>
    </div>
  );
}

function SettingsCard({ children, className = "" }) {
  return (
    <section
      className={`rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6 ${className}`}
    >
      {children}
    </section>
  );
}

export default function Settings({ initialSection = "profile" }) {
  const { user, fetchCurrentUser } = useAuth();

  const [activeSection, setActiveSection] = useState(
    isValidSection(initialSection) ? initialSection : "profile"
  );

  const [profile, setProfile] = useState(emptyProfile);
  const [profileLoading, setProfileLoading] = useState(true);
  const [profileSaving, setProfileSaving] = useState(false);
  const [profileError, setProfileError] = useState("");
  const [profileSuccess, setProfileSuccess] = useState("");

  const [password, setPassword] = useState(emptyPassword);
  const [passwordSaving, setPasswordSaving] = useState(false);
  const [passwordError, setPasswordError] = useState("");
  const [passwordSuccess, setPasswordSuccess] = useState("");

  const [showPasswords, setShowPasswords] = useState({
    current: false,
    next: false,
    confirm: false,
  });

  const [preferences, setPreferences] = useState({
    density: "comfortable",
    notifications: true,
  });

  const [preferencesSaved, setPreferencesSaved] = useState(false);

  const [health, setHealth] = useState(null);
  const [healthLoading, setHealthLoading] = useState(false);
  const [healthError, setHealthError] = useState("");

  // Update the section when a different dropdown option is selected.
  useEffect(() => {
    setActiveSection(
      isValidSection(initialSection) ? initialSection : "profile"
    );

    setProfileSuccess("");
    setPasswordSuccess("");
    setPreferencesSaved(false);
  }, [initialSection]);

  // Load profile information from the backend.
  useEffect(() => {
    let active = true;

    const loadProfile = async () => {
      setProfileLoading(true);
      setProfileError("");

      try {
        const response = await api.get("/auth/profile/");
        const data = response.data?.user || response.data;

        if (active) {
          setProfile({
            first_name: data.first_name || "",
            last_name: data.last_name || "",
            email: data.email || "",
            phone: data.phone || "",
            department: data.department || "",
            job_title: data.job_title || "",
          });
        }
      } catch (error) {
        if (active) {
          setProfileError(getErrorMessage(error));

          setProfile({
            first_name: user?.first_name || "",
            last_name: user?.last_name || "",
            email: user?.email || "",
            phone: user?.phone || "",
            department: user?.department || "",
            job_title: user?.job_title || "",
          });
        }
      } finally {
        if (active) {
          setProfileLoading(false);
        }
      }
    };

    loadProfile();

    return () => {
      active = false;
    };
  }, [user]);

  // Load locally saved preferences.
  useEffect(() => {
    try {
      const saved = localStorage.getItem("nexus_settings_preferences");

      if (saved) {
        setPreferences((previous) => ({
          ...previous,
          ...JSON.parse(saved),
        }));
      }
    } catch (error) {
      console.error("Unable to load preferences:", error);
    }
  }, []);

  // Update profile fields.
  const updateProfileField = (name, value) => {
    setProfile((previous) => ({
      ...previous,
      [name]: value,
    }));

    setProfileError("");
    setProfileSuccess("");
  };

  // Save profile changes.
  const handleProfileSave = async (event) => {
    event.preventDefault();

    setProfileError("");
    setProfileSuccess("");

    if (!profile.first_name.trim() || !profile.last_name.trim()) {
      setProfileError("First name and last name are required.");
      return;
    }

    if (!profile.email.trim()) {
      setProfileError("Email address is required.");
      return;
    }

    setProfileSaving(true);

    try {
      const payload = {
        first_name: profile.first_name.trim(),
        last_name: profile.last_name.trim(),
        email: profile.email.trim().toLowerCase(),
        phone: profile.phone.trim(),
        department: profile.department.trim(),
        job_title: profile.job_title.trim(),
      };

      const response = await api.patch("/auth/profile/", payload);
      const updatedUser = response.data?.user || response.data;

      setProfile({
        first_name: updatedUser.first_name ?? payload.first_name,
        last_name: updatedUser.last_name ?? payload.last_name,
        email: updatedUser.email ?? payload.email,
        phone: updatedUser.phone ?? payload.phone,
        department: updatedUser.department ?? payload.department,
        job_title: updatedUser.job_title ?? payload.job_title,
      });

      await fetchCurrentUser();

      setProfileSuccess(
        response.data?.message || "Profile updated successfully."
      );
    } catch (error) {
      setProfileError(getErrorMessage(error));
    } finally {
      setProfileSaving(false);
    }
  };

  // Update password fields.
  const updatePasswordField = (name, value) => {
    setPassword((previous) => ({
      ...previous,
      [name]: value,
    }));

    setPasswordError("");
    setPasswordSuccess("");
  };

  // Change password.
  const handlePasswordChange = async (event) => {
    event.preventDefault();

    setPasswordError("");
    setPasswordSuccess("");

    if (password.new_password.length < 8) {
      setPasswordError(
        "Your new password must contain at least 8 characters."
      );
      return;
    }

    if (password.new_password !== password.confirm_password) {
      setPasswordError("The new passwords do not match.");
      return;
    }

    if (password.current_password === password.new_password) {
      setPasswordError(
        "Your new password must be different from your current password."
      );
      return;
    }

    setPasswordSaving(true);

    try {
      const response = await api.post("/auth/change-password/", {
        current_password: password.current_password,
        new_password: password.new_password,
        confirm_password: password.confirm_password,
      });

      setPassword(emptyPassword);

      setPasswordSuccess(
        response.data?.message || "Password changed successfully."
      );
    } catch (error) {
      setPasswordError(getErrorMessage(error));
    } finally {
      setPasswordSaving(false);
    }
  };

  // Fetch live backend and database status.
  const fetchHealth = async () => {
    setHealthLoading(true);
    setHealthError("");

    try {
      const response = await api.get("/health/");
      setHealth(response.data);
    } catch (error) {
      setHealth(null);
      setHealthError(getErrorMessage(error));
    } finally {
      setHealthLoading(false);
    }
  };

  // Automatically fetch health when System Status is opened.
  useEffect(() => {
    if (activeSection === "system") {
      fetchHealth();
    }
  }, [activeSection]);

  // Save browser preferences.
  const handlePreferencesSave = () => {
    try {
      localStorage.setItem(
        "nexus_settings_preferences",
        JSON.stringify(preferences)
      );

      setPreferencesSaved(true);
    } catch (error) {
      console.error("Unable to save preferences:", error);
      setPreferencesSaved(false);
    }
  };

  const activeSectionData = sections.find(
    (section) => section.id === activeSection
  );

  const ActiveIcon = activeSectionData?.icon || UserRound;

  return (
    <div className="space-y-6">
      {/* Page heading */}
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">
          Settings
        </h1>

        <p className="mt-1 text-sm text-slate-500">
          Manage your account, security, workspace and application preferences.
        </p>
      </div>

      {/* Account overview */}
      <div className="flex flex-col gap-4 rounded-2xl border border-slate-200 bg-gradient-to-r from-[#111c35] to-[#243b68] p-5 text-white shadow-sm sm:flex-row sm:items-center sm:justify-between sm:p-6">
        <div className="flex items-center gap-4">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white/15 text-xl font-bold">
            {`${user?.first_name?.[0] || user?.username?.[0] || "U"}${user?.last_name?.[0] || ""}`.toUpperCase()}
          </div>

          <div>
            <h2 className="text-lg font-bold">
              {[user?.first_name, user?.last_name]
                .filter(Boolean)
                .join(" ") || user?.username || "User"}
            </h2>

            <p className="mt-0.5 text-sm text-blue-100">
              {user?.email || "No email address"}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 self-start rounded-full border border-white/15 bg-white/10 px-3 py-1.5 text-xs font-semibold text-blue-50 sm:self-center">
          <ShieldCheck size={15} />
          {getRoleLabel(user?.role)}
        </div>
      </div>

      {/* Settings workspace */}
      <div className="grid gap-6 lg:grid-cols-[235px_minmax(0,1fr)]">
        {/* Navigation */}
        <SettingsCard className="h-fit p-3">
          <p className="px-3 pb-3 pt-2 text-[10px] font-bold uppercase tracking-[1.8px] text-slate-400">
            Account settings
          </p>

          <nav className="space-y-1">
            {sections.map((section) => {
              const Icon = section.icon;
              const active = activeSection === section.id;

              return (
                <button
                  key={section.id}
                  type="button"
                  onClick={() => {
                    setActiveSection(section.id);
                    setProfileSuccess("");
                    setPasswordSuccess("");
                    setPreferencesSaved(false);
                  }}
                  className={`flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left text-sm font-medium transition ${
                    active
                      ? "bg-indigo-50 text-indigo-700"
                      : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                  }`}
                >
                  <Icon size={18} />
                  {section.label}
                </button>
              );
            })}
          </nav>
        </SettingsCard>

        {/* Active section */}
        <div className="min-w-0 space-y-5">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-indigo-50 p-2.5 text-indigo-600">
              <ActiveIcon size={21} />
            </div>

            <div>
              <h2 className="font-bold text-slate-900">
                {activeSectionData?.label}
              </h2>

              <p className="text-xs text-slate-500">
                NexusCRM account and workspace configuration
              </p>
            </div>
          </div>

          {/* PROFILE */}
          {activeSection === "profile" && (
            <SettingsCard>
              <SectionHeading
                title="Personal information"
                description="Update your personal and professional information."
              />

              {profileError && (
                <div className="mb-5">
                  <StatusMessage type="error">
                    {profileError}
                  </StatusMessage>
                </div>
              )}

              {profileSuccess && (
                <div className="mb-5">
                  <StatusMessage>{profileSuccess}</StatusMessage>
                </div>
              )}

              {profileLoading ? (
                <div className="flex items-center gap-2 py-8 text-sm text-slate-500">
                  <RefreshCw size={17} className="animate-spin" />
                  Loading profile...
                </div>
              ) : (
                <form onSubmit={handleProfileSave} className="space-y-5">
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label className={labelClass}>First name *</label>
                      <input
                        className={inputClass}
                        value={profile.first_name}
                        onChange={(event) =>
                          updateProfileField("first_name", event.target.value)
                        }
                        placeholder="First name"
                        required
                      />
                    </div>

                    <div>
                      <label className={labelClass}>Last name *</label>
                      <input
                        className={inputClass}
                        value={profile.last_name}
                        onChange={(event) =>
                          updateProfileField("last_name", event.target.value)
                        }
                        placeholder="Last name"
                        required
                      />
                    </div>

                    <div className="sm:col-span-2">
                      <label className={labelClass}>Username</label>
                      <input
                        className={inputClass}
                        value={user?.username || ""}
                        disabled
                      />
                      <p className="mt-1 text-xs text-slate-400">
                        Username cannot be changed here.
                      </p>
                    </div>

                    <div className="sm:col-span-2">
                      <label className={labelClass}>Email address *</label>
                      <input
                        type="email"
                        className={inputClass}
                        value={profile.email}
                        onChange={(event) =>
                          updateProfileField("email", event.target.value)
                        }
                        placeholder="you@example.com"
                        required
                      />
                    </div>

                    <div>
                      <label className={labelClass}>Phone number</label>
                      <input
                        type="tel"
                        className={inputClass}
                        value={profile.phone}
                        onChange={(event) =>
                          updateProfileField("phone", event.target.value)
                        }
                        placeholder="Phone number"
                      />
                    </div>

                    <div>
                      <label className={labelClass}>Department</label>
                      <input
                        className={inputClass}
                        value={profile.department}
                        onChange={(event) =>
                          updateProfileField("department", event.target.value)
                        }
                        placeholder="e.g. Engineering"
                      />
                    </div>

                    <div className="sm:col-span-2">
                      <label className={labelClass}>Job title</label>
                      <input
                        className={inputClass}
                        value={profile.job_title}
                        onChange={(event) =>
                          updateProfileField("job_title", event.target.value)
                        }
                        placeholder="e.g. Python Developer"
                      />
                    </div>
                  </div>

                  <div className="flex justify-end border-t border-slate-100 pt-5">
                    <button
                      type="submit"
                      disabled={profileSaving || profileLoading}
                      className="flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      {profileSaving ? (
                        <RefreshCw size={16} className="animate-spin" />
                      ) : (
                        <Save size={16} />
                      )}
                      {profileSaving ? "Saving..." : "Save Changes"}
                    </button>
                  </div>
                </form>
              )}
            </SettingsCard>
          )}

          {/* SECURITY */}
          {activeSection === "security" && (
            <SettingsCard>
              <SectionHeading
                title="Password and security"
                description="Change your password to keep your NexusCRM account secure."
              />

              {passwordError && (
                <div className="mb-5">
                  <StatusMessage type="error">
                    {passwordError}
                  </StatusMessage>
                </div>
              )}

              {passwordSuccess && (
                <div className="mb-5">
                  <StatusMessage>{passwordSuccess}</StatusMessage>
                </div>
              )}

              <form onSubmit={handlePasswordChange} className="space-y-5">
                {[
                  {
                    name: "current_password",
                    label: "Current password",
                    key: "current",
                    placeholder: "Enter your current password",
                  },
                  {
                    name: "new_password",
                    label: "New password",
                    key: "next",
                    placeholder: "Enter your new password",
                  },
                  {
                    name: "confirm_password",
                    label: "Confirm new password",
                    key: "confirm",
                    placeholder: "Re-enter your new password",
                  },
                ].map((field) => (
                  <div key={field.name}>
                    <label className={labelClass}>{field.label} *</label>

                    <div className="relative">
                      <LockKeyhole
                        size={16}
                        className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                      />

                      <input
                        type={showPasswords[field.key] ? "text" : "password"}
                        className={`${inputClass} pl-9 pr-11`}
                        value={password[field.name]}
                        onChange={(event) =>
                          updatePasswordField(field.name, event.target.value)
                        }
                        placeholder={field.placeholder}
                        autoComplete="new-password"
                        required
                      />

                      <button
                        type="button"
                        onClick={() =>
                          setShowPasswords((previous) => ({
                            ...previous,
                            [field.key]: !previous[field.key],
                          }))
                        }
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700"
                        aria-label={
                          showPasswords[field.key]
                            ? "Hide password"
                            : "Show password"
                        }
                      >
                        {showPasswords[field.key] ? (
                          <EyeOff size={17} />
                        ) : (
                          <Eye size={17} />
                        )}
                      </button>
                    </div>
                  </div>
                ))}

                <div className="rounded-xl border border-blue-100 bg-blue-50 p-4">
                  <p className="text-sm font-semibold text-blue-900">
                    Password requirements
                  </p>
                  <p className="mt-1 text-xs leading-5 text-blue-700">
                    Use at least 8 characters. Make sure your new password
                    matches the confirmation field and differs from your
                    current password.
                  </p>
                </div>

                <div className="flex justify-end border-t border-slate-100 pt-5">
                  <button
                    type="submit"
                    disabled={passwordSaving}
                    className="flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {passwordSaving ? (
                      <RefreshCw size={16} className="animate-spin" />
                    ) : (
                      <ShieldCheck size={16} />
                    )}
                    {passwordSaving ? "Updating..." : "Change Password"}
                  </button>
                </div>
              </form>
            </SettingsCard>
          )}

          {/* PREFERENCES */}
          {activeSection === "preferences" && (
            <SettingsCard>
              <SectionHeading
                title="Application preferences"
                description="Configure preferences saved for this browser."
              />

              {preferencesSaved && (
                <div className="mb-5">
                  <StatusMessage>
                    Preferences saved successfully on this browser.
                  </StatusMessage>
                </div>
              )}

              <div className="space-y-6">
                <div>
                  <label className={labelClass}>Interface density</label>

                  <select
                    className={inputClass}
                    value={preferences.density}
                    onChange={(event) => {
                      setPreferences((previous) => ({
                        ...previous,
                        density: event.target.value,
                      }));
                      setPreferencesSaved(false);
                    }}
                  >
                    <option value="comfortable">Comfortable</option>
                    <option value="compact">Compact</option>
                  </select>

                  <p className="mt-1 text-xs text-slate-400">
                    Saves your preferred density setting for future interface
                    enhancements.
                  </p>
                </div>

                <div className="flex items-center justify-between gap-4 rounded-xl border border-slate-200 p-4">
                  <div>
                    <p className="text-sm font-semibold text-slate-800">
                      Notifications preference
                    </p>
                    <p className="mt-1 text-xs text-slate-500">
                      Save your preference for receiving application
                      notifications.
                    </p>
                  </div>

                  <button
                    type="button"
                    role="switch"
                    aria-checked={preferences.notifications}
                    onClick={() => {
                      setPreferences((previous) => ({
                        ...previous,
                        notifications: !previous.notifications,
                      }));
                      setPreferencesSaved(false);
                    }}
                    className={`relative h-6 w-11 shrink-0 rounded-full transition ${
                      preferences.notifications
                        ? "bg-indigo-600"
                        : "bg-slate-300"
                    }`}
                  >
                    <span
                      className={`absolute top-1 h-4 w-4 rounded-full bg-white transition ${
                        preferences.notifications ? "left-6" : "left-1"
                      }`}
                    />
                  </button>
                </div>

                <div className="flex justify-end border-t border-slate-100 pt-5">
                  <button
                    type="button"
                    onClick={handlePreferencesSave}
                    className="flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-700"
                  >
                    <Save size={16} />
                    Save Preferences
                  </button>
                </div>
              </div>
            </SettingsCard>
          )}

          {/* WORKSPACE */}
          {activeSection === "workspace" && (
            <SettingsCard>
              <SectionHeading
                title="Workspace information"
                description="Overview of your NexusCRM application environment."
              />

              <div className="grid gap-4 sm:grid-cols-2">
                {[
                  {
                    label: "Application",
                    value: "NexusCRM",
                    icon: Activity,
                  },
                  {
                    label: "Platform",
                    value: "Enterprise CRM",
                    icon: Building2,
                  },
                  {
                    label: "Backend",
                    value: "Python · Django REST Framework",
                    icon: Monitor,
                  },
                  {
                    label: "Frontend",
                    value: "React · Vite · Tailwind CSS",
                    icon: SlidersHorizontal,
                  },
                  {
                    label: "Database",
                    value: "PostgreSQL · Neon",
                    icon: Building2,
                  },
                  {
                    label: "Authentication",
                    value: "JWT Authentication",
                    icon: ShieldCheck,
                  },
                ].map((item) => {
                  const Icon = item.icon;

                  return (
                    <div
                      key={item.label}
                      className="flex items-start gap-3 rounded-xl border border-slate-200 p-4"
                    >
                      <div className="rounded-lg bg-indigo-50 p-2.5 text-indigo-600">
                        <Icon size={19} />
                      </div>

                      <div className="min-w-0">
                        <p className="text-xs font-medium text-slate-400">
                          {item.label}
                        </p>
                        <p className="mt-1 break-words text-sm font-semibold text-slate-800">
                          {item.value}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="mt-5 rounded-xl border border-blue-100 bg-blue-50 p-4">
                <p className="text-sm font-semibold text-blue-900">
                  Workspace access
                </p>
                <p className="mt-1 text-xs text-blue-700">
                  Your current account role is{" "}
                  <strong>{getRoleLabel(user?.role)}</strong>. Available
                  operations depend on your assigned permissions.
                </p>
              </div>
            </SettingsCard>
          )}

          {/* SYSTEM STATUS */}
          {activeSection === "system" && (
            <SettingsCard>
              <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
                <SectionHeading
                  title="System health"
                  description="Live status retrieved from the NexusCRM backend."
                />

                <button
                  type="button"
                  onClick={fetchHealth}
                  disabled={healthLoading}
                  className="flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-50 disabled:opacity-50"
                >
                  <RefreshCw
                    size={16}
                    className={healthLoading ? "animate-spin" : ""}
                  />
                  Refresh
                </button>
              </div>

              {healthError && (
                <div className="mb-5">
                  <StatusMessage type="error">
                    {healthError}
                  </StatusMessage>
                </div>
              )}

              {healthLoading && !health && (
                <div className="flex items-center gap-2 py-8 text-sm text-slate-500">
                  <RefreshCw size={17} className="animate-spin" />
                  Checking system health...
                </div>
              )}

              {health && (
                <div className="space-y-4">
                  <div className="rounded-xl border border-slate-200 p-4">
                    <div className="flex items-center justify-between gap-3">
                      <div>
                        <p className="text-xs font-medium text-slate-400">
                          Application status
                        </p>
                        <p className="mt-1 text-lg font-bold text-slate-900">
                          {getHealthValue(health.status)}
                        </p>
                      </div>

                      <span className="flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-700">
                        <span className="h-2 w-2 rounded-full bg-emerald-500" />
                        Response received
                      </span>
                    </div>
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2">
                    <div className="rounded-xl border border-slate-200 p-4">
                      <p className="text-xs font-medium text-slate-400">
                        Application
                      </p>
                      <p className="mt-2 font-semibold text-slate-800">
                        {getHealthValue(health.application)}
                      </p>
                    </div>

                    <div className="rounded-xl border border-slate-200 p-4">
                      <p className="text-xs font-medium text-slate-400">
                        Database
                      </p>
                      <p className="mt-2 break-words font-semibold text-slate-800">
                        {getHealthValue(health.database)}
                      </p>
                    </div>
                  </div>

                  <div className="rounded-xl border border-slate-200 p-4">
                    <p className="text-xs font-medium text-slate-400">
                      Last health check
                    </p>
                    <p className="mt-2 text-sm font-semibold text-slate-800">
                      {health.timestamp
                        ? new Date(health.timestamp).toLocaleString("en-IN")
                        : "Not provided"}
                    </p>
                  </div>
                </div>
              )}

              {!health && !healthLoading && !healthError && (
                <div className="rounded-xl border border-slate-200 py-10 text-center">
                  <Activity
                    size={30}
                    className="mx-auto mb-3 text-slate-300"
                  />
                  <p className="text-sm font-medium text-slate-700">
                    System status has not been checked.
                  </p>
                  <button
                    type="button"
                    onClick={fetchHealth}
                    className="mt-3 text-sm font-semibold text-indigo-600 hover:text-indigo-700"
                  >
                    Check now
                  </button>
                </div>
              )}

              <p className="mt-5 text-xs text-slate-400">
                Health information is retrieved from the authenticated
                backend health endpoint.
              </p>
            </SettingsCard>
          )}
        </div>
      </div>
    </div>
  );
}