'use client';

import React, { useMemo, useState } from 'react';
import {
  ChevronDown,
  Heart,
  List,
  Map as MapIcon,
  MapPin,
  SlidersHorizontal,
  Star,
  X,
} from 'lucide-react';
import { CurrencyCode, Hotel, SearchCriteria } from '@/lib/types';
import { formatMoney } from '@/lib/currency';
import HotelImage from './HotelImage';

interface SearchResultsViewProps {
  hotels: Hotel[];
  searchCriteria: SearchCriteria;
  savedHotelIds: string[];
  onToggleSave: (hotelId: string) => void;
  onSelectHotel: (hotelId: string) => void;
  currency: CurrencyCode;
  onOpenSearchEditor: () => void;
}

type SortOption = 'recommended' | 'price_asc' | 'price_desc' | 'rating_desc';
type PriceBucket = 'all' | 'under_6000' | '6000_10000' | 'over_10000';

export default function SearchResultsView({
  hotels,
  searchCriteria,
  savedHotelIds,
  onToggleSave,
  onSelectHotel,
  currency,
  onOpenSearchEditor,
}: SearchResultsViewProps) {
  const [sortBy, setSortBy] = useState<SortOption>('recommended');
  const [priceBucket, setPriceBucket] = useState<PriceBucket>('all');
  const [minRating, setMinRating] = useState<number>(0);
  const [onlyFreeCancel, setOnlyFreeCancel] = useState(false);
  const [onlyBreakfast, setOnlyBreakfast] = useState(false);
  const [showMapView, setShowMapView] = useState(false);
  const [selectedMapHotelId, setSelectedMapHotelId] = useState<string | null>(
    null
  );
  const [showSortSheet, setShowSortSheet] = useState(false);
  const [showPriceSheet, setShowPriceSheet] = useState(false);

  const destinationMatched = useMemo(() => {
    const q = searchCriteria.destination.trim().toLowerCase();
    if (!q) return hotels;
    const keyword = q.split(',')[0].trim();
    const matches = hotels.filter(
      (h) =>
        h.city.toLowerCase().includes(keyword) ||
        h.region.toLowerCase().includes(keyword) ||
        h.locationLabel.toLowerCase().includes(keyword) ||
        h.name.toLowerCase().includes(keyword)
    );
    return matches.length > 0 ? matches : hotels;
  }, [hotels, searchCriteria.destination]);

  const filteredHotels = useMemo(() => {
    let list = [...destinationMatched];

    if (priceBucket === 'under_6000') {
      list = list.filter((h) => h.priceInr < 6000);
    } else if (priceBucket === '6000_10000') {
      list = list.filter((h) => h.priceInr >= 6000 && h.priceInr <= 10000);
    } else if (priceBucket === 'over_10000') {
      list = list.filter((h) => h.priceInr > 10000);
    }

    if (minRating > 0) {
      list = list.filter((h) => h.rating >= minRating);
    }
    if (onlyFreeCancel) {
      list = list.filter((h) => h.freeCancellation);
    }
    if (onlyBreakfast) {
      list = list.filter((h) => h.breakfastIncluded);
    }

    if (sortBy === 'price_asc') {
      list.sort((a, b) => a.priceInr - b.priceInr);
    } else if (sortBy === 'price_desc') {
      list.sort((a, b) => b.priceInr - a.priceInr);
    } else if (sortBy === 'rating_desc') {
      list.sort((a, b) => b.rating - a.rating);
    }

    return list;
  }, [
    destinationMatched,
    priceBucket,
    minRating,
    onlyFreeCancel,
    onlyBreakfast,
    sortBy,
  ]);

  const activeMapHotel =
    filteredHotels.find((h) => h.id === selectedMapHotelId) ??
    filteredHotels[0] ??
    null;

  const hasActiveFilters =
    priceBucket !== 'all' ||
    minRating > 0 ||
    onlyFreeCancel ||
    onlyBreakfast ||
    sortBy !== 'recommended';

  const resetFilters = () => {
    setPriceBucket('all');
    setMinRating(0);
    setOnlyFreeCancel(false);
    setOnlyBreakfast(false);
    setSortBy('recommended');
  };

  return (
    <div className="min-h-screen pb-28 md:pb-12">
      {/* Sticky Filter & Sort Pill Bar */}
      <div className="sticky top-14 md:top-16 z-30 bg-surface/95 dark:bg-[#121518]/95 backdrop-blur-md border-b border-outline-variant/20 dark:border-white/10">
        <div className="max-w-7xl mx-auto px-4 md:px-6 py-2.5 flex items-center justify-between gap-4">
          <div className="flex overflow-x-auto no-scrollbar gap-2 py-0.5 flex-1">
            <button
              type="button"
              onClick={() => setShowSortSheet(true)}
              className={`flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-semibold shrink-0 border transition-colors whitespace-nowrap ${
                sortBy !== 'recommended'
                  ? 'bg-primary text-on-primary border-primary'
                  : 'bg-surface-container-lowest dark:bg-[#1b2025] border-outline-variant dark:border-white/15 text-on-surface dark:text-white hover:border-primary'
              }`}
            >
              <SlidersHorizontal className="w-3.5 h-3.5" />
              <span>Sort</span>
            </button>

            <button
              type="button"
              onClick={() => setShowPriceSheet(true)}
              className={`flex items-center gap-1 px-3.5 py-2 rounded-full text-xs font-semibold shrink-0 border transition-colors whitespace-nowrap ${
                priceBucket !== 'all'
                  ? 'bg-primary text-on-primary border-primary'
                  : 'bg-primary text-on-primary border-primary'
              }`}
            >
              <span>
                {priceBucket === 'all'
                  ? 'Price'
                  : priceBucket === 'under_6000'
                  ? `Under ${formatMoney(6000, currency)}`
                  : priceBucket === '6000_10000'
                  ? `${formatMoney(6000, currency)}–${formatMoney(10000, currency)}`
                  : `${formatMoney(10000, currency)}+`}
              </span>
              <ChevronDown className="w-3.5 h-3.5" />
            </button>

            <button
              type="button"
              onClick={() =>
                setMinRating((prev) => (prev === 0 ? 4.5 : prev === 4.5 ? 4.8 : 0))
              }
              className={`flex items-center gap-1 px-3.5 py-2 rounded-full text-xs font-semibold shrink-0 border transition-colors whitespace-nowrap ${
                minRating > 0
                  ? 'bg-primary text-on-primary border-primary'
                  : 'bg-surface-container-lowest dark:bg-[#1b2025] border-outline-variant dark:border-white/15 text-on-surface dark:text-white hover:border-primary'
              }`}
            >
              <span>
                {minRating > 0 ? `${minRating}+ Stars` : 'Star Rating'}
              </span>
              <Star className="w-3.5 h-3.5" />
            </button>

            <button
              type="button"
              onClick={() => setOnlyFreeCancel((v) => !v)}
              className={`flex items-center px-3.5 py-2 rounded-full text-xs font-semibold shrink-0 border transition-colors whitespace-nowrap ${
                onlyFreeCancel
                  ? 'bg-primary text-on-primary border-primary'
                  : 'bg-surface-container-lowest dark:bg-[#1b2025] border-outline-variant dark:border-white/15 text-on-surface dark:text-white hover:border-primary'
              }`}
            >
              Free Cancellation
            </button>

            <button
              type="button"
              onClick={() => setOnlyBreakfast((v) => !v)}
              className={`flex items-center px-3.5 py-2 rounded-full text-xs font-semibold shrink-0 border transition-colors whitespace-nowrap ${
                onlyBreakfast
                  ? 'bg-primary text-on-primary border-primary'
                  : 'bg-surface-container-lowest dark:bg-[#1b2025] border-outline-variant dark:border-white/15 text-on-surface dark:text-white hover:border-primary'
              }`}
            >
              Breakfast Included
            </button>
          </div>

          <div className="hidden md:flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={onOpenSearchEditor}
              className="text-xs font-semibold text-primary dark:text-inverse-primary hover:underline whitespace-nowrap"
            >
              Edit search ({searchCriteria.destination || 'All Cities'})
            </button>
            <button
              type="button"
              onClick={() => setShowMapView((v) => !v)}
              className="bg-inverse-surface text-inverse-on-surface px-4 py-2 rounded-full text-xs font-semibold flex items-center gap-1.5 hover:opacity-90 transition-opacity"
            >
              {showMapView ? (
                <>
                  <List className="w-3.5 h-3.5" />
                  List View
                </>
              ) : (
                <>
                  <MapIcon className="w-3.5 h-3.5 text-primary-fixed" />
                  Map View
                </>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Results Header Summary */}
      <div className="max-w-7xl mx-auto px-4 md:px-6 pt-4 pb-2 flex items-center justify-between">
        <p className="text-xs text-on-surface-variant dark:text-slate-400">
          Showing <span className="font-semibold tabular-nums">{filteredHotels.length}</span>{' '}
          stays{searchCriteria.destination ? ` near ${searchCriteria.destination}` : ''}
        </p>
        {hasActiveFilters && (
          <button
            type="button"
            onClick={resetFilters}
            className="text-xs font-semibold text-primary dark:text-inverse-primary hover:underline"
          >
            Reset filters
          </button>
        )}
      </div>

      {/* Main Feed or Map Explorer */}
      <main className="max-w-7xl mx-auto px-4 md:px-6 py-2">
        {filteredHotels.length === 0 ? (
          <div className="bg-surface-container-lowest dark:bg-[#1b2025] rounded-2xl p-8 text-center border border-outline-variant/25 space-y-3 max-w-md mx-auto my-8">
            <h3 className="font-display text-lg font-semibold">
              No properties match these filters
            </h3>
            <p className="text-sm text-on-surface-variant dark:text-slate-400">
              Try loosening your price bracket or amenity toggles to see more available stays.
            </p>
            <button
              type="button"
              onClick={resetFilters}
              className="bg-primary text-on-primary text-sm font-semibold px-5 py-2.5 rounded-xl hover:bg-primary-container transition-colors"
            >
              Clear All Filters
            </button>
          </div>
        ) : showMapView ? (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
            {/* Stylized Interactive Coastal & City Map */}
            <div className="lg:col-span-8 relative h-[420px] md:h-[540px] rounded-2xl overflow-hidden border border-outline-variant/40 dark:border-white/15 bg-[#e6eef7] dark:bg-[#1a2634] shadow-sm">
              {/* Subtle topographic coastal backdrop */}
              <div
                className="absolute inset-0 opacity-60 pointer-events-none"
                style={{
                  backgroundImage:
                    'radial-gradient(circle at 20% 25%, rgba(0, 117, 215, 0.14), transparent 45%), radial-gradient(circle at 80% 75%, rgba(0, 92, 171, 0.16), transparent 50%), linear-gradient(to right, rgba(0, 92, 171, 0.06) 1px, transparent 1px), linear-gradient(to bottom, rgba(0, 92, 171, 0.06) 1px, transparent 1px)',
                  backgroundSize: '100% 100%, 100% 100%, 40px 40px, 40px 40px',
                }}
              />
              <div className="absolute top-3 left-3 bg-surface-container-lowest/90 dark:bg-black/60 backdrop-blur-md px-3 py-1.5 rounded-lg text-xs font-semibold shadow-xs">
                Interactive Area Map · Tap a price pin
              </div>

              {filteredHotels.map((hotel) => {
                const isSelected = activeMapHotel?.id === hotel.id;
                return (
                  <button
                    key={hotel.id}
                    type="button"
                    onClick={() => setSelectedMapHotelId(hotel.id)}
                    style={{
                      left: `${hotel.coordinates.x}%`,
                      top: `${hotel.coordinates.y}%`,
                    }}
                    className={`absolute -translate-x-1/2 -translate-y-1/2 px-3 py-1.5 rounded-full text-xs font-bold tabular-nums shadow-md transition-transform ${
                      isSelected
                        ? 'bg-secondary text-on-secondary scale-110 z-20 ring-4 ring-secondary/25'
                        : 'bg-surface-container-lowest dark:bg-[#1f262e] text-on-surface dark:text-white hover:scale-105 z-10 border border-outline-variant/40'
                    }`}
                  >
                    {formatMoney(hotel.priceInr, currency)}
                  </button>
                );
              })}
            </div>

            {/* Selected Map Hotel Preview */}
            {activeMapHotel && (
              <div className="lg:col-span-4 bg-surface-container-lowest dark:bg-[#1b2025] rounded-2xl overflow-hidden shadow-md border border-outline-variant/25 dark:border-white/10">
                <div className="relative aspect-video w-full">
                  <HotelImage
                    src={activeMapHotel.image}
                    alt={activeMapHotel.name}
                    className="object-cover"
                  />
                  <div className="absolute bottom-3 left-3 bg-surface-container-lowest/90 backdrop-blur-md px-2.5 py-1 rounded-full flex items-center gap-1 shadow-xs">
                    <Star className="w-3.5 h-3.5 text-amber-500 fill-amber-500" />
                    <span className="text-xs font-bold text-on-surface tabular-nums">
                      {activeMapHotel.rating.toFixed(1)}/5 {activeMapHotel.ratingLabel}
                    </span>
                  </div>
                </div>
                <div className="p-4 space-y-3">
                  <div>
                    <h3 className="font-display text-lg font-semibold">
                      {activeMapHotel.name}
                    </h3>
                    <p className="text-xs text-on-surface-variant dark:text-slate-400 flex items-center gap-1 mt-0.5">
                      <MapPin className="w-3.5 h-3.5 text-primary" />
                      {activeMapHotel.locationLabel} · {activeMapHotel.distanceLabel}
                    </p>
                  </div>
                  <div className="flex items-center justify-between pt-2 border-t border-outline-variant/20 dark:border-white/10">
                    <div>
                      <span className="font-display text-xl font-bold text-primary dark:text-inverse-primary tabular-nums">
                        {formatMoney(activeMapHotel.priceInr, currency)}
                      </span>
                      <span className="text-xs text-on-surface-variant dark:text-slate-400">
                        {' '}
                        / night
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => onSelectHotel(activeMapHotel.id)}
                      className="bg-primary hover:bg-primary-container text-on-primary text-xs font-semibold px-4 py-2.5 rounded-lg"
                    >
                      View Rooms
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6">
            {filteredHotels.map((hotel) => {
              const isSaved = savedHotelIds.includes(hotel.id);
              const savings =
                hotel.originalPriceInr && hotel.originalPriceInr > hotel.priceInr
                  ? hotel.originalPriceInr - hotel.priceInr
                  : null;

              return (
                <article
                  key={hotel.id}
                  className="bg-surface-container-lowest dark:bg-[#1b2025] rounded-xl overflow-hidden shadow-sm hover:shadow-md border border-outline-variant/25 dark:border-white/10 flex flex-col transition-shadow"
                >
                  {/* 16:9 Image Container */}
                  <div
                    onClick={() => onSelectHotel(hotel.id)}
                    className="relative w-full aspect-video bg-surface-container cursor-pointer overflow-hidden"
                  >
                    <HotelImage
                      src={hotel.image}
                      alt={hotel.name}
                      className="object-cover hover:scale-105 transition-transform duration-300"
                    />
                    <button
                      type="button"
                      aria-label={
                        isSaved ? 'Remove from wishlist' : 'Save to wishlist'
                      }
                      onClick={(e) => {
                        e.stopPropagation();
                        onToggleSave(hotel.id);
                      }}
                      className={`absolute top-3 right-3 w-10 h-10 bg-inverse-surface/45 backdrop-blur-md rounded-full flex items-center justify-center transition-colors ${
                        isSaved ? 'text-secondary-container' : 'text-white'
                      }`}
                    >
                      <Heart
                        className={`w-5 h-5 ${isSaved ? 'fill-current' : ''}`}
                      />
                    </button>

                    <div className="absolute bottom-3 left-3 bg-surface-container-lowest/90 backdrop-blur-md px-2.5 py-1 rounded-full flex items-center gap-1 shadow-xs">
                      <Star className="w-3.5 h-3.5 text-amber-500 fill-amber-500" />
                      <span className="text-on-surface text-xs font-bold tabular-nums">
                        {hotel.rating.toFixed(1)}/5 {hotel.ratingLabel}
                      </span>
                    </div>

                    {hotel.dealBadge && (
                      <div className="absolute top-3 left-3 bg-secondary-container text-on-secondary-container px-2.5 py-0.5 rounded-full text-xs font-bold shadow-xs">
                        {hotel.dealBadge}
                      </div>
                    )}
                  </div>

                  {/* Card Content */}
                  <div className="p-4 flex-1 flex flex-col justify-between space-y-3">
                    <div className="space-y-2.5">
                      <div>
                        <h2
                          onClick={() => onSelectHotel(hotel.id)}
                          className="font-display text-lg font-semibold text-on-surface dark:text-white cursor-pointer hover:text-primary"
                        >
                          {hotel.name}
                        </h2>
                        <p className="text-xs text-on-surface-variant dark:text-slate-400 flex items-center mt-0.5">
                          <MapPin className="w-3.5 h-3.5 mr-1 text-primary shrink-0" />
                          <span>
                            {hotel.locationLabel} · {hotel.distanceLabel}
                          </span>
                        </p>
                      </div>

                      {/* Compact Amenity Tags */}
                      <div className="flex flex-wrap gap-1.5">
                        {hotel.amenities.slice(0, 3).map((amenity) => (
                          <span
                            key={amenity}
                            className="bg-surface-container dark:bg-white/10 px-2.5 py-1 rounded-md text-xs text-on-surface-variant dark:text-slate-300"
                          >
                            {amenity}
                          </span>
                        ))}
                      </div>
                    </div>

                    {/* Pricing & Action Row */}
                    <div className="flex items-end justify-between pt-3 border-t border-outline-variant/20 dark:border-white/10">
                      <div>
                        {hotel.originalPriceInr && (
                          <div className="flex items-center gap-2">
                            <span className="text-xs text-on-surface-variant dark:text-slate-400 line-through tabular-nums">
                              {formatMoney(hotel.originalPriceInr, currency)}
                            </span>
                            {savings && (
                              <span className="bg-error-container text-on-error-container text-[11px] px-1.5 py-0.5 rounded font-bold tabular-nums">
                                Save {formatMoney(savings, currency)}
                              </span>
                            )}
                          </div>
                        )}
                        <div className="flex items-baseline gap-1">
                          <span className="font-display text-2xl font-bold text-primary dark:text-inverse-primary tabular-nums">
                            {formatMoney(hotel.priceInr, currency)}
                          </span>
                          <span className="text-xs text-on-surface-variant dark:text-slate-400">
                            / night
                          </span>
                        </div>
                        <span className="text-[11px] text-outline block">
                          Includes taxes &amp; fees
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => onSelectHotel(hotel.id)}
                        className="bg-primary hover:bg-primary-container text-on-primary px-4 py-2.5 rounded-lg text-sm font-semibold transition-colors shadow-xs active:scale-[0.98]"
                      >
                        View Rooms
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </main>

      {/* Mobile Floating "Map View" Pill Button */}
      <div className="md:hidden fixed bottom-20 left-0 right-0 flex justify-center z-30 pointer-events-none">
        <button
          type="button"
          onClick={() => setShowMapView((v) => !v)}
          className="pointer-events-auto bg-inverse-surface text-inverse-on-surface px-6 py-3 rounded-full shadow-lg flex items-center gap-2 text-sm font-semibold hover:bg-inverse-surface/90 transition-transform active:scale-95 border border-outline-variant/25"
        >
          {showMapView ? (
            <>
              <List className="w-4 h-4 text-primary-fixed" />
              <span>List View</span>
            </>
          ) : (
            <>
              <MapIcon className="w-4 h-4 text-primary-fixed" />
              <span>Map View</span>
            </>
          )}
        </button>
      </div>

      {/* Sort Bottom Sheet / Modal */}
      {showSortSheet && (
        <div
          className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-end md:items-center justify-center p-0 md:p-4"
          onClick={() => setShowSortSheet(false)}
        >
          <div
            className="w-full md:max-w-sm bg-surface-container-lowest dark:bg-[#1e2328] rounded-t-3xl md:rounded-2xl p-5 space-y-3 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="w-10 h-1.5 bg-outline-variant/50 rounded-full mx-auto md:hidden" />
            <div className="flex items-center justify-between">
              <h3 className="font-display text-lg font-bold">Sort Stays</h3>
              <button
                type="button"
                onClick={() => setShowSortSheet(false)}
                className="w-9 h-9 rounded-full flex items-center justify-center hover:bg-surface-container dark:hover:bg-white/10"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            {(
              [
                { id: 'recommended', label: 'Recommended for You' },
                { id: 'price_asc', label: 'Price: Low to High' },
                { id: 'price_desc', label: 'Price: High to Low' },
                { id: 'rating_desc', label: 'Guest Rating: Highest First' },
              ] as const
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => {
                  setSortBy(opt.id);
                  setShowSortSheet(false);
                }}
                className={`w-full text-left px-4 py-3 rounded-xl text-sm font-semibold transition-colors ${
                  sortBy === opt.id
                    ? 'bg-primary text-on-primary'
                    : 'bg-surface-container-low dark:bg-white/5 hover:bg-surface-container'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Price Filter Sheet / Modal */}
      {showPriceSheet && (
        <div
          className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-end md:items-center justify-center p-0 md:p-4"
          onClick={() => setShowPriceSheet(false)}
        >
          <div
            className="w-full md:max-w-sm bg-surface-container-lowest dark:bg-[#1e2328] rounded-t-3xl md:rounded-2xl p-5 space-y-3 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="w-10 h-1.5 bg-outline-variant/50 rounded-full mx-auto md:hidden" />
            <div className="flex items-center justify-between">
              <h3 className="font-display text-lg font-bold">
                Nightly Price Range
              </h3>
              <button
                type="button"
                onClick={() => setShowPriceSheet(false)}
                className="w-9 h-9 rounded-full flex items-center justify-center hover:bg-surface-container dark:hover:bg-white/10"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            {(
              [
                { id: 'all', label: 'Any Price' },
                {
                  id: 'under_6000',
                  label: `Under ${formatMoney(6000, currency)}`,
                },
                {
                  id: '6000_10000',
                  label: `${formatMoney(6000, currency)} – ${formatMoney(10000, currency)}`,
                },
                {
                  id: 'over_10000',
                  label: `${formatMoney(10000, currency)}+`,
                },
              ] as const
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => {
                  setPriceBucket(opt.id);
                  setShowPriceSheet(false);
                }}
                className={`w-full text-left px-4 py-3 rounded-xl text-sm font-semibold transition-colors ${
                  priceBucket === opt.id
                    ? 'bg-primary text-on-primary'
                    : 'bg-surface-container-low dark:bg-white/5 hover:bg-surface-container'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
