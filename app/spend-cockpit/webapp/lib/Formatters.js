sap.ui.define([], function () {
  'use strict';

  function currency(value, cur, decimals = 0) {
    if (value == null || isNaN(value)) return '—';
    const n = Number(value);
    const c = cur || 'EUR';
    try {
      return new Intl.NumberFormat('de-DE', {
        style: 'currency', currency: c, minimumFractionDigits: decimals, maximumFractionDigits: decimals
      }).format(n);
    } catch {
      return `${n.toLocaleString('de-DE', { minimumFractionDigits: decimals, maximumFractionDigits: decimals })} ${c}`;
    }
  }

  function compact(value, cur) {
    if (value == null || isNaN(value)) return '—';
    const n = Number(value);
    if (Math.abs(n) >= 1e9) return `${currency(n / 1e9, cur, 2)}B`;
    if (Math.abs(n) >= 1e6) return `${currency(n / 1e6, cur, 2)}M`;
    if (Math.abs(n) >= 1e3) return `${currency(n / 1e3, cur, 1)}K`;
    return currency(n, cur, 0);
  }

  function number(value, decimals = 0) {
    if (value == null || isNaN(value)) return '—';
    return Number(value).toLocaleString('de-DE', { minimumFractionDigits: decimals, maximumFractionDigits: decimals });
  }

  function percent(value, decimals = 1) {
    if (value == null || isNaN(value)) return '—';
    return `${Number(value).toFixed(decimals)} %`;
  }

  function date(value) {
    if (!value) return '—';
    const d = new Date(value);
    if (isNaN(d)) return value;
    return d.toLocaleDateString('de-DE');
  }

  function statusState(value) {
    const map = {
      'E': 'Error',   // released
      'N': 'None',
      'B': 'Warning', // partially released
      '':  'None',
    };
    return map[value] || 'None';
  }

  function releaseState(isNotCompleted) {
    return isNotCompleted ? 'Warning' : 'Success';
  }

  function releaseText(isNotCompleted) {
    return isNotCompleted ? 'Pending' : 'Released';
  }

  function deliveryState(isCompletelyDelivered) {
    return isCompletelyDelivered ? 'Success' : 'None';
  }

  function complianceState(row) {
    const fields = ['PurgSafetyDataSheetStatus', 'PurgProductMarketabilityStatus', 'PurgProdCmplncDngrsGoodsStatus'];
    const hasIssue = fields.some(f => row[f] && row[f] !== 'N' && row[f] !== '');
    return hasIssue ? 'Error' : 'None';
  }

  // Bind-compatible versions (return primitives, usable directly in XML binding expressions via formatter)
  return {
    currency,
    compact,
    number,
    percent,
    date,
    statusState,
    releaseState,
    releaseText,
    deliveryState,
    complianceState,
  };
});
