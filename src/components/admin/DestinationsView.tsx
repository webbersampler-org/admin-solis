import React, { useState } from 'react';
import {
  Plus,
  Edit,
  Power,
  RefreshCw,
  Sparkles,
  MapPin,
  DollarSign,
  AlertCircle,
  Database,
  Check,
  TreePine,
  ArrowUpRight,
} from 'lucide-react';
import { Destination } from '../../types';
import { formatDate, formatPrice } from '../../lib/supabase';
import { DestinationModal } from './DestinationModal';

interface DestinationsViewProps {
  destinations: Destination[];
  isLoading: boolean;
  error: string | null;
  onRefresh: () => void;
  onCreateDestination: (data: Omit<Destination, 'id' | 'created_at' | 'updated_at'>) => Promise<{ error: string | null }>;
  onUpdateDestination: (id: string, data: Partial<Destination>) => Promise<{ error: string | null }>;
  onToggleActive: (id: string, currentStatus: boolean) => Promise<{ error: string | null }>;
  onSeedData: () => Promise<{ success: boolean }>;
}

export const DestinationsView: React.FC<DestinationsViewProps> = ({
  destinations,
  isLoading,
  error,
  onRefresh,
  onCreateDestination,
  onUpdateDestination,
  onToggleActive,
  onSeedData,
}) => {
  const [modalOpen, setModalOpen] = useState(false);
  const [editingDestination, setEditingDestination] = useState<Destination | null>(null);
  const [feedbackMsg, setFeedbackMsg] = useState<{ text: string; isError: boolean } | null>(null);
  const [isTogglingId, setIsTogglingId] = useState<string | null>(null);
  const [isSeeding, setIsSeeding] = useState(false);

  const handleOpenCreate = () => {
    setEditingDestination(null);
    setModalOpen(true);
  };

  const handleOpenEdit = (dest: Destination) => {
    setEditingDestination(dest);
    setModalOpen(true);
  };

  const handleSave = async (data: Omit<Destination, 'id' | 'created_at' | 'updated_at'>) => {
    if (editingDestination) {
      const res = await onUpdateDestination(editingDestination.id, data);
      if (!res.error) {
        setFeedbackMsg({ text: `Destination "${data.name}" updated successfully.`, isError: false });
        setTimeout(() => setFeedbackMsg(null), 4000);
      }
      return res;
    } else {
      const res = await onCreateDestination(data);
      if (!res.error) {
        setFeedbackMsg({ text: `Destination "${data.name}" created successfully.`, isError: false });
        setTimeout(() => setFeedbackMsg(null), 4000);
      }
      return res;
    }
  };

  const handleToggle = async (dest: Destination) => {
    try {
      setIsTogglingId(dest.id);
      const res = await onToggleActive(dest.id, dest.is_active);
      if (res.error) {
        setFeedbackMsg({ text: res.error, isError: true });
      } else {
        const nextState = !dest.is_active ? 'activated' : 'deactivated';
        setFeedbackMsg({
          text: `Destination "${dest.name}" is now ${nextState}.`,
          isError: false,
        });
        setTimeout(() => setFeedbackMsg(null), 3000);
      }
    } finally {
      setIsTogglingId(null);
    }
  };

  const handleSeed = async () => {
    setIsSeeding(true);
    const res = await onSeedData();
    setIsSeeding(false);
    if (res.success) {
      setFeedbackMsg({ text: 'Default destinations seeded to Supabase database successfully.', isError: false });
      setTimeout(() => setFeedbackMsg(null), 4000);
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-2 border-b border-[#143830]">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-white">
            Destinations & RV Fleet Inventory
          </h1>
          <p className="text-xs text-[#8caaa0] mt-1">
            Manage luxury itineraries, base pricing, photo galleries, and booking availability.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <button
            id="destinations-refresh-btn"
            onClick={onRefresh}
            disabled={isLoading}
            className="px-4 py-2 rounded-full bg-[#0a1c18] hover:bg-[#12322b] text-[#9ab3aa] hover:text-white border border-[#1d4a40] text-xs font-bold flex items-center gap-2 transition-colors cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin text-[#52e396]' : ''}`} />
            <span>Refresh</span>
          </button>
          <button
            id="destinations-add-btn"
            onClick={handleOpenCreate}
            className="px-5 py-2.5 rounded-full bg-[#52e396] hover:bg-[#43d487] text-[#0a1c18] text-xs font-black flex items-center gap-2 transition-all cursor-pointer shadow-lg shadow-[#52e396]/20"
          >
            <Plus className="w-4 h-4" />
            <span>Add Destination</span>
          </button>
        </div>
      </div>

      {/* Notification Banner */}
      {feedbackMsg && (
        <div
          className={`p-3.5 rounded-2xl text-xs font-bold flex items-center gap-2.5 transition-all ${
            feedbackMsg.isError
              ? 'bg-rose-500/10 border border-rose-500/30 text-rose-300'
              : 'bg-[#52e396]/15 border border-[#52e396]/40 text-[#52e396]'
          }`}
        >
          {feedbackMsg.isError ? (
            <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />
          ) : (
            <Check className="w-4 h-4 text-[#52e396] shrink-0" />
          )}
          <span>{feedbackMsg.text}</span>
        </div>
      )}

      {error && (
        <div className="p-3.5 rounded-2xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs flex items-center gap-2.5">
          <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Empty State / Seed Action */}
      {destinations.length === 0 && !isLoading && (
        <div className="bg-[#0d241f] border border-[#184138] rounded-3xl p-12 text-center max-w-xl mx-auto space-y-4">
          <div className="w-16 h-16 rounded-2xl bg-[#52e396]/10 border border-[#52e396]/20 flex items-center justify-center text-[#52e396] mx-auto">
            <TreePine className="w-8 h-8" />
          </div>
          <h2 className="text-xl font-bold text-white">No Destinations In Database</h2>
          <p className="text-xs text-[#8caaa0] leading-relaxed">
            Your Supabase catalog is currently empty. You can seed the official Solis curated journeys or manually create one.
          </p>
          <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-3">
            <button
              onClick={handleSeed}
              disabled={isSeeding}
              className="w-full sm:w-auto px-5 py-3 rounded-full bg-[#52e396] hover:bg-[#43d487] text-[#0a1c18] text-xs font-black flex items-center justify-center gap-2 cursor-pointer shadow-lg shadow-[#52e396]/20"
            >
              <Database className="w-4 h-4" />
              <span>{isSeeding ? 'Seeding Database...' : 'Seed Default Destinations'}</span>
            </button>
            <button
              onClick={handleOpenCreate}
              className="w-full sm:w-auto px-5 py-3 rounded-full bg-[#12322b] hover:bg-[#184138] text-white text-xs font-bold flex items-center justify-center gap-2 border border-[#1d4a40] cursor-pointer"
            >
              <Plus className="w-4 h-4 text-[#52e396]" />
              <span>Create Custom</span>
            </button>
          </div>
        </div>
      )}

      {/* Destinations Grid (Matching visual card style from image.png) */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {destinations.map((dest) => {
          const isToggling = isTogglingId === dest.id;

          return (
            <div
              key={dest.id}
              className={`bg-[#0d241f] border rounded-3xl overflow-hidden shadow-xl flex flex-col justify-between transition-all group ${
                dest.is_active
                  ? 'border-[#184138] hover:border-[#52e396]/50'
                  : 'border-neutral-800 opacity-60'
              }`}
            >
              {/* Card Image Banner */}
              <div className="relative h-48 w-full bg-[#061410] overflow-hidden">
                {dest.image_url ? (
                  <img
                    src={dest.image_url}
                    alt={dest.name}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-[#52e396]">
                    <TreePine className="w-12 h-12 opacity-40" />
                  </div>
                )}

                {/* Country Pill */}
                <div className="absolute top-3 left-3 px-3 py-1 rounded-full bg-[#0a1c18]/90 backdrop-blur-md border border-[#1d4a40] text-[#52e396] text-[11px] font-mono font-bold flex items-center gap-1.5 shadow-md">
                  <MapPin className="w-3 h-3" />
                  <span>{dest.country}</span>
                </div>

                {/* Price Badge in corner (inspired by image "$94/night" card) */}
                <div className="absolute bottom-3 left-3 px-3.5 py-1.5 rounded-full bg-[#0a1c18]/90 backdrop-blur-md border border-[#1d4a40] text-white text-xs font-black shadow-lg flex items-center gap-1">
                  <span className="text-[#52e396] text-sm">
                    {formatPrice(dest.base_price, dest.currency)}
                  </span>
                  <span className="text-[10px] font-normal text-[#8caaa0]">/ person</span>
                </div>

                {/* Active Indicator */}
                <div className="absolute top-3 right-3">
                  <span
                    className={`px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                      dest.is_active
                        ? 'bg-[#52e396] text-[#0a1c18]'
                        : 'bg-neutral-900 text-neutral-400 border border-neutral-700'
                    }`}
                  >
                    {dest.is_active ? 'Active' : 'Hidden'}
                  </span>
                </div>
              </div>

              {/* Card Body */}
              <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                <div className="space-y-2">
                  <h3 className="text-base font-bold text-white leading-snug group-hover:text-[#52e396] transition-colors">
                    {dest.name}
                  </h3>
                  <p className="text-xs text-[#8caaa0] line-clamp-2 leading-relaxed">
                    {dest.short_description || 'Curated luxury expedition with private guiding and premium accommodations.'}
                  </p>
                </div>

                {/* Meta details & tags */}
                <div className="pt-2 border-t border-[#184138] flex items-center justify-between text-[11px] text-[#7ea095]">
                  <span className="font-mono">Slug: {dest.slug}</span>
                  <span>Order: #{dest.sort_order || 1}</span>
                </div>

                {/* Action Buttons */}
                <div className="pt-2 flex items-center gap-2">
                  <button
                    onClick={() => handleOpenEdit(dest)}
                    className="flex-1 py-2.5 px-3 rounded-full bg-[#12322b] hover:bg-[#184138] text-white text-xs font-bold flex items-center justify-center gap-1.5 transition-colors cursor-pointer border border-[#1d4a40]"
                  >
                    <Edit className="w-3.5 h-3.5 text-[#52e396]" />
                    <span>Edit Itinerary</span>
                  </button>

                  <button
                    onClick={() => handleToggle(dest)}
                    disabled={isToggling}
                    className={`p-2.5 rounded-full transition-colors cursor-pointer border ${
                      dest.is_active
                        ? 'bg-rose-500/10 hover:bg-rose-500/20 text-rose-300 border-rose-500/30'
                        : 'bg-[#52e396]/15 hover:bg-[#52e396]/25 text-[#52e396] border-[#52e396]/30'
                    }`}
                    title={dest.is_active ? 'Deactivate destination' : 'Activate destination'}
                  >
                    <Power className={`w-4 h-4 ${isToggling ? 'animate-spin' : ''}`} />
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Destination Create / Edit Modal */}
      <DestinationModal
        isOpen={modalOpen}
        destination={editingDestination}
        onClose={() => setModalOpen(false)}
        onSave={handleSave}
      />
    </div>
  );
};
