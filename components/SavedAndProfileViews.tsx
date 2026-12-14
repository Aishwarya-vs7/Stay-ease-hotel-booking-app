'use client';

import React from 'react';
import {
  ChevronRight,
  CreditCard,
  Heart,
  Luggage,
  MapPin,
  Moon,
  ShieldCheck,
  Star,
  Sun,
  User,
} from 'lucide-react';
import {
  BookingRecord,
  CurrencyCode,
  GuestDetails,
  Hotel,
} from '@/lib/types';
import { formatMoney } from '@/lib/currency';
import HotelImage from './HotelImage';

interface SavedViewProps {
  savedHotels: Hotel[];
  currency: CurrencyCode;
  onToggleSave: (hotelId: string) => void;
  onSelectHotel: (hotelId: string) => void;
  onExploreHotels: () => void;
}

export function SavedView({
  savedHotels,
  currency,
  onToggleSave,
  onSelectHotel,
  onExploreHotels,
}: SavedViewProps) {
  return (
    <main className="max-w-7xl mx-auto px-4 md:px-6 py-6 space-y-5 pb-28 md:pb-12">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold text-on-surface dark:text-white">
            Saved Stays
          </h1>
          <p className="text-xs text-on-surface-variant dark:text-slate-400">
            Shortlisted resorts and heritage villas for your next trip
          </p>
        </div>
        <span className="text-xs font-semibold text-on-surface-variant dark:text-slate-400 tabular-nums">
          {savedHotels.length} {savedHotels.length === 1 ? 'Property' : 'Properties'}
        </span>
      </div>

      {savedHotels.length === 0 ? (
        <div className="bg-surface-container-lowest dark:bg-[#1b2025] rounded-2xl p-8 text-center border border-outline-variant/25 dark:border-white/10 space-y-3 max-w-md mx-auto">
          <Heart className="w-10 h-10 text-outline mx-auto" />
          <h3 className="font-display text-base font-semibold">
            No saved properties yet
          </h3>
          <p className="text-xs text-on-surface-variant dark:text-slate-400">
            Tap the heart icon on any hotel card to compare rates and rooms later.
          </p>
          <button
            type="button"
            onClick={onExploreHotels}
            className="bg-primary text-on-primary text-xs font-semibold px-5 py-2.5 rounded-xl hover:bg-primary-container transition-colors"
          >
            Discover Stays
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6">
          {savedHotels.map((hotel) => (
            <article
              key={hotel.id}
              className="bg-surface-container-lowest dark:bg-[#1b2025] rounded-xl overflow-hidden shadow-sm border border-outline-variant/25 dark:border-white/10 flex flex-col"
            >
              <div
                onClick={() => onSelectHotel(hotel.id)}
                className="relative h-48 w-full cursor-pointer"
              >
                <HotelImage
                  src={hotel.image}
                  alt={hotel.name}
                  className="object-cover"
                />
                <button
                  type="button"
                  aria-label={`Remove ${hotel.name} from saved`}
                  onClick={(e) => {
                    e.stopPropagation();
                    onToggleSave(hotel.id);
                  }}
                  className="absolute top-3 right-3 w-10 h-10 bg-white/85 dark:bg-black/60 backdrop-blur-md rounded-full flex items-center justify-center text-secondary shadow"
                >
                  <Heart className="w-5 h-5 fill-current" />
                </button>
              </div>
              <div className="p-4 space-y-3">
                <div className="flex justify-between items-start gap-2">
                  <div className="min-w-0">
                    <h2
                      onClick={() => onSelectHotel(hotel.id)}
                      className="font-display text-base font-semibold truncate cursor-pointer hover:text-primary"
                    >
                      {hotel.name}
                    </h2>
                    <p className="text-xs text-on-surface-variant dark:text-slate-400 flex items-center gap-1 mt-0.5">
                      <MapPin className="w-3.5 h-3.5 text-primary shrink-0" />
                      <span className="truncate">{hotel.locationLabel}</span>
                    </p>
                  </div>
                  <span className="bg-primary-fixed text-on-primary-fixed text-xs font-semibold px-2 py-0.5 rounded flex items-center gap-1 tabular-nums">
                    <Star className="w-3 h-3 fill-current" />
                    {hotel.rating.toFixed(1)}
                  </span>
                </div>

                <div className="pt-2.5 border-t border-outline-variant/20 dark:border-white/10 flex items-center justify-between">
                  <div>
                    <span className="font-display text-lg font-bold text-primary dark:text-inverse-primary tabular-nums">
                      {formatMoney(hotel.priceInr, currency)}
                    </span>
                    <span className="text-xs text-on-surface-variant dark:text-slate-400">
                      {' '}
                      / night
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => onSelectHotel(hotel.id)}
                    className="bg-primary hover:bg-primary-container text-on-primary text-xs font-semibold px-4 py-2.5 rounded-lg"
                  >
                    View Rooms
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </main>
  );
}

interface ProfileViewProps {
  guestDetails: GuestDetails;
  bookings: BookingRecord[];
  savedCount: number;
  currency: CurrencyCode;
  onToggleCurrency: () => void;
  isDark: boolean;
  onToggleDark: () => void;
  recentSearches: string[];
  onRunRecentSearch: (dest: string) => void;
  onOpenTrips: () => void;
  onOpenSaved: () => void;
}

export function ProfileView({
  guestDetails,
  bookings,
  savedCount,
  currency,
  onToggleCurrency,
  isDark,
  onToggleDark,
  recentSearches,
  onRunRecentSearch,
  onOpenTrips,
  onOpenSaved,
}: ProfileViewProps) {
  const upcomingCount = bookings.filter((b) => b.status === 'upcoming').length;

  return (
    <main className="max-w-3xl mx-auto px-4 md:px-6 py-6 space-y-5 pb-28 md:pb-12">
      {/* Traveler Header Card */}
      <section className="bg-surface-container-lowest dark:bg-[#1b2025] rounded-2xl p-5 shadow-xs border border-outline-variant/25 dark:border-white/10 flex items-center gap-4">
        <div className="w-16 h-16 rounded-full bg-primary-fixed text-on-primary-fixed flex items-center justify-center shrink-0">
          <User className="w-8 h-8" />
        </div>
        <div className="min-w-0 flex-1">
          <h1 className="font-display text-xl font-bold text-on-surface dark:text-white truncate">
            {guestDetails.title} {guestDetails.fullName}
          </h1>
          <p className="text-xs text-on-surface-variant dark:text-slate-400 truncate">
            {guestDetails.email} · {guestDetails.countryCode}{' '}
            {guestDetails.phone}
          </p>
          <p className="text-xs font-semibold text-primary dark:text-inverse-primary mt-1">
            StayEase Explorer · Member Savings Unlocked
          </p>
        </div>
      </section>

      {/* Quick Activity Counters */}
      <div className="grid grid-cols-2 gap-3">
        <button
          type="button"
          onClick={onOpenTrips}
          className="bg-surface-container-lowest dark:bg-[#1b2025] rounded-2xl p-4 border border-outline-variant/25 dark:border-white/10 text-left hover:border-primary transition-colors"
        >
          <div className="flex items-center justify-between mb-1">
            <Luggage className="w-5 h-5 text-primary" />
            <ChevronRight className="w-4 h-4 text-outline" />
          </div>
          <div className="font-display text-2xl font-bold tabular-nums">
            {upcomingCount}
          </div>
          <div className="text-xs text-on-surface-variant dark:text-slate-400">
            Upcoming Trips
          </div>
        </button>

        <button
          type="button"
          onClick={onOpenSaved}
          className="bg-surface-container-lowest dark:bg-[#1b2025] rounded-2xl p-4 border border-outline-variant/25 dark:border-white/10 text-left hover:border-primary transition-colors"
        >
          <div className="flex items-center justify-between mb-1">
            <Heart className="w-5 h-5 text-secondary" />
            <ChevronRight className="w-4 h-4 text-outline" />
          </div>
          <div className="font-display text-2xl font-bold tabular-nums">
            {savedCount}
          </div>
          <div className="text-xs text-on-surface-variant dark:text-slate-400">
            Saved Properties
          </div>
        </button>
      </div>

      {/* Preferences */}
      <section className="bg-surface-container-lowest dark:bg-[#1b2025] rounded-2xl p-5 shadow-xs border border-outline-variant/25 dark:border-white/10 space-y-3">
        <h2 className="font-display text-base font-semibold">
          Travel Preferences
        </h2>

        <div className="divide-y divide-outline-variant/20 dark:divide-white/10">
          <button
            type="button"
            onClick={onToggleCurrency}
            className="w-full py-3 flex items-center justify-between text-sm"
          >
            <span className="flex items-center gap-3 font-medium">
              <CreditCard className="w-4 h-4 text-primary" />
              Preferred Currency
            </span>
            <span className="font-semibold text-primary dark:text-inverse-primary">
              {currency === 'INR' ? 'INR (₹)' : 'USD ($)'}
            </span>
          </button>

          <button
            type="button"
            onClick={onToggleDark}
            className="w-full py-3 flex items-center justify-between text-sm"
          >
            <span className="flex items-center gap-3 font-medium">
              {isDark ? (
                <Moon className="w-4 h-4 text-primary" />
              ) : (
                <Sun className="w-4 h-4 text-primary" />
              )}
              Appearance Theme
            </span>
            <span className="font-semibold text-primary dark:text-inverse-primary">
              {isDark ? 'Dark Mode' : 'Light Mode'}
            </span>
          </button>

          <div className="py-3 flex items-center justify-between text-sm">
            <span className="flex items-center gap-3 font-medium">
              <ShieldCheck className="w-4 h-4 text-success" />
              Verified Traveler Status
            </span>
            <span className="text-xs font-semibold text-success">Active</span>
          </div>
        </div>
      </section>

      {/* Recent Searches */}
      {recentSearches.length > 0 && (
        <section className="bg-surface-container-lowest dark:bg-[#1b2025] rounded-2xl p-5 shadow-xs border border-outline-variant/25 dark:border-white/10 space-y-3">
          <h2 className="font-display text-base font-semibold">
            Recent Searches
          </h2>
          <div className="flex flex-wrap gap-2">
            {recentSearches.map((dest) => (
              <button
                key={dest}
                type="button"
                onClick={() => onRunRecentSearch(dest)}
                className="px-3.5 py-2 rounded-xl bg-surface-container-low dark:bg-white/5 hover:bg-primary-fixed hover:text-on-primary-fixed text-xs font-semibold transition-colors"
              >
                {dest}
              </button>
            ))}
          </div>
        </section>
      )}
    </main>
  );
}
