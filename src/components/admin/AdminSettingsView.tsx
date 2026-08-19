import React, { useState } from 'react';
import {
  UserCheck,
  Shield,
  Database,
  Radio,
  Copy,
  Check,
  TreePine,
  Sparkles,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { SUPABASE_URL, DESIGNATED_ADMIN_ID } from '../../lib/supabase';

export const AdminSettingsView: React.FC = () => {
  const { user, adminUser } = useAuth();
  const [copied, setCopied] = useState<string | null>(null);

  const copyToClipboard = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopied(id);
    setTimeout(() => setCopied(null), 2500);
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-300">
      {/* Header */}
      <div className="pb-2 border-b border-[#143830]">
        <h1 className="text-2xl font-bold tracking-tight text-white">System & Profile Settings</h1>
        <p className="text-xs text-[#8caaa0] mt-1">
          Authorized administrator credentials, Supabase database schemas, and integration details.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Administrator Profile Card */}
        <div className="bg-[#0d241f] border border-[#184138] rounded-3xl p-6 shadow-xl space-y-5">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-[#52e396]/15 border border-[#52e396]/30 flex items-center justify-center text-[#52e396]">
              <UserCheck className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-white">Admin Identity Profile</h2>
              <p className="text-xs text-[#8caaa0]">Authenticated Supabase User & Permissions</p>
            </div>
          </div>

          <div className="space-y-3.5 text-xs">
            <div className="p-3.5 bg-[#061410] rounded-2xl border border-[#184138] space-y-1">
              <span className="text-[#5c7a70] block uppercase text-[10px] tracking-wider font-bold">Display Name</span>
              <span className="font-bold text-white text-sm">
                {adminUser?.display_name || user?.user_metadata?.display_name || user?.email?.split('@')[0] || 'Administrator'}
              </span>
            </div>

            <div className="p-3.5 bg-[#061410] rounded-2xl border border-[#184138] space-y-1">
              <span className="text-[#5c7a70] block uppercase text-[10px] tracking-wider font-bold">Email Address</span>
              <span className="font-bold text-white text-sm">{user?.email || 'N/A'}</span>
            </div>

            <div className="p-3.5 bg-[#061410] rounded-2xl border border-[#184138] space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="text-[#5c7a70] uppercase text-[10px] tracking-wider font-bold">
                  Supabase Auth User ID (UUID)
                </span>
                <button
                  onClick={() => copyToClipboard(user?.id || '', 'uid')}
                  className="text-[11px] text-[#52e396] hover:underline flex items-center gap-1 cursor-pointer font-bold"
                >
                  {copied === 'uid' ? <Check className="w-3 h-3 text-[#52e396]" /> : <Copy className="w-3 h-3" />}
                  <span>{copied === 'uid' ? 'Copied' : 'Copy'}</span>
                </button>
              </div>
              <span className="font-mono text-xs text-[#52e396] break-all block bg-[#0e2620] p-2 rounded-xl border border-[#1d4a40]">
                {user?.id || 'N/A'}
              </span>
            </div>

            <div className="p-3.5 bg-[#061410] rounded-2xl border border-[#184138] space-y-1">
              <span className="text-[#5c7a70] block uppercase text-[10px] tracking-wider font-bold">Access Status</span>
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-[#52e396] animate-pulse" />
                <span className="text-[#52e396] font-bold">Active Authorized Administrator</span>
              </div>
            </div>
          </div>
        </div>

        {/* Database & RLS Information Card */}
        <div className="bg-[#0d241f] border border-[#184138] rounded-3xl p-6 shadow-xl space-y-5">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-[#52e396]/15 border border-[#52e396]/30 flex items-center justify-center text-[#52e396]">
              <Database className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-white">Database & Realtime Status</h2>
              <p className="text-xs text-[#8caaa0]">Supabase tables, RLS, and endpoint configuration</p>
            </div>
          </div>

          <div className="space-y-3 text-xs">
            <div className="p-3.5 bg-[#061410] rounded-2xl border border-[#184138] space-y-1">
              <div className="flex items-center justify-between">
                <span className="text-[#5c7a70] uppercase text-[10px] tracking-wider font-bold">Supabase Endpoint</span>
                <button
                  onClick={() => copyToClipboard(SUPABASE_URL, 'url')}
                  className="text-[11px] text-[#52e396] hover:underline flex items-center gap-1 cursor-pointer font-bold"
                >
                  {copied === 'url' ? <Check className="w-3 h-3 text-[#52e396]" /> : <Copy className="w-3 h-3" />}
                  <span>{copied === 'url' ? 'Copied' : 'Copy'}</span>
                </button>
              </div>
              <span className="font-mono text-xs text-[#c8ded6] break-all block">{SUPABASE_URL}</span>
            </div>

            <div className="p-3.5 bg-[#061410] rounded-2xl border border-[#184138] space-y-2">
              <span className="text-[#5c7a70] block uppercase text-[10px] tracking-wider font-bold">Configured Schema Tables</span>
              <ul className="space-y-1.5 font-mono text-[11px] text-[#c8ded6]">
                <li className="flex items-center gap-2">
                  <span className="text-[#52e396]">●</span>
                  <span>public.admin_users (user_id, display_name, is_active)</span>
                </li>
                <li className="flex items-center gap-2">
                  <span className="text-[#52e396]">●</span>
                  <span>public.destinations (name, slug, country, base_price, is_active)</span>
                </li>
                <li className="flex items-center gap-2">
                  <span className="text-[#52e396]">●</span>
                  <span>public.bookings (booking_reference, customer, dates, status)</span>
                </li>
              </ul>
            </div>

            <div className="p-3.5 bg-[#061410] rounded-2xl border border-[#184138] flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Radio className="w-4 h-4 text-[#52e396] animate-pulse" />
                <span className="text-neutral-200">Supabase Realtime Stream:</span>
              </div>
              <span className="font-bold text-[#52e396] font-mono text-[11px]">Active (Connected)</span>
            </div>
          </div>
        </div>
      </div>

      {/* RLS Security Audit Banner */}
      <div className="bg-[#0d241f] border border-[#184138] rounded-3xl p-6 shadow-xl space-y-3">
        <div className="flex items-center gap-3">
          <Shield className="w-5 h-5 text-[#52e396]" />
          <h3 className="text-base font-bold text-white">Row Level Security (RLS) Compliance</h3>
        </div>
        <p className="text-xs text-[#8caaa0] leading-relaxed max-w-3xl">
          Row Level Security ensures that unauthenticated public visitors cannot read, query, or enumerate
          internal booking records. Customer bookings are submitted securely into <code className="text-[#52e396] font-mono">public.bookings</code>,
          and only verified administrators with an active row in <code className="text-[#52e396] font-mono">public.admin_users</code> can review, update, or cancel bookings.
        </p>
      </div>
    </div>
  );
};
