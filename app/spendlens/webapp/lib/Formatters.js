// © 2026 ASAPIO GmbH. Licensed under Proprietary License.
sap.ui.define([], function () {
  'use strict';

  // Locale follows the user's browser/OS setting (navigator.language).
  // Falls back to 'de-DE' in non-browser environments (e.g. unit tests).
  let _locale = (typeof navigator !== 'undefined' && navigator.language) ? navigator.language : 'de-DE';

  /** Override the formatting locale. Useful for testing or explicit user preference. */
  function setLocale(loc) { if (loc) _locale = loc; }

  function currency(value, cur, decimals = 0) {
    if (value == null || isNaN(value)) return '—';
    const n = Number(value);
    const c = cur || 'EUR';
    try {
      return new Intl.NumberFormat(_locale, {
        style: 'currency', currency: c,
        minimumFractionDigits: decimals, maximumFractionDigits: decimals
      }).format(n);
    } catch {
      return `${n.toLocaleString(_locale, { minimumFractionDigits: decimals, maximumFractionDigits: decimals })} ${c}`;
    }
  }

  function compact(value, cur) {
    if (value == null || isNaN(value)) return '—';
    const n = Number(value);
    if (Math.abs(n) >= 1e9) return currency(n / 1e9, cur, 2).replace(/\s*[A-Z]{3}/, '') + 'B ' + (cur || '');
    if (Math.abs(n) >= 1e6) return currency(n / 1e6, cur, 2).replace(/\s*[A-Z]{3}/, '') + 'M ' + (cur || '');
    if (Math.abs(n) >= 1e3) return currency(n / 1e3, cur, 1).replace(/\s*[A-Z]{3}/, '') + 'K ' + (cur || '');
    return currency(n, cur, 0);
  }

  function number(value, decimals = 0) {
    if (value == null || isNaN(value)) return '—';
    return Number(value).toLocaleString(_locale, { minimumFractionDigits: decimals, maximumFractionDigits: decimals });
  }

  function percent(value, decimals = 1) {
    if (value == null || isNaN(value)) return '—';
    return `${Number(value).toFixed(decimals)} %`;
  }

  function date(value) {
    if (!value) return '—';
    const d = new Date(value + (value.length === 10 ? 'T00:00:00' : ''));
    if (isNaN(d)) return value;
    return d.toLocaleDateString(_locale, { year: 'numeric', month: '2-digit', day: '2-digit' });
  }

  function relativeDate(value) {
    if (!value) return '—';
    const d = new Date(value);
    if (isNaN(d)) return value;
    const diff = Math.round((d - new Date()) / 86400000);
    if (diff === 0) return 'Today';
    if (diff === -1) return 'Yesterday';
    if (diff < 0) return `${Math.abs(diff)}d ago`;
    return `in ${diff}d`;
  }

  function delta(current, prior) {
    if (prior == null || prior === 0 || current == null) return null;
    return ((Number(current) - Number(prior)) / Math.abs(Number(prior))) * 100;
  }

  function deltaBadge(current, prior, invertColors, mode) {
    if (current == null || prior == null || prior === 0) return '';
    let label, up;
    if (mode === 'pp') {
      const diff = Number(current) - Number(prior);
      if (!isFinite(diff)) return '';
      up = diff >= 0;
      label = `${Math.abs(diff).toFixed(1)} pp`;
    } else {
      const pct = delta(current, prior);
      if (pct == null) return '';
      up = pct >= 0;
      label = `${Math.abs(pct).toFixed(1)} %`;
    }
    const good = invertColors ? !up : up;
    const cls = good ? 'sl-delta-up' : 'sl-delta-down';
    const arrow = up ? '▲' : '▼';
    return `<span class="${cls}" aria-label="${up ? 'up' : 'down'} ${label}">${arrow} ${label}</span>`;
  }

  function poStatusBadge(row) {
    if (row.PurchasingProcessingStatus === 'B') return { text: 'Blocked', cls: 'sl-badge-error' };
    if (row.ReleaseIsNotCompleted) return { text: 'Pending Release', cls: 'sl-badge-warning' };
    if (row.IsCompletelyDelivered && row.IsFinallyInvoiced) return { text: 'Closed', cls: 'sl-badge-neutral' };
    if (row.IsCompletelyDelivered) return { text: 'Delivered', cls: 'sl-badge-success' };
    if (row.IsFinallyInvoiced) return { text: 'Invoiced', cls: 'sl-badge-info' };
    const today = new Date().toISOString().split('T')[0];
    if (row.GoodsReceiptLatestCreationDate && row.GoodsReceiptLatestCreationDate < today) {
      return { text: 'Overdue', cls: 'sl-badge-error' };
    }
    return { text: 'Open', cls: 'sl-badge-info' };
  }

  /** Format NetPaymentDays integer as "NET30", "NET60", etc. Returns "—" if absent. */
  function paymentTerms(days) {
    if (days == null || days === '' || isNaN(Number(days))) return '—';
    const d = Number(days);
    if (d === 0) return 'Immediate';
    return `NET${d}`;
  }

  return { currency, compact, number, percent, date, relativeDate, delta, deltaBadge, poStatusBadge, paymentTerms, setLocale };
});
