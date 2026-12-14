'use client';

import React, { useState } from 'react';
import {
  ArrowLeft,
  Bell,
  Compass,
  Heart,
  Luggage,
  Menu,
  Moon,
  Pencil,
  Search,
  ShieldCheck,
  Sun,
  User,
  X,
} from 'lucide-react';
import { AppView, CurrencyCode, SearchCriteria } from '@/lib/types';
import { formatDateRangeShort } from '@/lib/currency';

interface NavigationShellProps {
  activeView: AppView;
  onNavigate: (view: AppView) => void;
  onBack: () => void;
  currency: CurrencyCode;
  onToggleCurrency: () => void;
  isDark: boolean;
  onToggleDark: () => void;
  searchCriteria: SearchCriteria;
  onOpenSearchEditor?: () => void;
  savedCount: number;
  upcomingTripsCount: number;
  notifications: { id: string; title: string; subtitle: string; time: string }[];
  onClearNotifications: () => void;
  children: React.ReactNode;
}

export default function NavigationShell({
  activeView,
  onNavigate,
  onBack,
  currency,
  onToggleCurrency,
  isDark,
  onToggleDark,
  searchCriteria,
  onOpenSearchEditor,
  savedCount,
  upcomingTripsCount,
  notifications,
  onClearNotifications,
  children,
}: NavigationShellProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);

  const showMobileBottomNav =
    activeView !== 'details' && activeView !== 'checkout';

  const totalGuests = searchCriteria.adults + searchCriteria.children;

  const navItems: {
    id: AppView;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
    badge?: number;
  }[] = [
    { id: 'explore', label: 'Explore', icon: Compass },
    { id: 'search', label: 'Search', icon: Search },
    {
      id: 'trips',
      label: 'Trips',
      icon: Luggage,
      badge: upcomingTripsCount > 0 ? upcomingTripsCount : undefined,
    },
    {
      id: 'saved',
      label: 'Saved',
      icon: Heart,
      badge: savedCount > 0 ? savedCount : undefined,
    },
    { id: 'profile', label: 'Profile', icon: User },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-surface dark:bg-[#121518] text-on-surface dark:text-[#eff1f4]">
      {/* Desktop Top Navigation Bar (3-Zone Contract) */}
      <header className="hidden md:flex sticky top-0 z-40 w-full bg-surface-container-lowest/95 dark:bg-inverse-surface/95 backdrop-blur-md border-b border-outline-variant/30 dark:border-white/10">
        <div className="max-w-7xl w-full mx-auto px-6 h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Brand Wordmark */}
          <button
            type="button"
            onClick={() => onNavigate('explore')}
            className="font-display text-2xl font-bold tracking-tight text-primary dark:text-inverse-primary whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-primary rounded"
          >
            StayEase
          </button>

          {/* Zone 2: Concise single-line navigation links */}
          <nav
            aria-label="Primary Navigation"
            className="flex items-center gap-6 text-sm font-medium"
          >
            {navItems.map((item) => {
              const isActive =
                activeView === item.id ||
                (activeView === 'details' && item.id === 'search') ||
                (activeView === 'checkout' && item.id === 'search');
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onNavigate(item.id)}
                  className={`whitespace-nowrap shrink-0 py-1.5 border-b-2 transition-colors ${
                    isActive
                      ? 'border-primary text-primary dark:text-inverse-primary dark:border-inverse-primary font-semibold'
                      : 'border-transparent text-on-surface-variant dark:text-slate-300 hover:text-on-surface dark:hover:text-white'
                  }`}
                >
                  {item.label}
                  {item.badge ? ` (${item.badge})` : ''}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: Single Primary Action Cluster */}
          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={onToggleCurrency}
              className="px-3.5 py-2 rounded-lg bg-surface-container-high dark:bg-white/10 text-on-surface dark:text-white text-xs font-semibold whitespace-nowrap shrink-0 hover:bg-surface-variant dark:hover:bg-white/20 transition-colors"
              aria-label="Switch currency"
            >
              {currency} · EN
            </button>
            <button
              type="button"
              onClick={onToggleDark}
              className="w-10 h-10 rounded-full flex items-center justify-center hover:bg-surface-container dark:hover:bg-white/10 transition-colors"
              aria-label="Toggle color theme"
            >
              {isDark ? (
                <Sun className="w-5 h-5 text-amber-400" />
              ) : (
                <Moon className="w-5 h-5 text-on-surface-variant" />
              )}
            </button>
            <button
              type="button"
              onClick={() => setNotifOpen((prev) => !prev)}
              className="w-10 h-10 rounded-full flex items-center justify-center hover:bg-surface-container dark:hover:bg-white/10 transition-colors relative"
              aria-label="Notifications"
            >
              <Bell className="w-5 h-5" />
              {notifications.length > 0 && (
                <span className="absolute top-2.5 right-2.5 w-2 h-2 rounded-full bg-secondary" />
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Top App Bar (varies cleanly by view per Stitch specs) */}
      {activeView !== 'details' && (
        <header className="md:hidden sticky top-0 z-40 w-full bg-surface/95 dark:bg-inverse-surface/95 backdrop-blur-md shadow-xs border-b border-outline-variant/20 dark:border-white/10">
          {activeView === 'search' ? (
            <div className="flex items-center justify-between px-4 h-14 gap-2">
              <button
                type="button"
                onClick={onBack}
                aria-label="Go back"
                className="w-11 h-11 flex items-center justify-center rounded-full hover:bg-surface-container dark:hover:bg-white/10 transition-colors shrink-0"
              >
                <ArrowLeft className="w-5 h-5" />
              </button>
              <button
                type="button"
                onClick={onOpenSearchEditor}
                className="flex items-center bg-surface-container dark:bg-white/10 px-3 py-2 rounded-full gap-2 shadow-xs border border-outline-variant/30 dark:border-white/15 flex-1 min-w-0 hover:bg-surface-container-high transition-colors"
              >
                <span className="font-display font-semibold text-xs text-on-surface dark:text-white truncate">
                  {searchCriteria.destination.split(',')[0]} ·{' '}
                  {formatDateRangeShort(
                    searchCriteria.checkIn,
                    searchCriteria.checkOut
                  )}{' '}
                  · {totalGuests} Guests
                </span>
                <Pencil className="w-3.5 h-3.5 text-primary dark:text-inverse-primary shrink-0 ml-auto" />
              </button>
              <button
                type="button"
                onClick={() => setNotifOpen((prev) => !prev)}
                aria-label="Notifications"
                className="w-11 h-11 flex items-center justify-center rounded-full hover:bg-surface-container dark:hover:bg-white/10 transition-colors relative shrink-0"
              >
                <Bell className="w-5 h-5" />
                {notifications.length > 0 && (
                  <span className="absolute top-2.5 right-2.5 w-2 h-2 rounded-full bg-secondary" />
                )}
              </button>
            </div>
          ) : activeView === 'checkout' ? (
            <div className="flex items-center justify-between px-4 h-14">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={onBack}
                  aria-label="Go back"
                  className="w-11 h-11 flex items-center justify-center rounded-full hover:bg-surface-container dark:hover:bg-white/10 transition-colors"
                >
                  <ArrowLeft className="w-5 h-5" />
                </button>
                <h1 className="font-display text-lg font-bold text-on-surface dark:text-white">
                  Review &amp; Checkout
                </h1>
              </div>
              <div
                className="w-10 h-10 flex items-center justify-center rounded-full text-primary dark:text-inverse-primary"
                title="256-bit Encrypted Checkout"
              >
                <ShieldCheck className="w-5 h-5" />
              </div>
            </div>
          ) : (
            <div className="flex items-center justify-between px-4 h-14">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setMenuOpen(true)}
                  aria-label="Menu"
                  className="w-11 h-11 flex items-center justify-center rounded-full hover:bg-surface-container dark:hover:bg-white/10 transition-colors"
                >
                  <Menu className="w-5 h-5" />
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('explore')}
                  className="font-display text-[22px] font-bold tracking-tight text-primary dark:text-inverse-primary"
                >
                  StayEase
                </button>
              </div>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={onToggleCurrency}
                  className="bg-surface-container-high dark:bg-white/10 text-on-surface dark:text-white text-xs font-semibold px-3 py-1.5 rounded-full hover:bg-surface-variant transition-colors min-h-[36px]"
                >
                  {currency} · EN
                </button>
                <button
                  type="button"
                  onClick={() => setNotifOpen((prev) => !prev)}
                  aria-label="Notifications"
                  className="w-11 h-11 flex items-center justify-center rounded-full hover:bg-surface-container dark:hover:bg-white/10 transition-colors relative"
                >
                  <Bell className="w-5 h-5" />
                  {notifications.length > 0 && (
                    <span className="absolute top-2.5 right-2.5 w-2 h-2 rounded-full bg-secondary" />
                  )}
                </button>
              </div>
            </div>
          )}
        </header>
      )}

      {/* Notifications Popover */}
      {notifOpen && (
        <div
          className="fixed inset-0 z-50"
          onClick={() => setNotifOpen(false)}
        >
          <div
            className="absolute top-16 right-4 md:right-8 w-80 bg-surface-container-lowest dark:bg-[#1e2328] rounded-2xl shadow-xl border border-outline-variant/40 dark:border-white/10 p-4 space-y-3"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h3 className="font-display font-semibold text-sm">
                Notifications
              </h3>
              {notifications.length > 0 && (
                <button
                  type="button"
                  onClick={onClearNotifications}
                  className="text-xs font-semibold text-primary dark:text-inverse-primary hover:underline"
                >
                  Clear all
                </button>
              )}
            </div>
            {notifications.length === 0 ? (
              <p className="text-xs text-on-surface-variant dark:text-slate-400 py-4 text-center">
                You&apos;re all caught up on deals and trip alerts.
              </p>
            ) : (
              <div className="space-y-2.5 max-h-64 overflow-y-auto">
                {notifications.map((n) => (
                  <div
                    key={n.id}
                    className="p-2.5 rounded-xl bg-surface-container-low dark:bg-white/5 text-xs space-y-1"
                  >
                    <div className="flex justify-between items-center gap-2">
                      <span className="font-semibold text-on-surface dark:text-white">
                        {n.title}
                      </span>
                      <span className="text-[10px] text-outline shrink-0">
                        {n.time}
                      </span>
                    </div>
                    <p className="text-on-surface-variant dark:text-slate-300">
                      {n.subtitle}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Mobile Slide-Over Menu Drawer */}
      {menuOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex"
          onClick={() => setMenuOpen(false)}
        >
          <aside
            className="w-72 bg-surface-container-lowest dark:bg-[#1a1f24] h-full p-5 flex flex-col justify-between shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <span className="font-display text-2xl font-bold text-primary dark:text-inverse-primary">
                  StayEase
                </span>
                <button
                  type="button"
                  onClick={() => setMenuOpen(false)}
                  aria-label="Close menu"
                  className="w-10 h-10 rounded-full flex items-center justify-center hover:bg-surface-container dark:hover:bg-white/10"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              <nav className="space-y-1">
                {navItems.map((item) => {
                  const Icon = item.icon;
                  const active = activeView === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        onNavigate(item.id);
                        setMenuOpen(false);
                      }}
                      className={`w-full flex items-center justify-between px-3.5 py-3 rounded-xl text-sm font-semibold transition-colors ${
                        active
                          ? 'bg-primary-fixed text-on-primary-fixed'
                          : 'hover:bg-surface-container dark:hover:bg-white/5 text-on-surface dark:text-white'
                      }`}
                    >
                      <span className="flex items-center gap-3">
                        <Icon className="w-4 h-4" />
                        {item.label}
                      </span>
                      {item.badge ? (
                        <span className="text-xs font-bold tabular-nums">
                          {item.badge}
                        </span>
                      ) : null}
                    </button>
                  );
                })}
              </nav>
            </div>

            <div className="space-y-3 pt-4 border-t border-outline-variant/30 dark:border-white/10">
              <button
                type="button"
                onClick={onToggleCurrency}
                className="w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl bg-surface-container-low dark:bg-white/5 text-sm font-semibold"
              >
                <span>Display Currency</span>
                <span className="text-primary dark:text-inverse-primary">
                  {currency}
                </span>
              </button>
              <button
                type="button"
                onClick={onToggleDark}
                className="w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl bg-surface-container-low dark:bg-white/5 text-sm font-semibold"
              >
                <span>Appearance</span>
                <span className="flex items-center gap-1.5 text-primary dark:text-inverse-primary">
                  {isDark ? (
                    <>
                      <Moon className="w-4 h-4" /> Dark
                    </>
                  ) : (
                    <>
                      <Sun className="w-4 h-4" /> Light
                    </>
                  )}
                </span>
              </button>
            </div>
          </aside>
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 w-full">{children}</div>

      {/* Mobile Fixed Bottom Navigation Bar */}
      {showMobileBottomNav && (
        <nav
          aria-label="Bottom Navigation"
          className="md:hidden fixed bottom-0 left-0 right-0 z-40 grid grid-cols-5 items-center px-1.5 py-1.5 pb-safe bg-surface/95 dark:bg-inverse-surface/95 backdrop-blur-md border-t border-outline-variant/25 dark:border-white/10 shadow-lg"
        >
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeView === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onNavigate(item.id)}
                className={`flex flex-col items-center justify-center min-h-[48px] py-1.5 rounded-2xl transition-all active:scale-95 relative ${
                  isActive
                    ? 'bg-secondary-container dark:bg-secondary text-on-secondary-container dark:text-on-secondary font-bold'
                    : 'text-on-surface-variant dark:text-slate-300 hover:bg-surface-container dark:hover:bg-white/10'
                }`}
              >
                <Icon className="w-5 h-5" />
                <span className="text-[11px] font-semibold mt-0.5 leading-none">
                  {item.label}
                </span>
              </button>
            );
          })}
        </nav>
      )}
    </div>
  );
}
