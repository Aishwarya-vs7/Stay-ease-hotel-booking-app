'use client';

import React, { useState } from 'react';
import {
  CalendarDays,
  Check,
  CheckCircle2,
  Download,
  Eye,
  MapPin,
  Pencil,
  RotateCcw,
  X,
  XCircle,
} from 'lucide-react';
import { BookingRecord, CurrencyCode, TripStatus } from '@/lib/types';
import {
  calculateNights,
  formatDateRangeShort,
  formatMoney,
  formatSingleDate,
} from '@/lib/currency';
import HotelImage from './HotelImage';

interface TripsViewProps {
  bookings: BookingRecord[];
  latestConfirmedId: string | null;
  onDismissConfirmation: () => void;
  currency: CurrencyCode;
  onModifyBooking: (
    bookingId: string,
    updates: {
      checkIn: string;
      checkOut: string;
      specialRequests: string[];
    }
  ) => void;
  onCancelBooking: (bookingId: string) => void;
  onBookAgain: (hotelId: string) => void;
  onExploreHotels: () => void;
}

export default function TripsView({
  bookings,
  latestConfirmedId,
  onDismissConfirmation,
  currency,
  onModifyBooking,
  onCancelBooking,
  onBookAgain,
  onExploreHotels,
}: TripsViewProps) {
  const [activeTab, setActiveTab] = useState<TripStatus>('upcoming');
  const [viewingBooking, setViewingBooking] = useState<BookingRecord | null>(
    null
  );
  const [modifyingBooking, setModifyingBooking] =
    useState<BookingRecord | null>(null);
  const [cancellingBooking, setCancellingBooking] =
    useState<BookingRecord | null>(null);

  const [editCheckIn, setEditCheckIn] = useState('');
  const [editCheckOut, setEditCheckOut] = useState('');
  const [editRequests, setEditRequests] = useState<string[]>([]);

  const confirmedBooking =
    bookings.find((b) => b.id === latestConfirmedId) ?? bookings[0] ?? null;

  const filteredBookings = bookings.filter((b) => b.status === activeTab);

  const handleDownloadVoucher = (booking: BookingRecord) => {
    const content = [
      'STAYEASE BOOKING VOUCHER',
      '========================================',
      `Booking ID: #${booking.id}`,
      `Status: ${booking.status.toUpperCase()}`,
      `Hotel: ${booking.hotelName}`,
      `Location: ${booking.location}`,
      `Room Type: ${booking.roomName}`,
      `Guest: ${booking.guestName} (${booking.guestEmail})`,
      `Check-in: ${formatSingleDate(booking.checkIn)}`,
      `Check-out: ${formatSingleDate(booking.checkOut)}`,
      `Duration: ${booking.nights} ${booking.nights === 1 ? 'night' : 'nights'}`,
      `Guests: ${booking.guestsLabel}`,
      `Special Requests: ${
        booking.specialRequests.length > 0
          ? booking.specialRequests.join(', ')
          : 'None'
      }`,
      `Payment Method: ${booking.paymentMethod}`,
      `Total Paid: ${formatMoney(booking.totalInr, currency)}`,
      `Check-in Instructions: ${booking.checkInInstructions}`,
      '========================================',
      'Present this voucher and a valid photo ID at reception.',
    ].join('\n');

    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `StayEase-Voucher-${booking.id}.txt`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const openModify = (booking: BookingRecord) => {
    setModifyingBooking(booking);
    setEditCheckIn(booking.checkIn);
    setEditCheckOut(booking.checkOut);
    setEditRequests(booking.specialRequests);
  };

  return (
    <main className="max-w-5xl mx-auto px-4 md:px-6 py-6 space-y-6 pb-28 md:pb-12">
      {/* Booking Confirmation Card */}
      {confirmedBooking && (latestConfirmedId || bookings.length > 0) && (
        <section className="bg-success-container text-on-success-container rounded-2xl p-5 md:p-6 shadow-sm space-y-4 relative overflow-hidden">
          <div className="absolute -right-4 -bottom-4 opacity-10 pointer-events-none">
            <CheckCircle2 className="w-32 h-32" />
          </div>

          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-success text-on-success flex items-center justify-center shadow-xs shrink-0">
                <Check className="w-5 h-5" />
              </div>
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-success opacity-90">
                  {latestConfirmedId ? 'Success' : 'Latest Reservation'}
                </span>
                <h2 className="font-display text-xl font-bold text-on-success-container">
                  {latestConfirmedId
                    ? 'Booking Confirmed!'
                    : `${confirmedBooking.hotelName} Ready`}
                </h2>
              </div>
            </div>
            {latestConfirmedId && (
              <button
                type="button"
                aria-label="Dismiss confirmation banner"
                onClick={onDismissConfirmation}
                className="w-8 h-8 rounded-full flex items-center justify-center hover:bg-black/10 transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          <div className="bg-white/65 dark:bg-black/15 rounded-xl p-3.5 space-y-1.5 backdrop-blur-xs">
            <div className="flex justify-between text-xs">
              <span className="opacity-80">Booking ID:</span>
              <span className="tabular-nums font-bold">
                #{confirmedBooking.id}
              </span>
            </div>
            <div className="flex justify-between text-xs gap-4">
              <span className="opacity-80 shrink-0">
                Check-in Instructions:
              </span>
              <span className="font-medium text-right">
                {confirmedBooking.checkInInstructions}
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={() => handleDownloadVoucher(confirmedBooking)}
            className="w-full md:w-auto md:px-6 bg-success text-on-success hover:opacity-95 text-sm font-semibold py-3 px-4 rounded-xl flex items-center justify-center gap-2 shadow-xs active:scale-[0.98] transition-all"
          >
            <Download className="w-4 h-4" />
            <span>Download Voucher</span>
          </button>
        </section>
      )}

      {/* My Trips Header & Segmented Tabs */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h1 className="font-display text-2xl font-bold text-on-surface dark:text-white">
            My Trips
          </h1>
          <span className="text-xs font-semibold text-on-surface-variant dark:text-slate-400 tabular-nums">
            {bookings.length} {bookings.length === 1 ? 'Booking' : 'Bookings'}
          </span>
        </div>

        <div className="flex bg-surface-container dark:bg-[#1b2025] rounded-xl p-1 gap-1 max-w-md">
          {(
            [
              { id: 'upcoming', label: 'Upcoming' },
              { id: 'completed', label: 'Completed' },
              { id: 'cancelled', label: 'Cancelled' },
            ] as const
          ).map((tab) => {
            const active = activeTab === tab.id;
            const count = bookings.filter((b) => b.status === tab.id).length;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`flex-1 py-2 text-center text-xs font-semibold rounded-lg transition-all whitespace-nowrap ${
                  active
                    ? 'bg-primary text-on-primary shadow-xs'
                    : 'text-on-surface-variant dark:text-slate-300 hover:text-on-surface dark:hover:text-white'
                }`}
              >
                {tab.label} ({count})
              </button>
            );
          })}
        </div>
      </div>

      {/* Trip Cards List */}
      {filteredBookings.length === 0 ? (
        <div className="bg-surface-container-lowest dark:bg-[#1b2025] rounded-2xl p-8 text-center border border-outline-variant/25 dark:border-white/10 space-y-3">
          <h3 className="font-display text-base font-semibold">
            No {activeTab} trips yet
          </h3>
          <p className="text-xs text-on-surface-variant dark:text-slate-400">
            {activeTab === 'upcoming'
              ? 'Plan your next coastal or city escape to see your itinerary here.'
              : `You have no ${activeTab} reservations in your history.`}
          </p>
          <button
            type="button"
            onClick={onExploreHotels}
            className="bg-primary text-on-primary text-xs font-semibold px-5 py-2.5 rounded-xl hover:bg-primary-container transition-colors"
          >
            Explore Hotels
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-5">
          {filteredBookings.map((booking) => {
            const statusPill =
              booking.status === 'upcoming'
                ? 'bg-primary-fixed text-on-primary-fixed'
                : booking.status === 'completed'
                ? 'bg-success-container text-on-success-container'
                : 'bg-error-container text-on-error-container';

            return (
              <article
                key={booking.id}
                className="bg-surface-container-lowest dark:bg-[#1b2025] rounded-2xl p-4 shadow-xs border border-outline-variant/30 dark:border-white/10 space-y-4 hover:shadow-md transition-shadow"
              >
                <div className="flex gap-3.5">
                  <div className="relative w-20 h-20 rounded-xl overflow-hidden shrink-0 bg-surface-container">
                    <HotelImage
                      src={booking.hotelImage}
                      alt={booking.hotelName}
                      sizes="80px"
                      className="object-cover"
                    />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <span
                        className={`${statusPill} text-[11px] px-2.5 py-0.5 rounded-full font-semibold capitalize`}
                      >
                        {booking.status}
                      </span>
                      <span className="tabular-nums text-sm font-bold text-primary dark:text-inverse-primary">
                        {formatMoney(booking.totalInr, currency)}
                      </span>
                    </div>
                    <h3 className="font-display text-base font-semibold text-on-surface dark:text-white truncate mt-1.5">
                      {booking.hotelName}
                    </h3>
                    <p className="text-xs text-on-surface-variant dark:text-slate-400 truncate flex items-center mt-0.5">
                      <MapPin className="w-3.5 h-3.5 mr-1 shrink-0 text-primary" />
                      <span>{booking.location}</span>
                    </p>
                  </div>
                </div>

                <div className="border-t border-surface-variant/70 dark:border-white/10 pt-3 flex items-center justify-between text-xs text-on-surface-variant dark:text-slate-300">
                  <div className="flex items-center gap-1.5">
                    <CalendarDays className="w-4 h-4 text-primary" />
                    <span className="tabular-nums font-medium">
                      {formatDateRangeShort(booking.checkIn, booking.checkOut)}
                    </span>
                  </div>
                  <span className="tabular-nums font-medium">
                    {booking.nights} {booking.nights === 1 ? 'night' : 'nights'}
                  </span>
                </div>

                {booking.status === 'upcoming' ? (
                  <div className="grid grid-cols-3 gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => setViewingBooking(booking)}
                      className="bg-primary-container text-on-primary-container text-xs py-2.5 px-2 rounded-xl font-semibold flex items-center justify-center gap-1 hover:opacity-90 active:scale-[0.98] transition-all"
                    >
                      <Eye className="w-3.5 h-3.5" />
                      <span>View</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => openModify(booking)}
                      className="bg-surface-container dark:bg-white/10 text-on-surface dark:text-white text-xs py-2.5 px-2 rounded-xl font-semibold flex items-center justify-center gap-1 hover:bg-surface-variant dark:hover:bg-white/20 active:scale-[0.98] transition-all"
                    >
                      <Pencil className="w-3.5 h-3.5" />
                      <span>Modify</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setCancellingBooking(booking)}
                      className="bg-error-container text-on-error-container text-xs py-2.5 px-2 rounded-xl font-semibold flex items-center justify-center gap-1 hover:opacity-90 active:scale-[0.98] transition-all"
                    >
                      <XCircle className="w-3.5 h-3.5" />
                      <span>Cancel</span>
                    </button>
                  </div>
                ) : (
                  <div className="grid grid-cols-2 gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => setViewingBooking(booking)}
                      className="bg-surface-container dark:bg-white/10 text-on-surface dark:text-white text-xs py-2.5 px-3 rounded-xl font-semibold flex items-center justify-center gap-1.5 hover:bg-surface-variant"
                    >
                      <Eye className="w-3.5 h-3.5" />
                      <span>Receipt</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => onBookAgain(booking.hotelId)}
                      className="bg-primary text-on-primary text-xs py-2.5 px-3 rounded-xl font-semibold flex items-center justify-center gap-1.5 hover:bg-primary-container"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      <span>Book Again</span>
                    </button>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}

      {/* View Itinerary Modal */}
      {viewingBooking && (
        <div
          className="fixed inset-0 z-50 bg-black/55 backdrop-blur-xs flex items-end md:items-center justify-center p-0 md:p-4"
          onClick={() => setViewingBooking(null)}
        >
          <div
            className="w-full md:max-w-md bg-surface-container-lowest dark:bg-[#1e2328] rounded-t-3xl md:rounded-2xl p-5 md:p-6 space-y-4 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="w-10 h-1.5 bg-outline-variant/50 rounded-full mx-auto md:hidden" />
            <div className="flex items-center justify-between">
              <div>
                <span className="text-xs font-semibold text-primary dark:text-inverse-primary tabular-nums">
                  Booking #{viewingBooking.id}
                </span>
                <h3 className="font-display text-lg font-bold">
                  {viewingBooking.hotelName}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setViewingBooking(null)}
                className="w-9 h-9 rounded-full flex items-center justify-center hover:bg-surface-container dark:hover:bg-white/10"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="bg-surface-container-low dark:bg-white/5 rounded-xl p-4 space-y-2 text-xs">
              <div className="flex justify-between">
                <span className="text-on-surface-variant dark:text-slate-400">
                  Room Type
                </span>
                <span className="font-semibold">{viewingBooking.roomName}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-on-surface-variant dark:text-slate-400">
                  Check-in
                </span>
                <span className="font-semibold tabular-nums">
                  {formatSingleDate(viewingBooking.checkIn)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-on-surface-variant dark:text-slate-400">
                  Check-out
                </span>
                <span className="font-semibold tabular-nums">
                  {formatSingleDate(viewingBooking.checkOut)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-on-surface-variant dark:text-slate-400">
                  Guest
                </span>
                <span className="font-semibold">
                  {viewingBooking.guestName}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-on-surface-variant dark:text-slate-400">
                  Payment
                </span>
                <span className="font-semibold">
                  {viewingBooking.paymentMethod}
                </span>
              </div>
              <div className="flex justify-between pt-2 border-t border-outline-variant/25 dark:border-white/10">
                <span className="font-semibold">Total Paid</span>
                <span className="font-bold text-primary dark:text-inverse-primary tabular-nums">
                  {formatMoney(viewingBooking.totalInr, currency)}
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={() => handleDownloadVoucher(viewingBooking)}
              className="w-full bg-primary text-on-primary font-semibold py-3 rounded-xl flex items-center justify-center gap-2 hover:bg-primary-container transition-colors"
            >
              <Download className="w-4 h-4" />
              <span>Download Voucher</span>
            </button>
          </div>
        </div>
      )}

      {/* Modify Dates & Requests Modal */}
      {modifyingBooking && (
        <div
          className="fixed inset-0 z-50 bg-black/55 backdrop-blur-xs flex items-end md:items-center justify-center p-0 md:p-4"
          onClick={() => setModifyingBooking(null)}
        >
          <div
            className="w-full md:max-w-md bg-surface-container-lowest dark:bg-[#1e2328] rounded-t-3xl md:rounded-2xl p-5 md:p-6 space-y-4 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="w-10 h-1.5 bg-outline-variant/50 rounded-full mx-auto md:hidden" />
            <div className="flex items-center justify-between">
              <h3 className="font-display text-lg font-bold">
                Modify Reservation
              </h3>
              <button
                type="button"
                onClick={() => setModifyingBooking(null)}
                className="w-9 h-9 rounded-full flex items-center justify-center hover:bg-surface-container dark:hover:bg-white/10"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs text-on-surface-variant dark:text-slate-400 mb-1">
                  Check-in
                </label>
                <input
                  type="date"
                  value={editCheckIn}
                  onChange={(e) => setEditCheckIn(e.target.value)}
                  className="w-full rounded-xl border border-outline-variant bg-surface dark:bg-white/5 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs text-on-surface-variant dark:text-slate-400 mb-1">
                  Check-out
                </label>
                <input
                  type="date"
                  value={editCheckOut}
                  min={editCheckIn}
                  onChange={(e) => setEditCheckOut(e.target.value)}
                  className="w-full rounded-xl border border-outline-variant bg-surface dark:bg-white/5 px-3 py-2 text-sm"
                />
              </div>
            </div>

            <div className="space-y-2">
              <span className="block text-xs text-on-surface-variant dark:text-slate-400">
                Special Requests
              </span>
              <div className="flex flex-wrap gap-2">
                {['Late Check-in', 'High Floor', 'Twin Beds', 'Quiet Room'].map(
                  (req) => {
                    const active = editRequests.includes(req);
                    return (
                      <button
                        key={req}
                        type="button"
                        onClick={() =>
                          setEditRequests((prev) =>
                            prev.includes(req)
                              ? prev.filter((x) => x !== req)
                              : [...prev, req]
                          )
                        }
                        className={`px-3 py-1.5 rounded-full text-xs font-semibold border ${
                          active
                            ? 'bg-primary-fixed text-on-primary-fixed border-primary'
                            : 'border-outline-variant text-on-surface-variant dark:text-slate-300'
                        }`}
                      >
                        {req}
                      </button>
                    );
                  }
                )}
              </div>
            </div>

            <p className="text-xs text-on-surface-variant dark:text-slate-400 tabular-nums">
              Updated stay: {calculateNights(editCheckIn, editCheckOut)} nights
            </p>

            <button
              type="button"
              onClick={() => {
                onModifyBooking(modifyingBooking.id, {
                  checkIn: editCheckIn,
                  checkOut: editCheckOut,
                  specialRequests: editRequests,
                });
                setModifyingBooking(null);
              }}
              className="w-full bg-primary text-on-primary font-semibold py-3 rounded-xl hover:bg-primary-container transition-colors"
            >
              Save Changes
            </button>
          </div>
        </div>
      )}

      {/* Cancel Confirmation Modal */}
      {cancellingBooking && (
        <div
          className="fixed inset-0 z-50 bg-black/55 backdrop-blur-xs flex items-end md:items-center justify-center p-0 md:p-4"
          onClick={() => setCancellingBooking(null)}
        >
          <div
            className="w-full md:max-w-sm bg-surface-container-lowest dark:bg-[#1e2328] rounded-t-3xl md:rounded-2xl p-5 md:p-6 space-y-4 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="w-10 h-1.5 bg-outline-variant/50 rounded-full mx-auto md:hidden" />
            <h3 className="font-display text-lg font-bold">
              Cancel Reservation?
            </h3>
            <p className="text-xs text-on-surface-variant dark:text-slate-300 leading-relaxed">
              Your booking at{' '}
              <span className="font-semibold">
                {cancellingBooking.hotelName}
              </span>{' '}
              (#{cancellingBooking.id}) qualifies for free cancellation. Full
              refund of{' '}
              <span className="font-semibold tabular-nums">
                {formatMoney(cancellingBooking.totalInr, currency)}
              </span>{' '}
              will be processed to {cancellingBooking.paymentMethod}.
            </p>
            <div className="grid grid-cols-2 gap-3 pt-1">
              <button
                type="button"
                onClick={() => setCancellingBooking(null)}
                className="py-2.5 rounded-xl bg-surface-container dark:bg-white/10 font-semibold text-sm"
              >
                Keep Stay
              </button>
              <button
                type="button"
                onClick={() => {
                  onCancelBooking(cancellingBooking.id);
                  setCancellingBooking(null);
                }}
                className="py-2.5 rounded-xl bg-error text-on-error font-semibold text-sm"
              >
                Confirm Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
