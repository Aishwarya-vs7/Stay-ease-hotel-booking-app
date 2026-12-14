'use client';

import React, { useState } from 'react';
import {
  ArrowLeft,
  BedDouble,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Heart,
  MapPin,
  Maximize2,
  Share2,
  Star,
} from 'lucide-react';
import { CurrencyCode, Hotel, RoomOption, SearchCriteria } from '@/lib/types';
import { calculateNights, formatMoney } from '@/lib/currency';
import HotelImage from './HotelImage';

interface HotelDetailsViewProps {
  hotel: Hotel;
  selectedRoomId: string;
  onSelectRoom: (roomId: string) => void;
  searchCriteria: SearchCriteria;
  currency: CurrencyCode;
  isSaved: boolean;
  onToggleSave: (hotelId: string) => void;
  onBack: () => void;
  onContinueToCheckout: (room: RoomOption) => void;
  onShareHotel: (hotel: Hotel) => void;
}

type DetailTab = 'overview' | 'rooms' | 'amenities' | 'location' | 'reviews';

export default function HotelDetailsView({
  hotel,
  selectedRoomId,
  onSelectRoom,
  searchCriteria,
  currency,
  isSaved,
  onToggleSave,
  onBack,
  onContinueToCheckout,
  onShareHotel,
}: HotelDetailsViewProps) {
  const [photoIdx, setPhotoIdx] = useState(0);
  const [activeTab, setActiveTab] = useState<DetailTab>('rooms');

  const nights = calculateNights(
    searchCriteria.checkIn,
    searchCriteria.checkOut
  );

  const photos = hotel.gallery.length > 0 ? hotel.gallery : [hotel.image];
  const currentRoom =
    hotel.rooms.find((r) => r.id === selectedRoomId) ?? hotel.rooms[0];

  const totalRoomCost = currentRoom.priceInr * nights * searchCriteria.rooms;

  const jumpToSection = (tab: DetailTab) => {
    setActiveTab(tab);
    const el = document.getElementById(`hotel-section-${tab}`);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <div className="min-h-screen pb-28 md:pb-14">
      <div className="max-w-7xl mx-auto md:px-6 md:pt-6">
        {/* Hero Photo Carousel */}
        <div className="relative w-full h-80 md:h-[420px] md:rounded-2xl overflow-hidden bg-surface-container">
          <HotelImage
            src={photos[photoIdx]}
            alt={`${hotel.name} photo ${photoIdx + 1}`}
            priority
            sizes="(max-width: 768px) 100vw, 1280px"
            className="object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-black/25 pointer-events-none" />

          {/* Floating Header Actions */}
          <div className="absolute top-4 left-4 right-4 flex justify-between items-center z-10">
            <button
              type="button"
              onClick={onBack}
              aria-label="Go back"
              className="w-11 h-11 rounded-full bg-surface/85 dark:bg-black/60 backdrop-blur-md flex items-center justify-center text-on-surface dark:text-white shadow-sm hover:bg-surface transition-all"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => onShareHotel(hotel)}
                aria-label="Share hotel"
                className="w-11 h-11 rounded-full bg-surface/85 dark:bg-black/60 backdrop-blur-md flex items-center justify-center text-on-surface dark:text-white shadow-sm hover:bg-surface transition-all"
              >
                <Share2 className="w-5 h-5" />
              </button>
              <button
                type="button"
                onClick={() => onToggleSave(hotel.id)}
                aria-label={isSaved ? 'Remove from saved' : 'Save hotel'}
                className={`w-11 h-11 rounded-full bg-surface/85 dark:bg-black/60 backdrop-blur-md flex items-center justify-center shadow-sm hover:bg-surface transition-all ${
                  isSaved ? 'text-secondary' : 'text-on-surface dark:text-white'
                }`}
              >
                <Heart
                  className={`w-5 h-5 ${isSaved ? 'fill-current' : ''}`}
                />
              </button>
            </div>
          </div>

          {/* Carousel Controls */}
          {photos.length > 1 && (
            <>
              <button
                type="button"
                aria-label="Previous photo"
                onClick={() =>
                  setPhotoIdx((i) => (i - 1 + photos.length) % photos.length)
                }
                className="absolute left-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-black/45 text-white flex items-center justify-center hover:bg-black/65 transition-colors"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
              <button
                type="button"
                aria-label="Next photo"
                onClick={() => setPhotoIdx((i) => (i + 1) % photos.length)}
                className="absolute right-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-black/45 text-white flex items-center justify-center hover:bg-black/65 transition-colors"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            </>
          )}

          {/* Page Indicator Badge */}
          <div className="absolute bottom-4 right-4 bg-inverse-surface/80 backdrop-blur-md text-inverse-on-surface px-3 py-1 rounded-full text-xs font-semibold tracking-wide tabular-nums">
            {photoIdx + 1}/{photos.length} Photos
          </div>
        </div>
      </div>

      {/* Main Content Grid (Single Column Mobile, 2-Column Desktop) */}
      <div className="max-w-7xl mx-auto md:px-6 md:mt-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-8 space-y-4">
          {/* Hotel Header Card */}
          <section className="bg-surface-container-lowest dark:bg-[#1b2025] rounded-b-2xl md:rounded-2xl px-4 py-5 md:p-6 shadow-xs border-b md:border border-outline-variant/25 dark:border-white/10">
            <div className="flex items-center gap-1 mb-1.5 text-secondary">
              {Array.from({ length: hotel.starTier }).map((_, idx) => (
                <Star key={idx} className="w-4 h-4 fill-current" />
              ))}
              <span className="text-on-surface-variant dark:text-slate-300 text-xs font-semibold ml-1.5">
                {hotel.starTier}.0 Luxury Hotel
              </span>
            </div>

            <h1 className="font-display text-2xl md:text-3xl font-bold text-on-surface dark:text-white mb-1">
              {hotel.name}
            </h1>
            <p className="text-on-surface-variant dark:text-slate-300 text-sm flex items-center gap-1.5 mb-4">
              <MapPin className="w-4 h-4 text-primary shrink-0" />
              <span>{hotel.address}</span>
            </p>

            {/* Review Score Summary */}
            <button
              type="button"
              onClick={() => jumpToSection('reviews')}
              className="w-full flex items-center justify-between bg-surface-container-low dark:bg-white/5 p-3 rounded-xl hover:bg-surface-container dark:hover:bg-white/10 transition-colors text-left"
            >
              <div className="flex items-center gap-3">
                <div className="bg-primary text-on-primary font-display font-bold text-base px-2.5 py-1.5 rounded-lg text-center tabular-nums">
                  {hotel.rating.toFixed(1)}
                </div>
                <div>
                  <div className="font-display font-semibold text-sm text-on-surface dark:text-white">
                    {hotel.ratingLabel}
                  </div>
                  <div className="text-xs text-on-surface-variant dark:text-slate-400 tabular-nums">
                    Based on {hotel.reviewCount.toLocaleString()} verified reviews
                  </div>
                </div>
              </div>
              <ChevronRight className="w-5 h-5 text-on-surface-variant" />
            </button>
          </section>

          {/* Horizontal Scrollable Quick-Jump Tabs */}
          <div className="sticky top-0 md:top-16 bg-surface/95 dark:bg-[#121518]/95 backdrop-blur-md z-20 px-4 md:px-0 py-2.5 flex gap-2 overflow-x-auto no-scrollbar border-b border-outline-variant/20 dark:border-white/10">
            {(
              [
                { id: 'overview', label: 'Overview' },
                { id: 'rooms', label: 'Rooms' },
                { id: 'amenities', label: 'Amenities' },
                { id: 'location', label: 'Location' },
                { id: 'reviews', label: 'Reviews' },
              ] as const
            ).map((tab) => {
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => jumpToSection(tab.id)}
                  className={`px-4 py-2 rounded-full text-xs font-semibold whitespace-nowrap shrink-0 transition-colors ${
                    active
                      ? 'bg-primary text-on-primary shadow-xs'
                      : 'bg-surface-container-low dark:bg-white/10 text-on-surface-variant dark:text-slate-300 hover:bg-surface-container'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          {/* Stacked Room Selection Cards */}
          <section
            id="hotel-section-rooms"
            className="px-4 md:px-0 py-2 space-y-4 scroll-mt-24"
          >
            <h2 className="font-display text-xl font-semibold text-on-surface dark:text-white">
              Available Rooms
            </h2>

            <div className="space-y-4">
              {hotel.rooms.map((room) => {
                const isSelected = currentRoom.id === room.id;
                return (
                  <div
                    key={room.id}
                    className={`bg-surface-container-lowest dark:bg-[#1b2025] rounded-2xl p-4 shadow-xs border transition-all ${
                      isSelected
                        ? 'border-primary ring-2 ring-primary/15'
                        : 'border-outline-variant/30 dark:border-white/10'
                    }`}
                  >
                    <div className="flex gap-3.5 mb-3">
                      <div className="relative w-28 h-28 rounded-xl overflow-hidden shrink-0 bg-surface-container">
                        <HotelImage
                          src={room.image}
                          alt={room.name}
                          sizes="112px"
                          className="object-cover"
                        />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex justify-between items-start gap-2 flex-wrap">
                          <h3 className="font-display text-base font-semibold text-on-surface dark:text-white truncate">
                            {room.name}
                          </h3>
                          <span
                            className={`text-[11px] font-semibold px-2.5 py-0.5 rounded-full whitespace-nowrap ${
                              room.boardType === 'Breakfast Included'
                                ? 'bg-secondary-container text-on-secondary-container'
                                : 'bg-surface-container-high dark:bg-white/10 text-on-surface-variant dark:text-slate-300'
                            }`}
                          >
                            {room.boardType}
                          </span>
                        </div>

                        <p className="text-on-surface-variant dark:text-slate-400 text-xs mt-1.5 flex items-center flex-wrap gap-x-2 gap-y-1">
                          <span className="flex items-center gap-1">
                            <BedDouble className="w-3.5 h-3.5" /> {room.bedInfo}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span className="flex items-center gap-1 tabular-nums">
                            <Maximize2 className="w-3.5 h-3.5" /> {room.sizeSqm}{' '}
                            m²
                          </span>
                        </p>

                        {room.freeCancellation && (
                          <div className="mt-2 text-primary dark:text-inverse-primary text-xs flex items-center gap-1 font-semibold">
                            <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                            <span>Free cancellation before check-in</span>
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center justify-between pt-3 border-t border-surface-variant/70 dark:border-white/10">
                      <div>
                        <span className="font-display text-2xl font-bold text-on-surface dark:text-white tabular-nums">
                          {formatMoney(room.priceInr, currency)}
                        </span>
                        <span className="text-xs text-on-surface-variant dark:text-slate-400">
                          {' '}
                          / night
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => onSelectRoom(room.id)}
                        className={`font-semibold text-sm px-5 py-2.5 rounded-xl transition-all active:scale-[0.98] flex items-center gap-1.5 ${
                          isSelected
                            ? 'bg-success text-on-success shadow-xs'
                            : 'bg-primary text-on-primary hover:bg-primary-container shadow-xs'
                        }`}
                      >
                        {isSelected ? (
                          <>
                            <Check className="w-4 h-4" />
                            Selected
                          </>
                        ) : (
                          'Select Room'
                        )}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          {/* Overview Section */}
          <section
            id="hotel-section-overview"
            className="px-4 md:px-0 py-2 scroll-mt-24"
          >
            <div className="bg-surface-container-lowest dark:bg-[#1b2025] rounded-2xl p-4 md:p-6 border border-outline-variant/25 dark:border-white/10 space-y-2">
              <h2 className="font-display text-lg font-semibold">
                About {hotel.name}
              </h2>
              <p className="text-sm text-on-surface-variant dark:text-slate-300 leading-relaxed">
                {hotel.description}
              </p>
            </div>
          </section>

          {/* Amenities Section */}
          <section
            id="hotel-section-amenities"
            className="px-4 md:px-0 py-2 scroll-mt-24"
          >
            <div className="bg-surface-container-lowest dark:bg-[#1b2025] rounded-2xl p-4 md:p-6 border border-outline-variant/25 dark:border-white/10 space-y-3">
              <h2 className="font-display text-lg font-semibold">
                Property Amenities
              </h2>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                {hotel.amenities.map((amenity) => (
                  <div
                    key={amenity}
                    className="flex items-center gap-2 p-2.5 rounded-xl bg-surface-container-low dark:bg-white/5 text-xs font-medium"
                  >
                    <CheckCircle2 className="w-4 h-4 text-primary shrink-0" />
                    <span>{amenity}</span>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* Location Section */}
          <section
            id="hotel-section-location"
            className="px-4 md:px-0 py-2 scroll-mt-24"
          >
            <div className="bg-surface-container-lowest dark:bg-[#1b2025] rounded-2xl p-4 md:p-6 border border-outline-variant/25 dark:border-white/10 space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-lg font-semibold">Location</h2>
                <span className="text-xs text-primary dark:text-inverse-primary font-semibold">
                  {hotel.distanceLabel}
                </span>
              </div>
              <p className="text-xs text-on-surface-variant dark:text-slate-400">
                {hotel.address}
              </p>
              <div className="relative h-40 rounded-xl overflow-hidden bg-[#e6eef7] dark:bg-[#1a2634] border border-outline-variant/30 flex items-center justify-center">
                <div className="flex items-center gap-2 bg-surface-container-lowest dark:bg-[#1f262e] px-3.5 py-2 rounded-full shadow-md border border-outline-variant/30 text-xs font-semibold">
                  <MapPin className="w-4 h-4 text-secondary" />
                  <span>{hotel.locationLabel}</span>
                </div>
              </div>
            </div>
          </section>

          {/* Reviews Section */}
          <section
            id="hotel-section-reviews"
            className="px-4 md:px-0 py-2 scroll-mt-24"
          >
            <div className="bg-surface-container-lowest dark:bg-[#1b2025] rounded-2xl p-4 md:p-6 border border-outline-variant/25 dark:border-white/10 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-lg font-semibold">
                  Verified Guest Reviews
                </h2>
                <span className="text-xs font-semibold text-primary dark:text-inverse-primary tabular-nums">
                  {hotel.rating.toFixed(1)} / 5 · {hotel.reviewCount.toLocaleString()}{' '}
                  reviews
                </span>
              </div>

              {hotel.reviews.length === 0 ? (
                <p className="text-xs text-on-surface-variant dark:text-slate-400">
                  Rated {hotel.rating.toFixed(1)} out of 5 across verified StayEase stays.
                </p>
              ) : (
                <div className="space-y-3">
                  {hotel.reviews.map((rev) => (
                    <div
                      key={rev.id}
                      className="p-3.5 rounded-xl bg-surface-container-low dark:bg-white/5 space-y-1.5"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-semibold text-sm">
                          {rev.title}
                        </span>
                        <span className="text-xs font-bold text-primary dark:text-inverse-primary tabular-nums">
                          {rev.rating.toFixed(1)}
                        </span>
                      </div>
                      <p className="text-xs text-on-surface-variant dark:text-slate-300 leading-relaxed">
                        {rev.comment}
                      </p>
                      <p className="text-[11px] text-outline">
                        {rev.author} · {rev.tripType} · {rev.date}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </section>
        </div>

        {/* Desktop Sticky Booking Summary Panel */}
        <aside className="hidden lg:block lg:col-span-4 sticky top-24 bg-surface-container-lowest dark:bg-[#1b2025] rounded-2xl p-6 shadow-md border border-outline-variant/30 dark:border-white/10 space-y-4">
          <div className="space-y-1">
            <span className="text-xs font-semibold text-primary dark:text-inverse-primary">
              Selected Room
            </span>
            <h3 className="font-display text-lg font-bold">
              {currentRoom.name}
            </h3>
            <p className="text-xs text-on-surface-variant dark:text-slate-400">
              {currentRoom.boardType} · {currentRoom.bedInfo}
            </p>
          </div>

          <div className="p-3.5 rounded-xl bg-surface-container-low dark:bg-white/5 space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-on-surface-variant dark:text-slate-300">
                Stay duration
              </span>
              <span className="font-semibold tabular-nums">
                {searchCriteria.rooms}{' '}
                {searchCriteria.rooms === 1 ? 'Room' : 'Rooms'} · {nights}{' '}
                {nights === 1 ? 'Night' : 'Nights'}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-on-surface-variant dark:text-slate-300">
                Rate per night
              </span>
              <span className="font-semibold tabular-nums">
                {formatMoney(currentRoom.priceInr, currency)}
              </span>
            </div>
            <div className="pt-2 border-t border-outline-variant/25 dark:border-white/10 flex justify-between items-baseline">
              <span className="font-semibold">Room Total</span>
              <span className="font-display text-2xl font-bold text-primary dark:text-inverse-primary tabular-nums">
                {formatMoney(totalRoomCost, currency)}
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={() => onContinueToCheckout(currentRoom)}
            className="w-full bg-primary hover:bg-primary-container text-on-primary font-semibold py-3.5 px-6 rounded-xl shadow-md transition-all active:scale-[0.98]"
          >
            Continue to Checkout
          </button>
          <p className="text-[11px] text-center text-on-surface-variant dark:text-slate-400">
            Free cancellation available before check-in
          </p>
        </aside>
      </div>

      {/* Mobile Sticky Bottom Bar */}
      <div className="lg:hidden fixed bottom-0 left-0 right-0 bg-surface/95 dark:bg-inverse-surface/95 backdrop-blur-md px-4 py-3 border-t border-outline-variant/25 dark:border-white/10 shadow-lg flex items-center justify-between z-40">
        <div>
          <div className="text-xs text-on-surface-variant dark:text-slate-300 tabular-nums">
            {searchCriteria.rooms}{' '}
            {searchCriteria.rooms === 1 ? 'Room' : 'Rooms'} · {nights}{' '}
            {nights === 1 ? 'Night' : 'Nights'}
          </div>
          <div className="flex items-baseline gap-1">
            <span className="font-display text-2xl font-bold text-on-surface dark:text-white tabular-nums">
              {formatMoney(totalRoomCost, currency)}
            </span>
            <span className="text-xs text-on-surface-variant dark:text-slate-400">
              total
            </span>
          </div>
        </div>
        <button
          type="button"
          onClick={() => onContinueToCheckout(currentRoom)}
          className="bg-primary text-on-primary font-semibold px-7 py-3 rounded-xl hover:bg-primary-container transition-all active:scale-95 shadow-md"
        >
          Continue
        </button>
      </div>
    </div>
  );
}
