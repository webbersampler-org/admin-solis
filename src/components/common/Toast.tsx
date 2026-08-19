import React, { useEffect } from 'react';
import { CheckCircle2, AlertCircle, Info, X, Bell, Sparkles } from 'lucide-react';

export interface ToastProps {
  id?: string;
  type?: 'success' | 'error' | 'info' | 'notification';
  title?: string;
  message: string;
  onClose: () => void;
  duration?: number;
}

export const Toast: React.FC<ToastProps> = ({
  type = 'info',
  title,
  message,
  onClose,
  duration = 5000,
}) => {
  useEffect(() => {
    if (duration > 0) {
      const timer = setTimeout(() => {
        onClose();
      }, duration);
      return () => clearTimeout(timer);
    }
  }, [duration, onClose]);

  const icons = {
    success: <CheckCircle2 className="w-5 h-5 text-[#52e396] shrink-0" />,
    error: <AlertCircle className="w-5 h-5 text-rose-400 shrink-0" />,
    info: <Info className="w-5 h-5 text-[#52e396] shrink-0" />,
    notification: <Bell className="w-5 h-5 text-[#52e396] shrink-0 animate-bounce" />,
  };

  const borders = {
    success: 'border-[#52e396]/40 bg-[#0d241f]/95 shadow-[#52e396]/10',
    error: 'border-rose-500/30 bg-[#0d241f]/95 shadow-rose-950/30',
    info: 'border-[#184138] bg-[#0d241f]/95 shadow-black/40',
    notification: 'border-[#52e396]/50 bg-[#0d241f]/95 shadow-[#52e396]/20',
  };

  return (
    <div
      id="toast-notification"
      className={`fixed bottom-6 right-6 z-50 flex items-start gap-3.5 p-4 rounded-3xl border ${borders[type]} shadow-2xl backdrop-blur-md max-w-md text-[#f1f5f3] animate-in slide-in-from-bottom-5 duration-200`}
      role="alert"
    >
      {icons[type]}
      <div className="flex-1 min-w-0 pr-2">
        {title && <p className="font-bold text-sm text-white mb-0.5">{title}</p>}
        <p className="text-xs text-[#9ab3aa] leading-relaxed break-words">{message}</p>
      </div>
      <button
        id="toast-close-btn"
        onClick={onClose}
        className="text-[#8caaa0] hover:text-white p-1 rounded-full hover:bg-[#12322b] transition-colors"
        aria-label="Dismiss toast"
      >
        <X className="w-4 h-4" />
      </button>
    </div>
  );
};
