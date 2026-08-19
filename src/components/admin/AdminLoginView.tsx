import React, { useState } from 'react';
import {
  Lock,
  Mail,
  AlertCircle,
  ShieldCheck,
  KeyRound,
  ArrowUpRight,
  CheckCircle2,
  TreePine,
  Sparkles,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { DESIGNATED_ADMIN_ID } from '../../lib/supabase';
import { BrandLogo } from '../common/BrandLogo';

export const AdminLoginView: React.FC = () => {
  const { signInWithPassword } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !password.trim()) {
      setErrorMessage('Please enter both your administrator email and password.');
      return;
    }

    try {
      setIsLoading(true);
      setErrorMessage(null);
      const res = await signInWithPassword(email.trim(), password);
      if (res.error) {
        setErrorMessage(res.error.message || 'Authentication failed. Please verify your administrator credentials.');
      }
    } catch (err: unknown) {
      setErrorMessage(err instanceof Error ? err.message : 'An unexpected login error occurred.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#0a1c18] text-[#f1f5f3] flex flex-col justify-center items-center py-8 px-4 sm:px-6 lg:px-8 relative overflow-hidden font-sans selection:bg-[#52e396] selection:text-[#0a1c18]">
      {/* Background Graphic Rings & Mint Ribbons */}
      <div className="absolute -top-32 -right-32 w-[600px] h-[600px] rounded-full border-[40px] border-[#52e396]/10 pointer-events-none" />
      <div className="absolute -bottom-32 -left-32 w-[600px] h-[600px] rounded-full border-[30px] border-[#52e396]/5 pointer-events-none" />
      <div className="absolute top-1/3 left-1/4 w-96 h-96 bg-[#52e396]/5 rounded-full blur-3xl pointer-events-none" />

      <div className="w-full max-w-5xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8 items-center relative z-10">
        {/* Left Side: Brand & Visual Preview */}
        <div className="lg:col-span-6 space-y-6">
          {/* Official SOLIS EXPEDITIONS Logo */}
          <div className="pb-2">
            <BrandLogo size="lg" showSubtitle={true} badgeText="EXPEDITIONS" />
          </div>

          <div className="space-y-3">
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black text-white tracking-tight leading-tight">
              Roam Free:{' '}
              <span className="text-[#52e396]">Discover the power</span> of unified travel operations
            </h1>
            <p className="text-sm text-[#9ab3aa] leading-relaxed max-w-lg">
              Authorized administrator portal for live reservation pipelines, passenger manifests, luxury itineraries, and real-time Supabase dispatch.
            </p>
          </div>

          {/* Feature Badge Grid */}
          <div className="grid grid-cols-2 gap-3 pt-2">
            <div className="bg-[#0e2620]/90 border border-[#184138] p-3.5 rounded-2xl flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-[#52e396]/15 border border-[#52e396]/30 flex items-center justify-center text-[#52e396] shrink-0">
                <CheckCircle2 className="w-5 h-5" />
              </div>
              <div>
                <div className="text-xs font-bold text-white">Direct Supabase</div>
                <div className="text-[11px] text-[#86a399]">Row Level Security</div>
              </div>
            </div>

            <div className="bg-[#0e2620]/90 border border-[#184138] p-3.5 rounded-2xl flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-[#52e396]/15 border border-[#52e396]/30 flex items-center justify-center text-[#52e396] shrink-0">
                <Sparkles className="w-5 h-5" />
              </div>
              <div>
                <div className="text-xs font-bold text-white">Live Realtime</div>
                <div className="text-[11px] text-[#86a399]">Instant Notification</div>
              </div>
            </div>
          </div>

          {/* Visual card snippet */}
          <div className="hidden sm:flex items-center justify-between p-4 rounded-2xl bg-[#0e2620]/70 border border-[#1d4a40] text-xs text-[#9ab3aa]">
            <div className="flex items-center gap-2.5">
              <TreePine className="w-4 h-4 text-[#52e396]" />
              <span className="text-white font-medium">Curated Expeditions & RV Stays</span>
            </div>
            <span className="px-2.5 py-1 rounded-full bg-[#12322b] text-[#52e396] font-mono text-[11px] border border-[#1d4a40] font-bold">
              Console Active
            </span>
          </div>
        </div>

        {/* Right Side: Admin Login Card */}
        <div className="lg:col-span-6 w-full">
          <div className="bg-[#0d241f] border border-[#1c453c] p-6 sm:p-8 rounded-3xl shadow-2xl backdrop-blur-xl relative overflow-hidden">
            {/* Header */}
            <div className="flex items-center justify-between mb-6 pb-4 border-b border-[#184138]">
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold text-[#52e396] uppercase tracking-wider">
                    Console Authentication
                  </span>
                  <span className="text-[10px] px-2 py-0.5 rounded-full bg-[#12322b] text-[#52e396] font-bold border border-[#1d4a40]">
                    RLS
                  </span>
                </div>
                <h2 className="text-xl font-bold text-white mt-1">Sign in as Administrator</h2>
              </div>
              <div className="w-10 h-10 rounded-2xl bg-[#52e396]/15 border border-[#52e396]/30 flex items-center justify-center text-[#52e396]">
                <ShieldCheck className="w-5 h-5" />
              </div>
            </div>

            {/* Error Display */}
            {errorMessage && (
              <div className="mb-5 p-3.5 rounded-2xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs flex items-start gap-2.5 animate-in fade-in duration-150">
                <AlertCircle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
                <span className="leading-relaxed">{errorMessage}</span>
              </div>
            )}

            {/* Form */}
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-1.5">
                <label
                  htmlFor="admin-email-input"
                  className="text-[11px] font-bold uppercase tracking-wider text-[#9ab3aa]"
                >
                  Admin Email Address
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-[#5c7a70] absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    id="admin-email-input"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="admin@solis.com"
                    autoComplete="email"
                    className="w-full pl-10 pr-4 py-3 bg-[#061410] border border-[#184138] rounded-2xl text-white placeholder-[#4e6a61] text-xs focus:outline-none focus:border-[#52e396] focus:ring-1 focus:ring-[#52e396] transition-all"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="admin-password-input"
                  className="text-[11px] font-bold uppercase tracking-wider text-[#9ab3aa]"
                >
                  Admin Password
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-[#5c7a70] absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    id="admin-password-input"
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    autoComplete="current-password"
                    className="w-full pl-10 pr-4 py-3 bg-[#061410] border border-[#184138] rounded-2xl text-white placeholder-[#4e6a61] text-xs focus:outline-none focus:border-[#52e396] focus:ring-1 focus:ring-[#52e396] transition-all"
                  />
                </div>
              </div>

              <button
                id="admin-login-submit-btn"
                type="submit"
                disabled={isLoading}
                className="w-full py-3.5 px-4 bg-[#52e396] hover:bg-[#43d487] text-[#0a1c18] font-black text-xs uppercase tracking-wider rounded-full transition-all cursor-pointer flex items-center justify-center gap-2 shadow-lg shadow-[#52e396]/20 disabled:opacity-60 disabled:cursor-not-allowed mt-2"
              >
                {isLoading ? (
                  <>
                    <span className="w-4 h-4 border-2 border-[#0a1c18]/30 border-t-[#0a1c18] rounded-full animate-spin" />
                    <span>Verifying Authorization...</span>
                  </>
                ) : (
                  <>
                    <KeyRound className="w-4 h-4" />
                    <span>Authorize & Access Console</span>
                  </>
                )}
              </button>
            </form>

            {/* Quick Demo Credentials Assistant */}
            <div className="mt-6 pt-5 border-t border-[#184138] space-y-3">
              <div className="flex items-center justify-between text-xs">
                <span className="text-[#8caaa0] font-medium">Have preset admin credentials?</span>
                <button
                  type="button"
                  onClick={() => {
                    setEmail('admin@solis.com');
                    setPassword('AdminPassword123!');
                  }}
                  className="text-[11px] font-bold text-[#52e396] hover:underline flex items-center gap-1 cursor-pointer"
                >
                  <span>Quick-fill Sample Admin</span>
                  <ArrowUpRight className="w-3 h-3" />
                </button>
              </div>

              <div className="p-3 bg-[#061410] rounded-2xl border border-[#184138] text-[11px] text-[#7ea095] space-y-1 font-mono">
                <div className="flex justify-between">
                  <span className="text-[#5c7a70]">Designated Admin ID:</span>
                  <span className="text-[#52e396] truncate max-w-[170px]">{DESIGNATED_ADMIN_ID}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#5c7a70]">Security Status:</span>
                  <span className="text-[#52e396]">RLS Enforced</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
