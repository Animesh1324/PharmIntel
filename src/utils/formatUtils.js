export function formatCurrency(value, currency = 'INR') {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency,
    maximumFractionDigits: 0,
  }).format(Number.isFinite(value) ? value : 0);
}

export function formatDate(value) {
  if (!value) {
    return 'Unknown date';
  }

  const date = value instanceof Date ? value : new Date(value);
  return date.toLocaleDateString('en-IN', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

export function formatDateTime(value) {
  if (!value) {
    return 'Unknown time';
  }

  const date = value instanceof Date ? value : new Date(value);
  return date.toLocaleString('en-IN', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
}

export function titleCase(value = '') {
  return value
    .split(/\s+/)
    .filter(Boolean)
    .map((chunk) => chunk.charAt(0).toUpperCase() + chunk.slice(1).toLowerCase())
    .join(' ');
}

export function normalizeText(value = '') {
  return value
    .normalize('NFKD')
    .replace(/[^\w\s./-]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .toLowerCase();
}

export function compactNumber(value) {
  return new Intl.NumberFormat('en-IN', {
    notation: 'compact',
    maximumFractionDigits: 1,
  }).format(Number.isFinite(value) ? value : 0);
}

export function clampNumber(value, min, max) {
  return Math.min(Math.max(value, min), max);
}

export function formatFrequency(value = '') {
  const normalized = normalizeText(value);
  if (!normalized) {
    return 'As directed';
  }

  const aliases = {
    od: 'Once daily',
    bid: 'Twice daily',
    bd: 'Twice daily',
    tid: 'Three times daily',
    tds: 'Three times daily',
    qid: 'Four times daily',
    sos: 'As needed',
    hs: 'At bedtime',
  };

  return aliases[normalized] || titleCase(value);
}

export function summarizeRiskLevel(score = 0) {
  if (score >= 75) {
    return 'High';
  }
  if (score >= 45) {
    return 'Moderate';
  }
  return 'Low';
}
