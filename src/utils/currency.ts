/**
 * Currency Utility Functions
 * Format amounts in Philippine Peso (PHP/₱)
 */

/**
 * Format a number as Philippine Peso currency
 * @param amount - The amount to format
 * @param decimals - Number of decimal places (default: 2)
 * @returns Formatted currency string with ₱ symbol
 */
export function formatPeso(amount: number, decimals: number = 2): string {
  if (isNaN(amount)) return '₱0.00';
  return `₱${amount.toFixed(decimals).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}`;
}

/**
 * Format a number as Philippine Peso currency in thousands (K)
 * @param amount - The amount to format
 * @returns Formatted currency string with ₱ symbol and K suffix
 */
export function formatPesoK(amount: number): string {
  if (isNaN(amount)) return '₱0K';
  return `₱${(amount / 1000).toFixed(1)}K`;
}

/**
 * Currency symbol for Philippine Peso
 */
export const PESO_SYMBOL = '₱';

/**
 * Currency code for Philippine Peso
 */
export const CURRENCY_CODE = 'PHP';
