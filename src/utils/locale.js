// Multi-Branch Enhancement
// Utility functions for local time & currency formatting based on branch info

// Multi-Branch Enhancement: Map country code/name to currency (simplified)
const COUNTRY_CURRENCY_MAP = {
  UK: 'GBP',
  UnitedKingdom: 'GBP',
  GB: 'GBP',
  France: 'EUR',
  FR: 'EUR',
  Spain: 'EUR',
  ES: 'EUR',
  USA: 'USD',
  US: 'USD'
};

export function formatLocalTime(date, timezone) { // Multi-Branch Enhancement
  try {
    return new Intl.DateTimeFormat(undefined, {
      timeZone: timezone || 'UTC',
      year: 'numeric', month: '2-digit', day: '2-digit',
      hour: '2-digit', minute: '2-digit'
    }).format(date instanceof Date ? date : new Date(date));
  } catch {
    return new Date(date).toISOString();
  }
}

export function formatCurrency(value, country) { // Multi-Branch Enhancement
  const currency = COUNTRY_CURRENCY_MAP[country] || 'USD';
  try {
    return new Intl.NumberFormat(undefined, { style: 'currency', currency }).format(value);
  } catch {
    return `${currency} ${value.toFixed(2)}`;
  }
}

export function getBranchLocaleInfo(branch) { // Multi-Branch Enhancement
  if (!branch) return { timezone: 'UTC', currency: 'USD' };
  return {
    timezone: branch.timezone || 'UTC',
    currency: COUNTRY_CURRENCY_MAP[branch.country] || 'USD'
  };
}
