'use client';

import React, { useEffect, useState } from 'react';
import { CalendarDays, MapPin, Users, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import {
  AppView,
  BookingRecord,
  CurrencyCode,
  GuestDetails,
  RoomOption,
  SearchCriteria,
} from '@/lib/types';
import {
  HOTELS,
  INITIAL_BOOKINGS,
  PROMO_OFFERS,
  TOP_DESTINATIONS,
} from '@/lib/data';
import { calculateNights } from '@/lib/currency';
import NavigationShell from './NavigationShell';
import ExploreView from './ExploreView';
import SearchResultsView from './SearchResultsView';
import HotelDetailsView from './HotelDetailsView';
import CheckoutView from './CheckoutView';
import TripsView from './TripsView';
import { ProfileView, SavedView } from './SavedAndProfileViews';

const STORAGE_KEY = 'stayease_app_state_v1';

interface PersistedState {
  bookings: BookingRecord[];
  savedHotelIds: string[];
  currency: CurrencyCode;
  isDark: boolean;
  recentSearches: string[];
  guestDetails: GuestDetails;
}

const DEFAULT_GUEST: GuestDetails = {
  title: 'Mr.',
  fullName: 'Alexander Wright',
  email: 'alexander.wright@example.com',
  countryCode: '+1',
  phone: '555-0198',
  specialRequests: ['Late Check-in'],
};

const DEFAULT_SEARCH: SearchCriteria = {
  destination: 'Goa, India',
  checkIn: '2026-08-14',
  checkOut: '2026-08-17',
  adults: 2,
  children: 0,
  rooms: 1,
};

export default function StayEaseApp() {
  const [activeView, setActiveView] = useState<AppView>('explore');
  const [viewHistory, setViewHistory] = useState<AppView[]>(['explore']);

  const [searchCriteria, setSearchCriteria] =
    useState<SearchCriteria>(DEFAULT_SEARCH);
  const [selectedHotelId, setSelectedHotelId] = useState<string>(HOTELS[0].id);
  const [selectedRoomId, setSelectedRoomId] = useState<string>(
    HOTELS[0].rooms[0].id
  );

  const [bookings, setBookings] = useState<BookingRecord[]>(INITIAL_BOOKINGS);
  const [savedHotelIds, setSavedHotelIds] = useState<string[]>([
    'coastal-grand-resort',
    'grand-azure-santa-monica',
  ]);
  const [currency, setCurrency] = useState<CurrencyCode>('INR');
  const [isDark, setIsDark] = useState<boolean>(false);
  const [recentSearches, setRecentSearches] = useState<string[]>([
    'Goa, India',
    'Santa Monica, CA',
    'Jaipur, India',
  ]);
  const [guestDetails, setGuestDetails] = useState<GuestDetails>(DEFAULT_GUEST);

  const [copiedPromoCode, setCopiedPromoCode] = useState<string | null>(null);
  const [latestConfirmedId, setLatestConfirmedId] = useState<string | null>(
    null
  );
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const [showSearchEditor, setShowSearchEditor] = useState(false);

  const [notifications, setNotifications] = useState([
    {
      id: 'n1',
      title: 'Staycation Offer Unlocked',
      subtitle: 'Use code STAY20 at checkout for 20% instant savings.',
      time: 'Just now',
    },
    {
      id: 'n2',
      title: 'Upcoming Stay Reminder',
      subtitle: 'Grand Luxe Urban Resort check-in opens Oct 12.',
      time: '2h ago',
    },
  ]);

  const hasHydratedRef = React.useRef(false);

  // Hydrate persisted user data once on mount
  useEffect(() => {
    const timer = setTimeout(() => {
      try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw) as Partial<PersistedState>;
          if (Array.isArray(parsed.bookings)) setBookings(parsed.bookings);
          if (Array.isArray(parsed.savedHotelIds))
            setSavedHotelIds(parsed.savedHotelIds);
          if (parsed.currency === 'INR' || parsed.currency === 'USD')
            setCurrency(parsed.currency);
          if (typeof parsed.isDark === 'boolean') setIsDark(parsed.isDark);
          if (Array.isArray(parsed.recentSearches))
            setRecentSearches(parsed.recentSearches);
          if (parsed.guestDetails) setGuestDetails(parsed.guestDetails);
        }
      } catch {
        // Ignore corrupt storage
      } finally {
        hasHydratedRef.current = true;
      }
    }, 0);
    return () => clearTimeout(timer);
  }, []);

  // Sync dark class and persist changes
  useEffect(() => {
    if (isDark) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
    if (!hasHydratedRef.current) return;
    try {
      const payload: PersistedState = {
        bookings,
        savedHotelIds,
        currency,
        isDark,
        recentSearches,
        guestDetails,
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch {
      // Ignore storage quota errors
    }
  }, [bookings, savedHotelIds, currency, isDark, recentSearches, guestDetails]);

  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => {
      setToastMsg((curr) => (curr === msg ? null : curr));
    }, 2800);
  };

  const navigateTo = (next: AppView) => {
    setViewHistory((prev) => [...prev, next]);
    setActiveView(next);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleBack = () => {
    setViewHistory((prev) => {
      if (prev.length <= 1) {
        setActiveView('explore');
        return ['explore'];
      }
      const nextHist = prev.slice(0, -1);
      setActiveView(nextHist[nextHist.length - 1]);
      return nextHist;
    });
  };

  const handleExecuteSearch = (destinationOverride?: string) => {
    const targetDest =
      destinationOverride !== undefined
        ? destinationOverride
        : searchCriteria.destination;

    setSearchCriteria((prev) => ({ ...prev, destination: targetDest }));
    if (targetDest.trim()) {
      setRecentSearches((prev) =>
        [targetDest, ...prev.filter((d) => d !== targetDest)].slice(0, 5)
      );
    }
    navigateTo('search');
  };

  const handleSelectHotel = (hotelId: string) => {
    const hotel = HOTELS.find((h) => h.id === hotelId) ?? HOTELS[0];
    setSelectedHotelId(hotel.id);
    setSelectedRoomId(hotel.rooms[0].id);
    navigateTo('details');
  };

  const handleToggleSave = (hotelId: string) => {
    setSavedHotelIds((prev) => {
      const exists = prev.includes(hotelId);
      const next = exists
        ? prev.filter((id) => id !== hotelId)
        : [...prev, hotelId];
      showToast(exists ? 'Removed from Saved Stays' : 'Saved to your wishlist');
      return next;
    });
  };

  const handleCopyPromo = (code: string) => {
    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      navigator.clipboard.writeText(code).catch(() => {});
    }
    setCopiedPromoCode(code);
    showToast(`Promo code ${code} copied & ready for checkout`);
  };

  const handleContinueToCheckout = (room: RoomOption) => {
    setSelectedRoomId(room.id);
    navigateTo('checkout');
  };

  const handleCompleteBooking = (payload: {
    promoCode?: string;
    totalInr: number;
    paymentMethod: string;
  }) => {
    const hotel = HOTELS.find((h) => h.id === selectedHotelId) ?? HOTELS[0];
    const room =
      hotel.rooms.find((r) => r.id === selectedRoomId) ?? hotel.rooms[0];
    const nights = calculateNights(
      searchCriteria.checkIn,
      searchCriteria.checkOut
    );
    const id = `SE-${Math.floor(100000 + Math.random() * 900000)}`;

    const newBooking: BookingRecord = {
      id,
      hotelId: hotel.id,
      hotelName: hotel.name,
      hotelImage: hotel.image,
      location: hotel.locationLabel,
      roomName: room.name,
      checkIn: searchCriteria.checkIn,
      checkOut: searchCriteria.checkOut,
      nights,
      guestsLabel: `${searchCriteria.adults + searchCriteria.children} Guests · ${searchCriteria.rooms} ${
        searchCriteria.rooms === 1 ? 'Room' : 'Rooms'
      }`,
      totalInr: payload.totalInr,
      status: 'upcoming',
      guestName: `${guestDetails.title} ${guestDetails.fullName}`,
      guestEmail: guestDetails.email,
      specialRequests: guestDetails.specialRequests,
      promoCode: payload.promoCode,
      paymentMethod: payload.paymentMethod,
      createdAt: new Date().toISOString().slice(0, 10),
      checkInInstructions: 'Standard 3:00 PM • ID required',
    };

    setBookings((prev) => [newBooking, ...prev]);
    setLatestConfirmedId(id);
    setNotifications((prev) => [
      {
        id: `notif-${id}`,
        title: 'Booking Confirmed',
        subtitle: `${hotel.name} (#${id}) added to My Trips.`,
        time: 'Just now',
      },
      ...prev,
    ]);
    navigateTo('trips');
  };

  const handleModifyBooking = (
    bookingId: string,
    updates: {
      checkIn: string;
      checkOut: string;
      specialRequests: string[];
    }
  ) => {
    setBookings((prev) =>
      prev.map((b) =>
        b.id === bookingId
          ? {
              ...b,
              checkIn: updates.checkIn,
              checkOut: updates.checkOut,
              nights: calculateNights(updates.checkIn, updates.checkOut),
              specialRequests: updates.specialRequests,
            }
          : b
      )
    );
    showToast(`Booking #${bookingId} updated`);
  };

  const handleCancelBooking = (bookingId: string) => {
    setBookings((prev) =>
      prev.map((b) => (b.id === bookingId ? { ...b, status: 'cancelled' } : b))
    );
    showToast(`Reservation #${bookingId} cancelled`);
  };

  const activeHotel =
    HOTELS.find((h) => h.id === selectedHotelId) ?? HOTELS[0];
  const activeRoom =
    activeHotel.rooms.find((r) => r.id === selectedRoomId) ??
    activeHotel.rooms[0];

  const savedHotels = HOTELS.filter((h) => savedHotelIds.includes(h.id));
  const upcomingTripsCount = bookings.filter(
    (b) => b.status === 'upcoming'
  ).length;

  return (
    <NavigationShell
      activeView={activeView}
      onNavigate={navigateTo}
      onBack={handleBack}
      currency={currency}
      onToggleCurrency={() =>
        setCurrency((c) => (c === 'INR' ? 'USD' : 'INR'))
      }
      isDark={isDark}
      onToggleDark={() => setIsDark((d) => !d)}
      searchCriteria={searchCriteria}
      onOpenSearchEditor={() => setShowSearchEditor(true)}
      savedCount={savedHotels.length}
      upcomingTripsCount={upcomingTripsCount}
      notifications={notifications}
      onClearNotifications={() => setNotifications([])}
    >
      <AnimatePresence mode="wait">
        <motion.div
          key={activeView}
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
        >
          {activeView === 'explore' && (
            <ExploreView
              searchCriteria={searchCriteria}
              onUpdateSearch={setSearchCriteria}
              onExecuteSearch={handleExecuteSearch}
              promos={PROMO_OFFERS}
              destinations={TOP_DESTINATIONS}
              hotels={HOTELS}
              savedHotelIds={savedHotelIds}
              onToggleSave={handleToggleSave}
              onSelectHotel={handleSelectHotel}
              currency={currency}
              onCopyPromo={handleCopyPromo}
              copiedPromoCode={copiedPromoCode}
            />
          )}

          {activeView === 'search' && (
            <SearchResultsView
              hotels={HOTELS}
              searchCriteria={searchCriteria}
              savedHotelIds={savedHotelIds}
              onToggleSave={handleToggleSave}
              onSelectHotel={handleSelectHotel}
              currency={currency}
              onOpenSearchEditor={() => setShowSearchEditor(true)}
            />
          )}

          {activeView === 'details' && (
            <HotelDetailsView
              hotel={activeHotel}
              selectedRoomId={activeRoom.id}
              onSelectRoom={setSelectedRoomId}
              searchCriteria={searchCriteria}
              currency={currency}
              isSaved={savedHotelIds.includes(activeHotel.id)}
              onToggleSave={handleToggleSave}
              onBack={handleBack}
              onContinueToCheckout={handleContinueToCheckout}
              onShareHotel={(h) => {
                if (typeof navigator !== 'undefined' && navigator.clipboard) {
                  navigator.clipboard
                    .writeText(window.location.href)
                    .catch(() => {});
                }
                showToast(`Link copied for ${h.name}`);
              }}
            />
          )}

          {activeView === 'checkout' && (
            <CheckoutView
              hotel={activeHotel}
              room={activeRoom}
              searchCriteria={searchCriteria}
              currency={currency}
              promos={PROMO_OFFERS}
              initialPromoCode={copiedPromoCode}
              guestDetails={guestDetails}
              onUpdateGuest={setGuestDetails}
              onCompleteBooking={handleCompleteBooking}
            />
          )}

          {activeView === 'trips' && (
            <TripsView
              bookings={bookings}
              latestConfirmedId={latestConfirmedId}
              onDismissConfirmation={() => setLatestConfirmedId(null)}
              currency={currency}
              onModifyBooking={handleModifyBooking}
              onCancelBooking={handleCancelBooking}
              onBookAgain={handleSelectHotel}
              onExploreHotels={() => navigateTo('explore')}
            />
          )}

          {activeView === 'saved' && (
            <SavedView
              savedHotels={savedHotels}
              currency={currency}
              onToggleSave={handleToggleSave}
              onSelectHotel={handleSelectHotel}
              onExploreHotels={() => navigateTo('explore')}
            />
          )}

          {activeView === 'profile' && (
            <ProfileView
              guestDetails={guestDetails}
              bookings={bookings}
              savedCount={savedHotels.length}
              currency={currency}
              onToggleCurrency={() =>
                setCurrency((c) => (c === 'INR' ? 'USD' : 'INR'))
              }
              isDark={isDark}
              onToggleDark={() => setIsDark((d) => !d)}
              recentSearches={recentSearches}
              onRunRecentSearch={(dest) => handleExecuteSearch(dest)}
              onOpenTrips={() => navigateTo('trips')}
              onOpenSaved={() => navigateTo('saved')}
            />
          )}
        </motion.div>
      </AnimatePresence>

      {/* Search Criteria Editor Modal */}
      {showSearchEditor && (
        <div
          className="fixed inset-0 z-50 bg-black/55 backdrop-blur-xs flex items-end md:items-center justify-center p-0 md:p-4"
          onClick={() => setShowSearchEditor(false)}
        >
          <div
            className="w-full md:max-w-md bg-surface-container-lowest dark:bg-[#1e2328] rounded-t-3xl md:rounded-2xl p-5 md:p-6 space-y-4 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="w-10 h-1.5 bg-outline-variant/50 rounded-full mx-auto md:hidden" />
            <div className="flex items-center justify-between">
              <h3 className="font-display text-lg font-bold">
                Edit Search Details
              </h3>
              <button
                type="button"
                onClick={() => setShowSearchEditor(false)}
                className="w-9 h-9 rounded-full flex items-center justify-center hover:bg-surface-container dark:hover:bg-white/10"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3">
              <div>
                <label className="block text-xs text-on-surface-variant dark:text-slate-400 mb-1">
                  Destination
                </label>
                <div className="flex items-center gap-2 rounded-xl border border-outline-variant bg-surface dark:bg-white/5 px-3 py-2.5">
                  <MapPin className="w-4 h-4 text-primary shrink-0" />
                  <input
                    type="text"
                    value={searchCriteria.destination}
                    onChange={(e) =>
                      setSearchCriteria({
                        ...searchCriteria,
                        destination: e.target.value,
                      })
                    }
                    placeholder="Any city or resort"
                    className="w-full bg-transparent text-sm font-semibold focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs text-on-surface-variant dark:text-slate-400 mb-1">
                    Check-in
                  </label>
                  <div className="flex items-center gap-2 rounded-xl border border-outline-variant bg-surface dark:bg-white/5 px-2.5 py-2">
                    <CalendarDays className="w-4 h-4 text-primary shrink-0" />
                    <input
                      type="date"
                      value={searchCriteria.checkIn}
                      onChange={(e) =>
                        setSearchCriteria({
                          ...searchCriteria,
                          checkIn: e.target.value,
                        })
                      }
                      className="w-full bg-transparent text-xs font-semibold focus:outline-none"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs text-on-surface-variant dark:text-slate-400 mb-1">
                    Check-out
                  </label>
                  <div className="flex items-center gap-2 rounded-xl border border-outline-variant bg-surface dark:bg-white/5 px-2.5 py-2">
                    <CalendarDays className="w-4 h-4 text-primary shrink-0" />
                    <input
                      type="date"
                      value={searchCriteria.checkOut}
                      min={searchCriteria.checkIn}
                      onChange={(e) =>
                        setSearchCriteria({
                          ...searchCriteria,
                          checkOut: e.target.value,
                        })
                      }
                      className="w-full bg-transparent text-xs font-semibold focus:outline-none"
                    />
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs text-on-surface-variant dark:text-slate-400 mb-1">
                    Adults
                  </label>
                  <div className="flex items-center gap-2 rounded-xl border border-outline-variant bg-surface dark:bg-white/5 px-3 py-2">
                    <Users className="w-4 h-4 text-primary shrink-0" />
                    <input
                      type="number"
                      min={1}
                      max={8}
                      value={searchCriteria.adults}
                      onChange={(e) =>
                        setSearchCriteria({
                          ...searchCriteria,
                          adults: Math.max(1, Number(e.target.value) || 1),
                        })
                      }
                      className="w-full bg-transparent text-sm font-semibold focus:outline-none"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs text-on-surface-variant dark:text-slate-400 mb-1">
                    Rooms
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={5}
                    value={searchCriteria.rooms}
                    onChange={(e) =>
                      setSearchCriteria({
                        ...searchCriteria,
                        rooms: Math.max(1, Number(e.target.value) || 1),
                      })
                    }
                    className="w-full rounded-xl border border-outline-variant bg-surface dark:bg-white/5 px-3 py-2 text-sm font-semibold focus:outline-none"
                  />
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                setShowSearchEditor(false);
                handleExecuteSearch();
              }}
              className="w-full bg-primary text-on-primary font-semibold py-3 rounded-xl hover:bg-primary-container transition-colors"
            >
              Update Results
            </button>
          </div>
        </div>
      )}

      {/* Non-intrusive Feedback Toast */}
      {toastMsg && (
        <div className="fixed bottom-24 md:bottom-6 left-1/2 -translate-x-1/2 z-50 bg-inverse-surface text-inverse-on-surface px-4 py-2.5 rounded-full shadow-xl text-xs font-semibold whitespace-nowrap">
          {toastMsg}
        </div>
      )}
    </NavigationShell>
  );
}
