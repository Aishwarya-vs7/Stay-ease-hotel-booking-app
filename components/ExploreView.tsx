'use client';

import React, { useState } from 'react';
import {
  CalendarDays,
  Check,
  Copy,
  CreditCard,
  Heart,
  MapPin,
  Minus,
  Plus,
  Search,
  Ticket,
  Users,
  X,
} from 'lucide-react';
import {
  CurrencyCode,
  DestinationItem,
  Hotel,
  PromoOffer,
  SearchCriteria,
} from '@/lib/types';
import { formatDateRangeShort, formatMoney } from '@/lib/currency';
import HotelImage from './HotelImage';

interface ExploreViewProps {
  searchCriteria: SearchCriteria;
  onUpdateSearch: (next: SearchCriteria) => void;
  onExecuteSearch: (destinationOverride?: string) => void;
  promos: PromoOffer[];
  destinations: DestinationItem[];
  hotels: Hotel[];
  savedHotelIds: string[];
  onToggleSave: (hotelId: string) => void;
  onSelectHotel: (hotelId: string) => void;
  currency: CurrencyCode;
  onCopyPromo: (code: string) => void;
  copiedPromoCode: string | null;
}

const SUGGESTED_CITIES = [
  'Goa, India',
  'Jaipur, India',
  'Munnar, India',
  'Manali, India',
  'Dubai, UAE',
  'Santa Monica, CA',
  'Miami, Florida',
];

