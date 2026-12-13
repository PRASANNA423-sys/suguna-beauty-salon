/**
 * Format numeric price into Indian Rupee (INR) currency string.
 * @param {number|string} value
 * @returns {string}
 */
export function formatINR(value) {
  const numeric = Number(value);
  if (!Number.isFinite(numeric)) {
    return '₹0';
  }
  const hasFraction = Math.abs(numeric % 1) > 0.001;
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: hasFraction ? 2 : 0,
    maximumFractionDigits: 2,
  }).format(numeric);
}

/**
 * Validate external order links so only safe http/https URLs are clickable.
 * @param {string} rawUrl
 * @returns {string|null}
 */
export function getSafeExternalUrl(rawUrl) {
  if (typeof rawUrl !== 'string') return null;
  const trimmed = rawUrl.trim();
  if (!trimmed) return null;

  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.toString();
    }
    return null;
  } catch {
    return null;
  }
}
