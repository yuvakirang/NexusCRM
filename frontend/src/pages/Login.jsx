
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  ArrowRight,
  Eye,
  EyeOff,
  LockKeyhole,
  Mail,
  ShieldCheck,
  Sparkles,
} from "lucide-react";

import { useAuth } from "../context/AuthContext";

export default function Login() {
  const navigate = useNavigate();
  const { login } = useAuth();

  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();

    setError("");
    setSubmitting(true);

    try {
      await login(username.trim(), password);
      navigate("/", { replace: true });
    } catch (err) {
      const data = err.response?.data;

      if (data?.detail) {
        setError(data.detail);
      } else if (data?.non_field_errors) {
        setError(data.non_field_errors[0]);
      } else {
        setError(
          "Unable to sign in. Please check your credentials and try again."
        );
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="min-h-screen bg-[#f4f6fb] flex items-center justify-center p-4 sm:p-8">
      <div className="w-full max-w-6xl min-h-[650px] bg-white rounded-3xl shadow-xl shadow-slate-200/70 overflow-hidden grid lg:grid-cols-2">

        {/* Left branding panel */}
        <section className="hidden lg:flex flex-col justify-between bg-[#111c35] text-white p-12 relative overflow-hidden">
          <div className="absolute -top-32 -right-32 w-96 h-96 rounded-full border border-white/10" />
          <div className="absolute -bottom-40 -left-32 w-[450px] h-[450px] rounded-full border border-white/10" />

          <div className="relative z-10 flex items-center gap-3">
            <div className="w-11 h-11 rounded-xl bg-blue-500 flex items-center justify-center">
              <Sparkles size={23} />
            </div>

            <div>
              <h1 className="text-2xl font-bold tracking-tight">
                NexusCRM
              </h1>
              <p className="text-xs text-slate-400">
                BUSINESS MANAGEMENT PLATFORM
              </p>
            </div>
          </div>

          <div className="relative z-10 max-w-md">
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-blue-500/15 border border-blue-400/20 text-blue-300 text-xs font-medium mb-7">
              <span className="w-2 h-2 rounded-full bg-blue-400" />
              Your business, connected
            </div>

            <h2 className="text-5xl font-bold leading-tight tracking-tight">
              Manage relationships.
              <span className="text-blue-400"> Grow smarter.</span>
            </h2>

            <p className="text-slate-400 leading-7 mt-6">
              Bring customers, sales opportunities, deals, and
              customer support together in one organized workspace.
            </p>

            <div className="mt-10 space-y-5">
              {[
                "Centralized customer management",
                "Track your sales pipeline",
                "Organize support and team activity",
              ].map((item) => (
                <div key={item} className="flex items-center gap-3">
                  <div className="w-6 h-6 rounded-full bg-blue-500/20 text-blue-300 flex items-center justify-center">
                    <ShieldCheck size={15} />
                  </div>
                  <span className="text-sm text-slate-300">{item}</span>
                </div>
              ))}
            </div>
          </div>

          <p className="relative z-10 text-xs text-slate-500">
            © {new Date().getFullYear()} NexusCRM. All rights reserved.
          </p>
        </section>

        {/* Login form */}
        <section className="flex items-center justify-center p-6 sm:p-12 lg:p-14">
          <div className="w-full max-w-md">

            <div className="lg:hidden flex items-center gap-3 mb-12">
              <div className="w-10 h-10 rounded-xl bg-[#111c35] text-white flex items-center justify-center">
                <Sparkles size={21} />
              </div>
              <span className="text-xl font-bold text-[#111c35]">
                NexusCRM
              </span>
            </div>

            <div className="mb-9">
              <p className="text-sm font-semibold text-blue-600 mb-3">
                WELCOME BACK
              </p>

              <h2 className="text-3xl font-bold text-slate-900 tracking-tight">
                Sign in to your account
              </h2>

              <p className="text-slate-500 text-sm mt-3 leading-6">
                Enter your credentials to access your NexusCRM workspace.
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5">

              <div>
                <label
                  htmlFor="username"
                  className="block text-sm font-semibold text-slate-700 mb-2"
                >
                  Username
                </label>

                <div className="relative">
                  <Mail
                    size={18}
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                  />

                  <input
                    id="username"
                    type="text"
                    value={username}
                    onChange={(event) => setUsername(event.target.value)}
                    placeholder="Enter your username"
                    autoComplete="username"
                    required
                    className="w-full h-12 pl-11 pr-4 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 outline-none text-sm transition"
                  />
                </div>
              </div>

              <div>
                <div className="flex justify-between items-center mb-2">
                  <label
                    htmlFor="password"
                    className="text-sm font-semibold text-slate-700"
                  >
                    Password
                  </label>
                </div>

                <div className="relative">
                  <LockKeyhole
                    size={18}
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                  />

                  <input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    value={password}
                    onChange={(event) => setPassword(event.target.value)}
                    placeholder="Enter your password"
                    autoComplete="current-password"
                    required
                    className="w-full h-12 pl-11 pr-12 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 outline-none text-sm transition"
                  />

                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700"
                    aria-label={showPassword ? "Hide password" : "Show password"}
                  >
                    {showPassword ? (
                      <EyeOff size={18} />
                    ) : (
                      <Eye size={18} />
                    )}
                  </button>
                </div>
              </div>

              {error && (
                <div
                  role="alert"
                  className="rounded-xl bg-red-50 border border-red-100 px-4 py-3 text-sm text-red-600"
                >
                  {error}
                </div>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="w-full h-12 rounded-xl bg-[#1d4ed8] hover:bg-blue-700 disabled:opacity-60 disabled:cursor-not-allowed text-white font-semibold text-sm flex items-center justify-center gap-2 shadow-lg shadow-blue-600/20 transition"
              >
                {submitting ? "Signing in..." : "Sign in"}
                {!submitting && <ArrowRight size={18} />}
              </button>
            </form>

            <div className="mt-8 pt-6 border-t border-slate-100 text-center">
              <p className="text-xs text-slate-400">
                Secure access · Role-based permissions · JWT authentication
              </p>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}