import React from 'react';
import { ShieldAlert, LogOut, RefreshCw, Key } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { BrandLogo } from '../common/BrandLogo';

export const AccessDeniedView: React.FC = () => {
  const { user, signOut, refreshAdminStatus, adminCheckError, isLoading } = useAuth();

  return (
    <div className="min-h-screen bg-[#0a1c18] text-[#f1f5f3] flex flex-col justify-center items-center py-12 px-4 sm:px-6 lg:px-8 relative overflow-hidden font-sans selection:bg-[#52e396] selection:text-[#0a1c18]">
      {/* Background Rings */}
      <div className="absolute -top-32 -right-32 w-[600px] h-[600px] rounded-full border-[40px] border-[#52e396]/5 pointer-events-none" />

      <div className="mb-6">
        <BrandLogo size="md" showSubtitle={true} badgeText="EXPEDITIONS" />
      </div>

      <div className="max-w-md w-full bg-[#0d241f] border border-rose-500/30 rounded-3xl p-8 shadow-2xl backdrop-blur-md text-center space-y-6 relative z-10">
        <div className="w-16 h-16 rounded-2xl bg-rose-500/10 border border-rose-500/30 flex items-center justify-center text-rose-400 mx-auto shadow-lg shadow-rose-950/40">
          <ShieldAlert className="w-8 h-8" />
        </div>

        <div className="space-y-2">
          <h1 className="text-2xl font-bold text-white tracking-tight">
            Administrator Access Denied
          </h1>
          <p className="text-xs text-[#8caaa0] leading-relaxed">
            Your Supabase account is signed in, but no active administrator record was found in{' '}
            <code className="text-[#52e396] font-mono">public.admin_users</code> for your user ID.
          </p>
        </div>

        <div className="bg-[#061410] p-4 rounded-2xl border border-[#184138] text-left space-y-2 text-xs">
          <div className="flex items-center justify-between text-[#8caaa0]">
            <span className="flex items-center gap-1.5 font-bold">
              <Key className="w-3.5 h-3.5 text-[#5c7a70]" />
              Authenticated User UID:
            </span>
          </div>
          <p className="font-mono text-[11px] text-[#52e396] break-all bg-[#0e2620] p-2.5 rounded-xl border border-[#1d4a40]">
            {user?.id || 'Unknown UID'}
          </p>
          <div className="text-[11px] text-[#8caaa0]">
            <span className="text-[#5c7a70] font-bold">Email: </span>
            {user?.email || 'N/A'}
          </div>
          {adminCheckError && (
            <div className="text-[11px] text-rose-400 pt-1">
              Error detail: {adminCheckError}
            </div>
          )}
        </div>

        <div className="space-y-3 pt-2">
          <button
            id="access-denied-retry-btn"
            onClick={refreshAdminStatus}
            disabled={isLoading}
            className="w-full py-3 px-4 rounded-full bg-[#12322b] hover:bg-[#184138] text-[#52e396] text-xs font-bold flex items-center justify-center gap-2 transition-colors cursor-pointer border border-[#1d4a40]"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin' : ''}`} />
            <span>Re-check Administrator Privileges</span>
          </button>

          <button
            id="access-denied-signout-btn"
            onClick={signOut}
            className="w-full py-3 px-4 rounded-full bg-rose-500/10 hover:bg-rose-500/20 text-rose-300 border border-rose-500/30 text-xs font-bold flex items-center justify-center gap-2 transition-colors cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Sign Out & Try Another Account</span>
          </button>
        </div>
      </div>
    </div>
  );
};
