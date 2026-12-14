'use client';

import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  BadgeCheck,
  Check,
  CreditCard,
  Lock,
  MapPin,
  Plus,
  Receipt,
  ShieldCheck,
  Smartphone,
  Tag,
  User,
  UtensilsCrossed,
  X,
} from 'lucide-react';
import {
  CurrencyCode,
  GuestDetails,
  Hotel,
  PromoOffer,
  RoomOption,
  SearchCriteria,
} from '@/lib/types';
import {
  calculateNights,
  formatMoneyDetailed,
  formatSingleDate,
} from '@/lib/currency';
import HotelImage from './HotelImage';

interface CheckoutViewProps {
  hotel: Hotel;
  room: RoomOption;
  searchCriteria: SearchCriteria;
  currency: CurrencyCode;
  promos: PromoOffer[];
  initialPromoCode: string | null;
  guestDetails: GuestDetails;
  onUpdateGuest: (next: GuestDetails) => void;
  onCompleteBooking: (payload: {
    promoCode?: string;
    totalInr: number;
    paymentMethod: string;
  }) => void;
}

const REQUEST_OPTIONS = [
  'Late Check-in',
  'High Floor',
  'Twin Beds',
  'Quiet Room',
];

export default function CheckoutView({
  hotel,
  room,
  searchCriteria,
  currency,
  promos,
  initialPromoCode,
  guestDetails,
  onUpdateGuest,
  onCompleteBooking,
}: CheckoutViewProps) {
  const [promoInput, setPromoInput] = useState(initialPromoCode ?? 'STAY20');
  const [appliedPromoCode, setAppliedPromoCode] = useState<string | null>(
    initialPromoCode ?? 'STAY20'
  );
  const [promoError, setPromoError] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [showPaymentSheet, setShowPaymentSheet] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState<string>(
    'Credit / Debit Card'
  );

  const nights = calculateNights(
    searchCriteria.checkIn,
    searchCriteria.checkOut
  );

  const pricing = useMemo(() => {
    const baseInr = room.priceInr * nights * searchCriteria.rooms;
    const promo = promos.find(
      (p) => p.code.toUpperCase() === (appliedPromoCode ?? '').toUpperCase()
    );
    let discountInr = 0;
    if (promo) {
      discountInr =
        promo.discountType === 'percent'
          ? Math.round((baseInr * promo.discountValue) / 100)
          : Math.min(baseInr, promo.discountValue);
    }
    const taxesInr = Math.round((baseInr - discountInr) * 0.1);
    const resortFeeInr = 650 * nights;
    const totalInr = Math.max(0, baseInr - discountInr + taxesInr + resortFeeInr);
    return {
      baseInr,
      discountInr,
      taxesInr,
      resortFeeInr,
      totalInr,
      appliedPromo: promo ?? null,
    };
  }, [room.priceInr, nights, searchCriteria.rooms, promos, appliedPromoCode]);

  const toggleSpecialRequest = (req: string) => {
    const exists = guestDetails.specialRequests.includes(req);
    onUpdateGuest({
      ...guestDetails,
      specialRequests: exists
        ? guestDetails.specialRequests.filter((r) => r !== req)
        : [...guestDetails.specialRequests, req],
    });
  };

  const handleApplyPromo = () => {
    const cleaned = promoInput.trim().toUpperCase();
    const match = promos.find((p) => p.code.toUpperCase() === cleaned);
    if (!match) {
      setPromoError('Invalid code. Try STAY20, HDFC15, or WELCOME10.');
      return;
    }
    setPromoError(null);
    setAppliedPromoCode(match.code);
  };

  const handleProceedClick = () => {
    if (!guestDetails.fullName.trim()) {
      setFormError('Please enter the primary guest full name.');
      return;
    }
    if (!guestDetails.email.trim() || !guestDetails.email.includes('@')) {
      setFormError('Please enter a valid email address for your voucher.');
      return;
    }
    if (!guestDetails.phone.trim()) {
      setFormError('Please enter a contact mobile number.');
      return;
    }
    setFormError(null);
    setShowPaymentSheet(true);
  };

  return (
    <main className="max-w-5xl mx-auto px-4 md:px-6 py-6 pb-28 md:pb-12">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column: Booking Summary + Guest Form + Requests + Promo */}
        <div className="lg:col-span-7 space-y-5">
          {/* Booking Summary Card */}
          <section className="bg-surface-container-lowest dark:bg-[#1b2025] rounded-2xl p-4 md:p-5 shadow-xs border border-outline-variant/30 dark:border-white/10 space-y-4">
            <div className="flex gap-4 items-start">
              <div className="relative w-20 h-20 rounded-xl overflow-hidden shrink-0 bg-surface-container">
                <HotelImage
                  src={hotel.image}
                  alt={hotel.name}
                  sizes="80px"
                  className="object-cover"
                />
              </div>
              <div className="flex-1 min-w-0">
                <span className="inline-block px-2.5 py-0.5 rounded bg-primary-fixed text-on-primary-fixed text-xs font-semibold mb-1">
                  {room.name}
                </span>
                <h2 className="font-display text-base font-semibold text-on-surface dark:text-white truncate">
                  {hotel.name}
                </h2>
                <p className="text-xs text-on-surface-variant dark:text-slate-400 flex items-center gap-1 mt-0.5">
                  <MapPin className="w-3.5 h-3.5 shrink-0 text-primary" />
                  <span>{hotel.locationLabel}</span>
                </p>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2 pt-3 border-t border-surface-container-high dark:border-white/10 text-center">
              <div>
                <span className="text-xs text-on-surface-variant dark:text-slate-400 block">
                  Check-in
                </span>
                <span className="text-sm font-semibold text-on-surface dark:text-white tabular-nums">
                  {formatSingleDate(searchCriteria.checkIn)}
                </span>
              </div>
              <div className="border-x border-surface-container-high dark:border-white/10">
                <span className="text-xs text-on-surface-variant dark:text-slate-400 block">
                  Check-out
                </span>
                <span className="text-sm font-semibold text-on-surface dark:text-white tabular-nums">
                  {formatSingleDate(searchCriteria.checkOut)}
                </span>
              </div>
              <div>
                <span className="text-xs text-on-surface-variant dark:text-slate-400 block">
                  Duration
                </span>
                <span className="text-sm font-semibold text-primary dark:text-inverse-primary tabular-nums">
                  {nights} {nights === 1 ? 'Night' : 'Nights'}
                </span>
              </div>
            </div>
          </section>

          {/* Guest Information Form */}
          <section className="bg-surface-container-lowest dark:bg-[#1b2025] rounded-2xl p-4 md:p-5 shadow-xs border border-outline-variant/30 dark:border-white/10 space-y-4">
            <h3 className="font-display text-base font-semibold text-on-surface dark:text-white flex items-center gap-2">
              <User className="w-5 h-5 text-primary dark:text-inverse-primary" />
              <span>Guest Information</span>
            </h3>

            {formError && (
              <div className="p-3 rounded-xl bg-error-container text-on-error-container text-xs font-semibold">
                {formError}
              </div>
            )}

            <div className="space-y-4">
              <div className="grid grid-cols-4 gap-2">
                <div>
                  <label className="block text-xs text-on-surface-variant dark:text-slate-400 mb-1">
                    Title
                  </label>
                  <select
                    value={guestDetails.title}
                    onChange={(e) =>
                      onUpdateGuest({
                        ...guestDetails,
                        title: e.target.value as GuestDetails['title'],
                      })
                    }
                    className="w-full rounded-xl border border-outline-variant dark:border-white/15 bg-surface dark:bg-white/5 text-on-surface dark:text-white text-sm py-2.5 px-2.5 focus:border-primary focus:outline-none"
                  >
                    <option>Mr.</option>
                    <option>Ms.</option>
                    <option>Mrs.</option>
                    <option>Dr.</option>
                  </select>
                </div>
                <div className="col-span-3">
                  <label className="block text-xs text-on-surface-variant dark:text-slate-400 mb-1">
                    Full Name
                  </label>
                  <input
                    type="text"
                    value={guestDetails.fullName}
                    onChange={(e) =>
                      onUpdateGuest({
                        ...guestDetails,
                        fullName: e.target.value,
                      })
                    }
                    placeholder="Enter full name"
                    className="w-full rounded-xl border border-outline-variant dark:border-white/15 bg-surface dark:bg-white/5 text-on-surface dark:text-white text-sm py-2.5 px-3 focus:border-primary focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs text-on-surface-variant dark:text-slate-400 mb-1">
                  Email Address
                </label>
                <input
                  type="email"
                  value={guestDetails.email}
                  onChange={(e) =>
                    onUpdateGuest({ ...guestDetails, email: e.target.value })
                  }
                  placeholder="name@example.com"
                  className="w-full rounded-xl border border-outline-variant dark:border-white/15 bg-surface dark:bg-white/5 text-on-surface dark:text-white text-sm py-2.5 px-3 focus:border-primary focus:outline-none"
                />
                <p className="text-xs text-on-surface-variant dark:text-slate-400 mt-1">
                  Booking confirmation will be sent here.
                </p>
              </div>

              <div>
                <label className="block text-xs text-on-surface-variant dark:text-slate-400 mb-1">
                  Mobile Number
                </label>
                <div className="flex gap-2">
                  <select
                    value={guestDetails.countryCode}
                    onChange={(e) =>
                      onUpdateGuest({
                        ...guestDetails,
                        countryCode: e.target.value,
                      })
                    }
                    className="w-28 rounded-xl border border-outline-variant dark:border-white/15 bg-surface dark:bg-white/5 text-on-surface dark:text-white text-sm py-2.5 px-2 focus:border-primary focus:outline-none"
                  >
                    <option value="+91">+91 (IN)</option>
                    <option value="+1">+1 (US)</option>
                    <option value="+44">+44 (UK)</option>
                    <option value="+61">+61 (AU)</option>
                    <option value="+81">+81 (JP)</option>
                  </select>
                  <input
                    type="tel"
                    value={guestDetails.phone}
                    onChange={(e) =>
                      onUpdateGuest({ ...guestDetails, phone: e.target.value })
                    }
                    placeholder="Phone number"
                    className="flex-1 rounded-xl border border-outline-variant dark:border-white/15 bg-surface dark:bg-white/5 text-on-surface dark:text-white text-sm py-2.5 px-3 focus:border-primary focus:outline-none"
                  />
                </div>
              </div>
            </div>
          </section>

          {/* Special Requests */}
          <section className="bg-surface-container-lowest dark:bg-[#1b2025] rounded-2xl p-4 md:p-5 shadow-xs border border-outline-variant/30 dark:border-white/10 space-y-3">
            <h3 className="font-display text-base font-semibold text-on-surface dark:text-white flex items-center gap-2">
              <UtensilsCrossed className="w-5 h-5 text-primary dark:text-inverse-primary" />
              <span>Special Requests</span>
            </h3>
            <p className="text-xs text-on-surface-variant dark:text-slate-400">
              Select any preferences for your stay. Subject to availability.
            </p>
            <div className="flex flex-wrap gap-2 pt-1">
              {REQUEST_OPTIONS.map((req) => {
                const selected = guestDetails.specialRequests.includes(req);
                return (
                  <button
                    key={req}
                    type="button"
                    onClick={() => toggleSpecialRequest(req)}
                    className={`px-3.5 py-2 rounded-full border text-xs font-semibold flex items-center gap-1.5 transition-all ${
                      selected
                        ? 'border-primary bg-primary-fixed text-on-primary-fixed'
                        : 'border-outline-variant dark:border-white/15 bg-surface dark:bg-white/5 text-on-surface-variant dark:text-slate-300 hover:border-primary'
                    }`}
                  >
                    {selected ? (
                      <Check className="w-3.5 h-3.5" />
                    ) : (
                      <Plus className="w-3.5 h-3.5" />
                    )}
                    <span>{req}</span>
                  </button>
                );
              })}
            </div>
          </section>

          {/* Promo Code Section */}
          <section className="bg-surface-container-lowest dark:bg-[#1b2025] rounded-2xl p-4 md:p-5 shadow-xs border border-outline-variant/30 dark:border-white/10 space-y-3">
            <h3 className="font-display text-base font-semibold text-on-surface dark:text-white flex items-center gap-2">
              <Tag className="w-5 h-5 text-primary dark:text-inverse-primary" />
              <span>Promo Code</span>
            </h3>
            <div className="flex gap-2">
              <input
                type="text"
                value={promoInput}
                onChange={(e) => setPromoInput(e.target.value)}
                placeholder="STAY20, HDFC15, WELCOME10"
                className="flex-1 rounded-xl border border-outline-variant dark:border-white/15 bg-surface-container-low dark:bg-white/5 text-on-surface dark:text-white text-sm py-2.5 px-3 font-semibold uppercase tracking-wider focus:border-primary focus:outline-none"
              />
              <button
                type="button"
                onClick={handleApplyPromo}
                className="px-5 py-2.5 bg-primary text-on-primary text-sm font-semibold rounded-xl hover:bg-primary-container transition-colors"
              >
                Apply
              </button>
            </div>
            {promoError && (
              <p className="text-xs text-error font-medium">{promoError}</p>
            )}
            {pricing.appliedPromo && (
              <div className="flex items-center justify-between p-2.5 rounded-xl bg-success-container text-on-success-container">
                <div className="flex items-center gap-2">
                  <BadgeCheck className="w-4 h-4 text-success shrink-0" />
                  <span className="text-xs font-semibold tabular-nums">
                    {pricing.appliedPromo.code} Applied (-
                    {formatMoneyDetailed(pricing.discountInr, currency)})
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setAppliedPromoCode(null);
                    setPromoInput('');
                  }}
                  className="text-xs underline font-semibold hover:opacity-80"
                >
                  Remove
                </button>
              </div>
            )}
          </section>
        </div>

        {/* Right Column: Price Breakdown & Desktop CTA */}
        <div className="lg:col-span-5 space-y-5 lg:sticky lg:top-24">
          <section className="bg-surface-container-lowest dark:bg-[#1b2025] rounded-2xl p-4 md:p-6 shadow-xs border border-outline-variant/30 dark:border-white/10 space-y-3">
            <h3 className="font-display text-base font-semibold text-on-surface dark:text-white flex items-center gap-2">
              <Receipt className="w-5 h-5 text-primary dark:text-inverse-primary" />
              <span>Price Breakdown</span>
            </h3>
            <div className="space-y-2.5 text-sm pt-1">
              <div className="flex justify-between text-on-surface-variant dark:text-slate-300">
                <span>
                  Base Price ({nights} {nights === 1 ? 'night' : 'nights'} ×{' '}
                  {formatMoneyDetailed(room.priceInr * searchCriteria.rooms, currency)})
                </span>
                <span className="tabular-nums font-medium text-on-surface dark:text-white">
                  {formatMoneyDetailed(pricing.baseInr, currency)}
                </span>
              </div>
              {pricing.discountInr > 0 && pricing.appliedPromo && (
                <div className="flex justify-between text-success dark:text-emerald-400">
                  <span>Instant Discount ({pricing.appliedPromo.code})</span>
                  <span className="tabular-nums font-semibold">
                    -{formatMoneyDetailed(pricing.discountInr, currency)}
                  </span>
                </div>
              )}
              <div className="flex justify-between text-on-surface-variant dark:text-slate-300">
                <span>Taxes &amp; Service Fees</span>
                <span className="tabular-nums text-on-surface dark:text-white">
                  {formatMoneyDetailed(pricing.taxesInr, currency)}
                </span>
              </div>
              <div className="flex justify-between text-on-surface-variant dark:text-slate-300">
                <span>Resort Fee</span>
                <span className="tabular-nums text-on-surface dark:text-white">
                  {formatMoneyDetailed(pricing.resortFeeInr, currency)}
                </span>
              </div>
              <div className="pt-3 border-t border-surface-container-high dark:border-white/10 flex justify-between items-center font-display font-semibold text-on-surface dark:text-white">
                <span>Total Payable</span>
                <span className="tabular-nums text-xl font-bold text-primary dark:text-inverse-primary">
                  {formatMoneyDetailed(pricing.totalInr, currency)}
                </span>
              </div>
            </div>

            <div className="hidden lg:block pt-3">
              <button
                type="button"
                onClick={handleProceedClick}
                className="w-full py-3.5 px-6 bg-primary text-on-primary text-sm font-semibold rounded-xl hover:bg-primary-container transition-all shadow-md flex items-center justify-center gap-2"
              >
                <span>Proceed to Payment</span>
                <ArrowRight className="w-4 h-4" />
              </button>
              <p className="text-[11px] text-on-surface-variant dark:text-slate-400 flex items-center justify-center gap-1.5 mt-3">
                <ShieldCheck className="w-3.5 h-3.5 text-primary" />
                <span>Instant confirmation · No hidden booking fees</span>
              </p>
            </div>
          </section>
        </div>
      </div>

      {/* Mobile Sticky Bottom Bar */}
      <footer className="lg:hidden fixed bottom-0 left-0 w-full z-40 bg-surface/95 dark:bg-inverse-surface/95 backdrop-blur-md px-4 py-3 border-t border-surface-container-high dark:border-white/10 shadow-lg flex items-center justify-between gap-4">
        <div>
          <span className="text-xs text-on-surface-variant dark:text-slate-300 block">
            Total Payable
          </span>
          <span className="font-display text-xl font-bold text-primary dark:text-inverse-primary tabular-nums">
            {formatMoneyDetailed(pricing.totalInr, currency)}
          </span>
        </div>
        <button
          type="button"
          onClick={handleProceedClick}
          className="flex-1 max-w-[240px] py-3.5 px-5 bg-primary text-on-primary text-sm font-semibold rounded-xl hover:bg-primary-container transition-all shadow-md flex items-center justify-center gap-2"
        >
          <span>Proceed to Payment</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </footer>

      {/* Payment Confirmation Drawer / Modal */}
      {showPaymentSheet && (
        <div
          className="fixed inset-0 z-50 bg-black/55 backdrop-blur-xs flex items-end md:items-center justify-center p-0 md:p-4"
          onClick={() => setShowPaymentSheet(false)}
        >
          <div
            className="w-full md:max-w-md bg-surface-container-lowest dark:bg-[#1e2328] rounded-t-3xl md:rounded-2xl p-5 md:p-6 space-y-4 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="w-10 h-1.5 bg-outline-variant/50 rounded-full mx-auto md:hidden" />
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-display text-lg font-bold">
                  Select Payment Method
                </h3>
                <p className="text-xs text-on-surface-variant dark:text-slate-400">
                  Total due:{' '}
                  <span className="font-bold text-primary dark:text-inverse-primary tabular-nums">
                    {formatMoneyDetailed(pricing.totalInr, currency)}
                  </span>
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowPaymentSheet(false)}
                className="w-9 h-9 rounded-full flex items-center justify-center hover:bg-surface-container dark:hover:bg-white/10"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-2.5">
              {[
                {
                  id: 'Credit / Debit Card',
                  sub: 'Visa, Mastercard, RuPay · Instant discount eligible',
                  icon: CreditCard,
                },
                {
                  id: 'UPI Instant Pay',
                  sub: 'Zero convenience fee · Instant voucher',
                  icon: Smartphone,
                },
                {
                  id: 'Pay at Hotel',
                  sub: 'Reserve now, pay at check-in desk',
                  icon: Lock,
                },
              ].map((method) => {
                const Icon = method.icon;
                const active = paymentMethod === method.id;
                return (
                  <button
                    key={method.id}
                    type="button"
                    onClick={() => setPaymentMethod(method.id)}
                    className={`w-full flex items-center gap-3 p-3.5 rounded-xl border text-left transition-colors ${
                      active
                        ? 'border-primary bg-primary-fixed/40 dark:bg-primary/20'
                        : 'border-outline-variant/40 dark:border-white/15 hover:border-primary'
                    }`}
                  >
                    <div className="w-10 h-10 rounded-full bg-surface-container-low dark:bg-white/10 flex items-center justify-center shrink-0">
                      <Icon className="w-5 h-5 text-primary dark:text-inverse-primary" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="font-semibold text-sm">{method.id}</div>
                      <div className="text-xs text-on-surface-variant dark:text-slate-400">
                        {method.sub}
                      </div>
                    </div>
                    {active && <Check className="w-5 h-5 text-primary" />}
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={() => {
                setShowPaymentSheet(false);
                onCompleteBooking({
                  promoCode: pricing.appliedPromo?.code,
                  totalInr: pricing.totalInr,
                  paymentMethod,
                });
              }}
              className="w-full py-3.5 bg-success hover:opacity-95 text-on-success font-semibold rounded-xl shadow-md transition-all active:scale-[0.98]"
            >
              Confirm &amp; Pay {formatMoneyDetailed(pricing.totalInr, currency)}
            </button>
          </div>
        </div>
      )}
    </main>
  );
}
