import React from 'react';
import { AlertTriangle, X } from 'lucide-react';

interface ConfirmDialogProps {
  isOpen: boolean;
  title: string;
  message: string;
  confirmLabel?: string;
  cancelLabel?: string;
  isDangerous?: boolean;
  isLoading?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

export const ConfirmDialog: React.FC<ConfirmDialogProps> = ({
  isOpen,
  title,
  message,
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  isDangerous = false,
  isLoading = false,
  onConfirm,
  onCancel,
}) => {
  if (!isOpen) return null;

  return (
    <div
      id="confirm-dialog-overlay"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in duration-200"
      role="dialog"
      aria-modal="true"
      aria-labelledby="confirm-dialog-title"
    >
      <div
        id="confirm-dialog-content"
        className="relative w-full max-w-md bg-[#0d241f] border border-[#184138] rounded-3xl p-6 shadow-2xl text-[#f1f5f3]"
      >
        <button
          id="confirm-dialog-close-btn"
          onClick={onCancel}
          disabled={isLoading}
          className="absolute top-4 right-4 text-[#8caaa0] hover:text-white transition-colors p-1.5 rounded-full hover:bg-[#12322b]"
          aria-label="Close dialog"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="flex items-start gap-4">
          <div
            className={`p-3.5 rounded-2xl shrink-0 ${
              isDangerous
                ? 'bg-rose-500/10 text-rose-400 border border-rose-500/30'
                : 'bg-[#ffb84d]/15 text-[#ffc066] border border-[#ffb84d]/30'
            }`}
          >
            <AlertTriangle className="w-6 h-6" />
          </div>
          <div className="space-y-2">
            <h3 id="confirm-dialog-title" className="text-lg font-bold text-white">
              {title}
            </h3>
            <p className="text-xs text-[#8caaa0] leading-relaxed">{message}</p>
          </div>
        </div>

        <div className="mt-6 flex items-center justify-end gap-3">
          <button
            id="confirm-dialog-cancel-btn"
            type="button"
            onClick={onCancel}
            disabled={isLoading}
            className="px-4 py-2.5 text-xs font-bold text-[#8caaa0] hover:text-white bg-[#12322b] hover:bg-[#184138] rounded-full transition-colors cursor-pointer border border-[#1d4a40]"
          >
            {cancelLabel}
          </button>
          <button
            id="confirm-dialog-confirm-btn"
            type="button"
            onClick={onConfirm}
            disabled={isLoading}
            className={`px-5 py-2.5 text-xs font-black rounded-full text-white transition-all cursor-pointer flex items-center gap-2 ${
              isDangerous
                ? 'bg-rose-600 hover:bg-rose-500 shadow-lg shadow-rose-950/40'
                : 'bg-[#52e396] hover:bg-[#43d487] text-[#0a1c18] shadow-lg shadow-[#52e396]/20'
            } ${isLoading ? 'opacity-70 cursor-not-allowed' : ''}`}
          >
            {isLoading && (
              <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
            )}
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
};
