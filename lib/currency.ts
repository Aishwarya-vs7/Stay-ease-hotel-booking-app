import { CurrencyCode } from './types';

const INR_PER_USD = 84;

export function formatMoney(amountInr: number, currency: CurrencyCode): string {
  if (currency === 'USD') {
    const usd = Math.round(amountInr / INR_PER_USD);
    return `$${usd.toLocaleString('en-US')}`;
  }
  return `₹${Math.round(amountInr).toLocaleString('en-IN')}`;
}

export function formatMoneyDetailed(amountInr: number, currency: CurrencyCode): string {
  if (currency === 'USD') {
    const usd = amountInr / INR_PER_USD;
    return `$${usd.toLocaleString('en-US', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })}`;
  }
  return `₹${Math.round(amountInr).toLocaleString('en-IN')}`;
}

export function calculateNights(checkIn: string, checkOut: string): number {
  const start = new Date(`${checkIn}T00:00:00`);
  const end = new Date(`${checkOut}T00:00:00`);
  const diff = Math.round((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24));
  return Number.isFinite(diff) && diff > 0 ? diff : 1;
}

export function formatDateRangeShort(checkIn: string, checkOut: string): string {
  const start = new Date(`${checkIn}T00:00:00`);
  const end = new Date(`${checkOut}T00:00:00`);
  const opts: Intl.DateTimeFormatOptions = { day: '2-digit', month: 'short' };
  if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) {
    return '14 Aug – 17 Aug';
  }
  const s = start.toLocaleDateString('en-GB', opts);
  const e = end.toLocaleDateString('en-GB', opts);
  return `${s} – ${e}`;
}

export function formatSingleDate(dateStr: string): string {
  const d = new Date(`${dateStr}T00:00:00`);
  if (Number.isNaN(d.getTime())) return dateStr;
  return d.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}