export default function ExploreView({
  searchCriteria,
  onUpdateSearch,
  onExecuteSearch,
  promos,
  destinations,
  hotels,
  savedHotelIds,
  onToggleSave,
  onSelectHotel,
  currency,
  onCopyPromo,
  copiedPromoCode,
}: ExploreViewProps) {
  const [showDestSuggestions, setShowDestSuggestions] = useState(false);
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [showGuestPicker, setShowGuestPicker] = useState(false);

  const trendingHotels = hotels.slice(0, 6);

  const filteredSuggestions = SUGGESTED_CITIES.filter((c) =>
    c.toLowerCase().includes(searchCriteria.destination.toLowerCase())
  );

  return (
    <main className="max-w-7xl mx-auto px-4 md:px-6 py-4 md:py-8 space-y-7 pb-24 md:pb-12">
      {/* Search Card Hero Section */}
      <section className="md:grid md:grid-cols-12 md:gap-8 md:items-stretch">
        <div className="md:col-span-5 bg-surface-container-lowest dark:bg-[#1b2025] rounded-2xl shadow-md p-4 md:p-6 space-y-4 border border-outline-variant/25 dark:border-white/10">
          <div className="hidden md:block space-y-1 pb-1">
            <h1 className="font-display text-2xl font-bold text-on-surface dark:text-white tracking-tight text-balance">
              Find your next coastal or heritage stay
            </h1>
            <p className="text-sm text-on-surface-variant dark:text-slate-300">
              Instant member rates across curated resorts and boutique villas.
            </p>
          </div>

          {/* Destination Input */}
          <div className="relative">
            <div className="flex items-center gap-3 p-3 bg-surface-container-low dark:bg-white/5 rounded-xl border border-outline-variant/40 dark:border-white/10 focus-within:border-primary">
              <MapPin className="w-5 h-5 text-primary dark:text-inverse-primary shrink-0" />
              <div className="flex-1 min-w-0">
                <label
                  htmlFor="search-dest"
                  className="block text-xs text-on-surface-variant dark:text-slate-400"
                >
                  Where to?
                </label>
                <input
                  id="search-dest"
                  type="text"
                  value={searchCriteria.destination}
                  onFocus={() => setShowDestSuggestions(true)}
                  onChange={(e) => {
                    onUpdateSearch({
                      ...searchCriteria,
                      destination: e.target.value,
                    });
                    setShowDestSuggestions(true);
                  }}
                  placeholder="City, beach, or hotel"
                  className="w-full bg-transparent font-display font-semibold text-base text-on-surface dark:text-white border-none p-0 focus:outline-none focus:ring-0"
                />
              </div>
              {searchCriteria.destination && (
                <button
                  type="button"
                  aria-label="Clear destination"
                  onClick={() =>
                    onUpdateSearch({ ...searchCriteria, destination: '' })
                  }
                  className="w-8 h-8 rounded-full flex items-center justify-center hover:bg-surface-container dark:hover:bg-white/10"
                >
                  <X className="w-4 h-4 text-outline" />
                </button>
              )}
            </div>

            {showDestSuggestions && (
              <div className="absolute left-0 right-0 top-full mt-1.5 z-30 bg-surface-container-lowest dark:bg-[#22282f] rounded-xl shadow-xl border border-outline-variant/30 dark:border-white/10 p-2 space-y-1">
                {(filteredSuggestions.length > 0
                  ? filteredSuggestions
                  : SUGGESTED_CITIES
                ).map((city) => (
                  <button
                    key={city}
                    type="button"
                    onClick={() => {
                      onUpdateSearch({ ...searchCriteria, destination: city });
                      setShowDestSuggestions(false);
                    }}
                    className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-left text-sm hover:bg-surface-container-low dark:hover:bg-white/10 transition-colors"
                  >
                    <MapPin className="w-4 h-4 text-primary shrink-0" />
                    <span className="font-medium">{city}</span>
                  </button>
                ))}
                <button
                  type="button"
                  onClick={() => {
                    onUpdateSearch({ ...searchCriteria, destination: '' });
                    setShowDestSuggestions(false);
                  }}
                  className="w-full text-left px-3 py-1.5 text-xs font-semibold text-primary dark:text-inverse-primary hover:underline"
                >
                  Explore all destinations
                </button>
              </div>
            )}
          </div>

          {/* Check-in / Check-out & Guests Side-by-Side */}
          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => setShowDatePicker(true)}
              className="flex items-center gap-2.5 p-3 bg-surface-container-low dark:bg-white/5 rounded-xl border border-outline-variant/40 dark:border-white/10 text-left hover:border-primary transition-colors min-h-[56px]"
            >
              <CalendarDays className="w-5 h-5 text-primary dark:text-inverse-primary shrink-0" />
              <div className="min-w-0">
                <span className="block text-xs text-on-surface-variant dark:text-slate-400">
                  Check-in - Out
                </span>
                <span className="text-xs font-semibold text-on-surface dark:text-white tabular-nums truncate block">
                  {formatDateRangeShort(
                    searchCriteria.checkIn,
                    searchCriteria.checkOut
                  )}
                </span>
              </div>
            </button>

            <button
              type="button"
              onClick={() => setShowGuestPicker(true)}
              className="flex items-center gap-2.5 p-3 bg-surface-container-low dark:bg-white/5 rounded-xl border border-outline-variant/40 dark:border-white/10 text-left hover:border-primary transition-colors min-h-[56px]"
            >
              <Users className="w-5 h-5 text-primary dark:text-inverse-primary shrink-0" />
              <div className="min-w-0">
                <span className="block text-xs text-on-surface-variant dark:text-slate-400">
                  Guests &amp; Room
                </span>
                <span className="text-xs font-semibold text-on-surface dark:text-white tabular-nums truncate block">
                  {searchCriteria.adults + searchCriteria.children} Guests ·{' '}
                  {searchCriteria.rooms}{' '}
                  {searchCriteria.rooms === 1 ? 'Room' : 'Rooms'}
                </span>
              </div>
            </button>
          </div>

          {/* Search CTA */}
          <button
            type="button"
            onClick={() => onExecuteSearch()}
            className="w-full bg-primary hover:bg-primary-container text-on-primary font-semibold text-sm py-3.5 px-4 rounded-xl flex items-center justify-center gap-2 shadow-md transition-all active:scale-[0.98]"
          >
            <Search className="w-4 h-4" />
            <span>SEARCH HOTELS</span>
          </button>
        </div>

        {/* Desktop Featured Hero Showcase */}
        <div className="hidden md:block md:col-span-7 relative rounded-2xl overflow-hidden shadow-md min-h-[300px] border border-outline-variant/20">
          <HotelImage
            src={hotels[0].image}
            alt={hotels[0].name}
            priority
            sizes="(min-width: 768px) 58vw, 100vw"
            className="object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent" />
          <div className="absolute bottom-6 left-6 right-6 flex items-end justify-between gap-4 text-white">
            <div className="space-y-1.5 max-w-lg">
              <span className="text-xs font-semibold text-primary-fixed">
                Featured Coastal Stay · {hotels[0].locationLabel}
              </span>
              <h2 className="font-display text-3xl font-bold leading-tight">
                {hotels[0].name}
              </h2>
              <p className="text-sm text-white/85 line-clamp-2">
                {hotels[0].description}
              </p>
            </div>
            <button
              type="button"
              onClick={() => onSelectHotel(hotels[0].id)}
              className="bg-white text-on-surface hover:bg-primary-fixed font-semibold text-sm px-5 py-3 rounded-xl shrink-0 transition-colors shadow-lg"
            >
              From {formatMoney(hotels[0].priceInr, currency)} / night
            </button>
          </div>
        </div>
      </section>

      {/* Horizontal Swipeable Promo Banner Strip */}
      <section className="space-y-3">
        <div className="flex justify-between items-center">
          <h2 className="font-display text-xl font-semibold text-on-surface dark:text-white">
            Super Offers &amp; Bank Discounts
          </h2>
          <span className="text-xs font-semibold text-primary dark:text-inverse-primary">
            Swipe
          </span>
        </div>
        <div className="flex md:grid md:grid-cols-3 gap-4 overflow-x-auto pb-2 no-scrollbar scroll-smooth">
          {promos.map((promo) => {
            const isCopied = copiedPromoCode === promo.code;
            const gradient =
              promo.theme === 'primary'
                ? 'from-primary to-primary-container text-on-primary'
                : promo.theme === 'secondary'
                ? 'from-secondary-container to-secondary text-on-secondary'
                : 'from-tertiary to-tertiary-container text-on-tertiary';
            const Icon = promo.theme === 'secondary' ? CreditCard : Ticket;
            const badgeStyle =
              promo.theme === 'primary'
                ? 'bg-secondary text-on-secondary'
                : 'bg-white text-secondary';

            return (
              <div
                key={promo.id}
                className={`min-w-[280px] md:min-w-0 bg-gradient-to-br ${gradient} p-4 rounded-xl relative overflow-hidden shadow-md shrink-0 flex flex-col justify-between`}
              >
                <div className="absolute -right-4 -bottom-4 opacity-10 pointer-events-none">
                  <Icon className="w-24 h-24" />
                </div>
                <div>
                  <span
                    className={`${badgeStyle} text-xs px-2.5 py-0.5 rounded-full inline-block mb-2 font-semibold`}
                  >
                    {promo.badge}
                  </span>
                  <h3 className="font-display text-base font-semibold mb-1">
                    {promo.title}
                  </h3>
                  <p className="text-xs opacity-90 mb-3">{promo.description}</p>
                </div>
                <div className="flex items-center justify-between bg-white/15 backdrop-blur-md px-3 py-1.5 rounded-lg border border-white/25 relative z-10">
                  <span className="font-semibold tracking-wider text-sm">
                    {promo.code}
                  </span>
                  <button
                    type="button"
                    onClick={() => onCopyPromo(promo.code)}
                    className="text-xs bg-white text-primary font-semibold px-2.5 py-1 rounded flex items-center gap-1 hover:bg-primary-fixed transition-colors"
                  >
                    {isCopied ? (
                      <>
                        <Check className="w-3.5 h-3.5" />
                        Copied
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" />
                        Copy
                      </>
                    )}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Top Destinations Horizontal Row */}
      <section className="space-y-3">
        <div className="flex justify-between items-center">
          <h2 className="font-display text-xl font-semibold text-on-surface dark:text-white">
            Top Destinations
          </h2>
          <button
            type="button"
            onClick={() => onExecuteSearch('')}
            className="text-xs font-semibold text-primary dark:text-inverse-primary hover:underline"
          >
            See all
          </button>
        </div>
        <div className="flex md:grid md:grid-cols-5 gap-4 overflow-x-auto pb-2 no-scrollbar">
          {destinations.map((dest) => (
            <button
              key={dest.id}
              type="button"
              onClick={() => onExecuteSearch(dest.name)}
              className="flex flex-col items-center gap-2 shrink-0 group text-center focus-visible:outline-2 focus-visible:outline-primary rounded-xl p-1"
            >
              <div className="relative w-20 h-20 md:w-24 md:h-24 rounded-full overflow-hidden shadow-md border-2 border-surface-container-high dark:border-white/15 group-hover:border-primary transition-all">
                <HotelImage
                  src={dest.image}
                  alt={dest.name}
                  sizes="96px"
                  className="object-cover group-hover:scale-105 transition-transform duration-300"
                />
              </div>
              <div>
                <span className="block text-sm font-semibold text-on-surface dark:text-white">
                  {dest.name}
                </span>
                <span className="block text-xs text-on-surface-variant dark:text-slate-400 tabular-nums">
                  From {formatMoney(dest.startingPriceInr, currency)}
                </span>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* Trending Stays Near You */}
      <section className="space-y-4">
        <div className="flex justify-between items-center">
          <h2 className="font-display text-xl font-semibold text-on-surface dark:text-white">
            Trending Stays Near You
          </h2>
          <span className="text-xs text-on-surface-variant dark:text-slate-400 tabular-nums">
            {hotels.length} curated properties
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6">
          {trendingHotels.map((hotel) => {
            const isSaved = savedHotelIds.includes(hotel.id);
            return (
              <article
                key={hotel.id}
                className="bg-surface-container-lowest dark:bg-[#1b2025] rounded-xl overflow-hidden shadow-sm hover:shadow-md border border-outline-variant/25 dark:border-white/10 transition-shadow flex flex-col"
              >
                <div
                  onClick={() => onSelectHotel(hotel.id)}
                  className="relative h-48 w-full cursor-pointer overflow-hidden bg-surface-container"
                >
                  <HotelImage
                    src={hotel.image}
                    alt={hotel.name}
                    className="object-cover hover:scale-105 transition-transform duration-300"
                  />
                  {hotel.dealBadge && (
                    <div className="absolute top-3 left-3 bg-secondary text-on-secondary text-xs px-2.5 py-1 rounded-full font-semibold shadow">
                      {hotel.dealBadge}
                    </div>
                  )}
                  <button
                    type="button"
                    aria-label={
                      isSaved ? `Remove ${hotel.name} from saved` : `Save ${hotel.name}`
                    }
                    onClick={(e) => {
                      e.stopPropagation();
                      onToggleSave(hotel.id);
                    }}
                    className={`absolute top-3 right-3 w-10 h-10 bg-white/85 dark:bg-black/60 backdrop-blur-md rounded-full flex items-center justify-center shadow transition-colors ${
                      isSaved ? 'text-secondary' : 'text-on-surface dark:text-white'
                    }`}
                  >
                    <Heart
                      className={`w-5 h-5 ${isSaved ? 'fill-current' : ''}`}
                    />
                  </button>
                </div>

                <div className="p-4 flex-1 flex flex-col justify-between space-y-3">
                  <div className="flex justify-between items-start gap-2">
                    <div className="min-w-0">
                      <h3
                        onClick={() => onSelectHotel(hotel.id)}
                        className="font-display font-semibold text-base text-on-surface dark:text-white truncate cursor-pointer hover:text-primary"
                      >
                        {hotel.name}
                      </h3>
                      <p className="text-xs text-on-surface-variant dark:text-slate-400 flex items-center gap-1 mt-0.5 truncate">
                        <MapPin className="w-3.5 h-3.5 text-primary shrink-0" />
                        <span className="truncate">
                          {hotel.locationLabel} · {hotel.distanceLabel}
                        </span>
                      </p>
                    </div>
                    <div className="text-right shrink-0">
                      <span className="bg-primary-fixed text-on-primary-fixed text-xs font-semibold px-2 py-0.5 rounded tabular-nums">
                        {hotel.rating.toFixed(1)}
                      </span>
                      <span className="block text-[11px] text-on-surface-variant dark:text-slate-400 mt-0.5 tabular-nums">
                        ({hotel.reviewCount.toLocaleString()} reviews)
                      </span>
                    </div>
                  </div>

                  <div className="pt-2.5 border-t border-outline-variant/20 dark:border-white/10 flex justify-between items-center gap-2">
                    <div>
                      <div className="flex items-baseline gap-1.5">
                        <span className="font-display text-lg font-bold text-primary dark:text-inverse-primary tabular-nums">
                          {formatMoney(hotel.priceInr, currency)}
                        </span>
                        {hotel.originalPriceInr && (
                          <span className="text-xs text-on-surface-variant dark:text-slate-400 line-through tabular-nums">
                            {formatMoney(hotel.originalPriceInr, currency)}
                          </span>
                        )}
                      </div>
                      <span className="block text-[11px] text-on-surface-variant dark:text-slate-400 tabular-nums">
                        + {formatMoney(hotel.taxesInr, currency)} taxes · per night
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => onSelectHotel(hotel.id)}
                      className="bg-primary hover:bg-primary-container text-on-primary text-xs font-semibold px-4 py-2.5 rounded-lg transition-colors whitespace-nowrap shrink-0"
                    >
                      Book Now
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* Date Picker Modal */}
      {showDatePicker && (
        <div
          className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-end md:items-center justify-center p-0 md:p-4"
          onClick={() => setShowDatePicker(false)}
        >
          <div
            className="w-full md:max-w-md bg-surface-container-lowest dark:bg-[#1e2328] rounded-t-3xl md:rounded-2xl p-5 space-y-4 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="w-10 h-1.5 bg-outline-variant/50 rounded-full mx-auto md:hidden" />
            <div className="flex items-center justify-between">
              <h3 className="font-display text-lg font-bold">Select Stay Dates</h3>
              <button
                type="button"
                onClick={() => setShowDatePicker(false)}
                className="w-9 h-9 rounded-full flex items-center justify-center hover:bg-surface-container dark:hover:bg-white/10"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs text-on-surface-variant dark:text-slate-400 mb-1">
                  Check-in Date
                </label>
                <input
                  type="date"
                  value={searchCriteria.checkIn}
                  onChange={(e) =>
                    onUpdateSearch({
                      ...searchCriteria,
                      checkIn: e.target.value,
                    })
                  }
                  className="w-full rounded-xl border border-outline-variant bg-surface dark:bg-white/5 px-3 py-2.5 text-sm font-medium"
                />
              </div>
              <div>
                <label className="block text-xs text-on-surface-variant dark:text-slate-400 mb-1">
                  Check-out Date
                </label>
                <input
                  type="date"
                  value={searchCriteria.checkOut}
                  min={searchCriteria.checkIn}
                  onChange={(e) =>
                    onUpdateSearch({
                      ...searchCriteria,
                      checkOut: e.target.value,
                    })
                  }
                  className="w-full rounded-xl border border-outline-variant bg-surface dark:bg-white/5 px-3 py-2.5 text-sm font-medium"
                />
              </div>
            </div>
            <button
              type="button"
              onClick={() => setShowDatePicker(false)}
              className="w-full bg-primary text-on-primary font-semibold py-3 rounded-xl hover:bg-primary-container transition-colors"
            >
              Confirm Dates
            </button>
          </div>
        </div>
      )}

      {/* Guests & Rooms Stepper Modal */}
      {showGuestPicker && (
        <div
          className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-end md:items-center justify-center p-0 md:p-4"
          onClick={() => setShowGuestPicker(false)}
        >
          <div
            className="w-full md:max-w-md bg-surface-container-lowest dark:bg-[#1e2328] rounded-t-3xl md:rounded-2xl p-5 space-y-4 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="w-10 h-1.5 bg-outline-variant/50 rounded-full mx-auto md:hidden" />
            <div className="flex items-center justify-between">
              <h3 className="font-display text-lg font-bold">
                Guests &amp; Rooms
              </h3>
              <button
                type="button"
                onClick={() => setShowGuestPicker(false)}
                className="w-9 h-9 rounded-full flex items-center justify-center hover:bg-surface-container dark:hover:bg-white/10"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {[
              {
                label: 'Adults',
                sub: 'Ages 13 or above',
                key: 'adults' as const,
                min: 1,
                max: 8,
              },
              {
                label: 'Children',
                sub: 'Ages 0–12',
                key: 'children' as const,
                min: 0,
                max: 6,
              },
              {
                label: 'Rooms',
                sub: 'Separate suites or rooms',
                key: 'rooms' as const,
                min: 1,
                max: 5,
              },
            ].map((row) => (
              <div
                key={row.key}
                className="flex items-center justify-between py-2 border-b border-outline-variant/20 dark:border-white/10 last:border-b-0"
              >
                <div>
                  <span className="block font-semibold text-sm">{row.label}</span>
                  <span className="text-xs text-on-surface-variant dark:text-slate-400">
                    {row.sub}
                  </span>
                </div>
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    aria-label={`Decrease ${row.label}`}
                    onClick={() =>
                      onUpdateSearch({
                        ...searchCriteria,
                        [row.key]: Math.max(row.min, searchCriteria[row.key] - 1),
                      })
                    }
                    className="w-10 h-10 rounded-full border border-outline-variant flex items-center justify-center hover:border-primary"
                  >
                    <Minus className="w-4 h-4" />
                  </button>
                  <span className="w-6 text-center font-semibold tabular-nums">
                    {searchCriteria[row.key]}
                  </span>
                  <button
                    type="button"
                    aria-label={`Increase ${row.label}`}
                    onClick={() =>
                      onUpdateSearch({
                        ...searchCriteria,
                        [row.key]: Math.min(row.max, searchCriteria[row.key] + 1),
                      })
                    }
                    className="w-10 h-10 rounded-full border border-outline-variant flex items-center justify-center hover:border-primary"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}

            <button
              type="button"
              onClick={() => setShowGuestPicker(false)}
              className="w-full bg-primary text-on-primary font-semibold py-3 rounded-xl hover:bg-primary-container transition-colors"
            >
              Apply
            </button>
          </div>
        </div>
      )}
    </main>
  );
}
