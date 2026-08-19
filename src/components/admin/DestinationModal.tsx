import React, { useState, useEffect } from 'react';
import { X, Sparkles, AlertCircle, MapPin, DollarSign, TreePine } from 'lucide-react';
import { Destination } from '../../types';

interface DestinationModalProps {
  isOpen: boolean;
  destination: Destination | null;
  onClose: () => void;
  onSave: (data: Omit<Destination, 'id' | 'created_at' | 'updated_at'>) => Promise<{ error: string | null }>;
}

export const DestinationModal: React.FC<DestinationModalProps> = ({
  isOpen,
  destination,
  onClose,
  onSave,
}) => {
  const [name, setName] = useState('');
  const [slug, setSlug] = useState('');
  const [country, setCountry] = useState('');
  const [shortDescription, setShortDescription] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [basePrice, setBasePrice] = useState<number>(1000);
  const [currency, setCurrency] = useState('USD');
  const [isActive, setIsActive] = useState(true);
  const [sortOrder, setSortOrder] = useState<number>(1);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    if (destination) {
      setName(destination.name || '');
      setSlug(destination.slug || '');
      setCountry(destination.country || '');
      setShortDescription(destination.short_description || '');
      setImageUrl(destination.image_url || '');
      setBasePrice(destination.base_price || 1000);
      setCurrency(destination.currency || 'USD');
      setIsActive(destination.is_active ?? true);
      setSortOrder(destination.sort_order ?? 1);
    } else {
      setName('');
      setSlug('');
      setCountry('');
      setShortDescription('');
      setImageUrl('');
      setBasePrice(1500);
      setCurrency('USD');
      setIsActive(true);
      setSortOrder(1);
    }
    setErrorMsg(null);
  }, [destination, isOpen]);

  if (!isOpen) return null;

  const handleNameChange = (val: string) => {
    setName(val);
    if (!destination) {
      const generated = val
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)+/g, '');
      setSlug(generated);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setErrorMsg('Destination name is required');
      return;
    }
    if (!slug.trim()) {
      setErrorMsg('Destination slug is required');
      return;
    }
    if (!country.trim()) {
      setErrorMsg('Country is required');
      return;
    }
    if (basePrice <= 0) {
      setErrorMsg('Base price must be greater than zero');
      return;
    }

    try {
      setIsSubmitting(true);
      setErrorMsg(null);

      const payload: Omit<Destination, 'id' | 'created_at' | 'updated_at'> = {
        name: name.trim(),
        slug: slug.trim().toLowerCase(),
        country: country.trim(),
        short_description: shortDescription.trim() || null,
        image_url: imageUrl.trim() || null,
        base_price: Number(basePrice),
        currency: currency.trim() || 'USD',
        is_active: Boolean(isActive),
        sort_order: Number(sortOrder) || 1,
      };

      const res = await onSave(payload);
      if (res.error) {
        setErrorMsg(res.error);
      } else {
        onClose();
      }
    } catch (err: unknown) {
      setErrorMsg(err instanceof Error ? err.message : 'Failed to save destination');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div
      id="destination-modal-overlay"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md overflow-y-auto animate-in fade-in duration-200"
      role="dialog"
      aria-modal="true"
      aria-labelledby="destination-modal-title"
    >
      <div
        id="destination-modal-container"
        className="relative w-full max-w-xl bg-[#0d241f] border border-[#184138] rounded-3xl shadow-2xl overflow-hidden my-8 text-[#f1f5f3]"
      >
        <div className="flex items-center justify-between px-6 py-5 border-b border-[#184138] bg-[#0a1c18]/90">
          <h2 id="destination-modal-title" className="text-xl font-bold text-white flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-[#52e396]" />
            {destination ? 'Edit Expedition / Itinerary' : 'Create New Destination'}
          </h2>
          <button
            id="destination-modal-close-btn"
            onClick={onClose}
            className="p-2 rounded-full text-[#8caaa0] hover:text-white hover:bg-[#12322b] transition-colors cursor-pointer"
            aria-label="Close modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4 max-h-[75vh] overflow-y-auto">
          {errorMsg && (
            <div className="p-3.5 rounded-2xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs flex items-center gap-2">
              <AlertCircle className="w-5 h-5 shrink-0 text-rose-400" />
              <span>{errorMsg}</span>
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label htmlFor="dest-name-input" className="text-[11px] font-bold text-[#9ab3aa] uppercase tracking-wider">
                Destination Name *
              </label>
              <input
                id="dest-name-input"
                type="text"
                required
                value={name}
                onChange={(e) => handleNameChange(e.target.value)}
                placeholder="e.g. Kyoto Imperial Heritage"
                className="w-full px-4 py-2.5 rounded-2xl bg-[#061410] border border-[#184138] text-white placeholder-[#4e6a61] focus:outline-none focus:border-[#52e396] text-xs"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="dest-slug-input" className="text-[11px] font-bold text-[#9ab3aa] uppercase tracking-wider">
                URL Slug *
              </label>
              <input
                id="dest-slug-input"
                type="text"
                required
                value={slug}
                onChange={(e) => setSlug(e.target.value)}
                placeholder="e.g. kyoto-imperial-heritage"
                className="w-full px-4 py-2.5 rounded-2xl bg-[#061410] border border-[#184138] text-white placeholder-[#4e6a61] focus:outline-none focus:border-[#52e396] text-xs font-mono"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label htmlFor="dest-country-input" className="text-[11px] font-bold text-[#9ab3aa] uppercase tracking-wider">
                Country *
              </label>
              <input
                id="dest-country-input"
                type="text"
                required
                value={country}
                onChange={(e) => setCountry(e.target.value)}
                placeholder="e.g. Japan"
                className="w-full px-4 py-2.5 rounded-2xl bg-[#061410] border border-[#184138] text-white placeholder-[#4e6a61] focus:outline-none focus:border-[#52e396] text-xs"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="dest-sort-input" className="text-[11px] font-bold text-[#9ab3aa] uppercase tracking-wider">
                Sort Order (Lower = First)
              </label>
              <input
                id="dest-sort-input"
                type="number"
                min="1"
                value={sortOrder}
                onChange={(e) => setSortOrder(parseInt(e.target.value) || 1)}
                className="w-full px-4 py-2.5 rounded-2xl bg-[#061410] border border-[#184138] text-white placeholder-[#4e6a61] focus:outline-none focus:border-[#52e396] text-xs font-mono"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label htmlFor="dest-price-input" className="text-[11px] font-bold text-[#9ab3aa] uppercase tracking-wider">
                Base Price per Guest *
              </label>
              <input
                id="dest-price-input"
                type="number"
                min="1"
                step="10"
                required
                value={basePrice}
                onChange={(e) => setBasePrice(parseFloat(e.target.value) || 0)}
                className="w-full px-4 py-2.5 rounded-2xl bg-[#061410] border border-[#184138] text-white placeholder-[#4e6a61] focus:outline-none focus:border-[#52e396] text-xs font-bold text-[#52e396]"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="dest-currency-select" className="text-[11px] font-bold text-[#9ab3aa] uppercase tracking-wider">
                Currency
              </label>
              <select
                id="dest-currency-select"
                value={currency}
                onChange={(e) => setCurrency(e.target.value)}
                className="w-full px-4 py-2.5 rounded-2xl bg-[#061410] border border-[#184138] text-white focus:outline-none focus:border-[#52e396] text-xs"
              >
                <option value="USD">USD ($)</option>
                <option value="EUR">EUR (€)</option>
                <option value="GBP">GBP (£)</option>
                <option value="JPY">JPY (¥)</option>
                <option value="AUD">AUD ($)</option>
                <option value="CAD">CAD ($)</option>
              </select>
            </div>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="dest-image-input" className="text-[11px] font-bold text-[#9ab3aa] uppercase tracking-wider">
              Cover Photo Image URL
            </label>
            <input
              id="dest-image-input"
              type="url"
              value={imageUrl}
              onChange={(e) => setImageUrl(e.target.value)}
              placeholder="https://images.unsplash.com/..."
              className="w-full px-4 py-2.5 rounded-2xl bg-[#061410] border border-[#184138] text-white placeholder-[#4e6a61] focus:outline-none focus:border-[#52e396] text-xs"
            />
            {imageUrl && (
              <div className="mt-2 relative h-32 w-full rounded-2xl overflow-hidden border border-[#184138] bg-[#061410]">
                <img
                  src={imageUrl}
                  alt="Preview"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                  onError={(e) => {
                    (e.target as HTMLElement).style.display = 'none';
                  }}
                />
              </div>
            )}
          </div>

          <div className="space-y-1.5">
            <label htmlFor="dest-desc-input" className="text-[11px] font-bold text-[#9ab3aa] uppercase tracking-wider">
              Expedition Highlights & Description
            </label>
            <textarea
              id="dest-desc-input"
              rows={3}
              value={shortDescription}
              onChange={(e) => setShortDescription(e.target.value)}
              placeholder="Signature experiences, luxury camping/hotel details, scenic highlights..."
              className="w-full px-4 py-2.5 rounded-2xl bg-[#061410] border border-[#184138] text-white placeholder-[#4e6a61] focus:outline-none focus:border-[#52e396] text-xs resize-none"
            />
          </div>

          {/* Active Status Toggle */}
          <div className="flex items-center justify-between p-4 bg-[#061410] rounded-2xl border border-[#184138]">
            <div>
              <span className="text-xs font-bold text-white block">Active in Reservation Catalog</span>
              <p className="text-[11px] text-[#8caaa0]">
                When active, guests can choose this destination for bookings.
              </p>
            </div>
            <label className="relative inline-flex items-center cursor-pointer">
              <input
                id="dest-active-toggle"
                type="checkbox"
                checked={isActive}
                onChange={(e) => setIsActive(e.target.checked)}
                className="sr-only peer"
              />
              <div className="w-11 h-6 bg-[#12322b] peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-[#52e396]"></div>
            </label>
          </div>

          <div className="pt-4 flex items-center justify-end gap-3 border-t border-[#184138]">
            <button
              id="dest-modal-cancel-btn"
              type="button"
              onClick={onClose}
              disabled={isSubmitting}
              className="px-4 py-2.5 text-xs font-bold rounded-full text-[#8caaa0] hover:text-white bg-[#12322b] hover:bg-[#184138] transition-colors cursor-pointer border border-[#1d4a40]"
            >
              Cancel
            </button>
            <button
              id="dest-modal-save-btn"
              type="submit"
              disabled={isSubmitting}
              className="px-6 py-2.5 text-xs font-black rounded-full text-[#0a1c18] bg-[#52e396] hover:bg-[#43d487] transition-all cursor-pointer flex items-center gap-2 shadow-lg shadow-[#52e396]/20"
            >
              {isSubmitting && (
                <span className="w-4 h-4 border-2 border-[#0a1c18]/30 border-t-[#0a1c18] rounded-full animate-spin" />
              )}
              {destination ? 'Update Itinerary' : 'Create Destination'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
