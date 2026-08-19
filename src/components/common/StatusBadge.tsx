import React from 'react';
import { Clock, CheckCircle2, XCircle, CheckSquare } from 'lucide-react';
import { BookingStatus } from '../../types';

interface StatusBadgeProps {
  status: BookingStatus | string;
  size?: 'sm' | 'md' | 'lg';
}

export const StatusBadge: React.FC<StatusBadgeProps> = ({ status, size = 'md' }) => {
  const normalized = (status || 'pending').toLowerCase() as BookingStatus;

  const sizeClasses = {
    sm: 'text-[10px] px-2.5 py-0.5 gap-1 font-semibold',
    md: 'text-xs px-3 py-1 gap-1.5 font-semibold',
    lg: 'text-sm px-3.5 py-1.5 gap-2 font-bold',
  }[size];

  switch (normalized) {
    case 'pending':
      return (
        <span
          id={`status-badge-pending`}
          className={`inline-flex items-center rounded-full bg-[#ffb84d]/15 text-[#ffc066] border border-[#ffb84d]/30 font-mono ${sizeClasses}`}
        >
          <Clock className={size === 'sm' ? 'w-3 h-3' : 'w-3.5 h-3.5'} aria-hidden="true" />
          <span>Pending</span>
        </span>
      );

    case 'confirmed':
      return (
        <span
          id={`status-badge-confirmed`}
          className={`inline-flex items-center rounded-full bg-[#52e396]/15 text-[#52e396] border border-[#52e396]/40 font-mono shadow-sm shadow-[#52e396]/10 ${sizeClasses}`}
        >
          <CheckCircle2 className={size === 'sm' ? 'w-3 h-3' : 'w-3.5 h-3.5'} aria-hidden="true" />
          <span>Confirmed</span>
        </span>
      );

    case 'completed':
      return (
        <span
          id={`status-badge-completed`}
          className={`inline-flex items-center rounded-full bg-[#38bdf8]/15 text-[#38bdf8] border border-[#38bdf8]/30 font-mono ${sizeClasses}`}
        >
          <CheckSquare className={size === 'sm' ? 'w-3 h-3' : 'w-3.5 h-3.5'} aria-hidden="true" />
          <span>Completed</span>
        </span>
      );

    case 'cancelled':
      return (
        <span
          id={`status-badge-cancelled`}
          className={`inline-flex items-center rounded-full bg-[#fb7185]/15 text-[#fb7185] border border-[#fb7185]/30 font-mono ${sizeClasses}`}
        >
          <XCircle className={size === 'sm' ? 'w-3 h-3' : 'w-3.5 h-3.5'} aria-hidden="true" />
          <span>Cancelled</span>
        </span>
      );

    default:
      return (
        <span
          id={`status-badge-default`}
          className={`inline-flex items-center rounded-full bg-[#12322b] text-neutral-300 border border-[#184138] font-mono ${sizeClasses}`}
        >
          <span>{status}</span>
        </span>
      );
  }
};

