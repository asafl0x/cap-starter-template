// © 2026 ASAPIO GmbH. Licensed under Proprietary License.
sap.ui.define([], function () {
  'use strict';

  const MONTHS = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];

  function pad(n) { return String(n).padStart(2, '0'); }
  function fmt(d)  { return `${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}`; }

  function startOf(unit, d) {
    const r = new Date(d);
    if (unit === 'month')   { r.setDate(1); r.setHours(0,0,0,0); return r; }
    if (unit === 'quarter') { r.setMonth(Math.floor(r.getMonth()/3)*3,1); r.setHours(0,0,0,0); return r; }
    if (unit === 'year')    { r.setMonth(0,1); r.setHours(0,0,0,0); return r; }
    return r;
  }
  function endOf(unit, d) {
    const r = new Date(d);
    if (unit === 'month')   { r.setMonth(r.getMonth()+1,0); r.setHours(23,59,59,999); return r; }
    if (unit === 'quarter') { r.setMonth(Math.floor(r.getMonth()/3)*3+3,0); r.setHours(23,59,59,999); return r; }
    if (unit === 'year')    { r.setMonth(11,31); r.setHours(23,59,59,999); return r; }
    return r;
  }

  function resolve(preset, from, to) {
    const today = new Date();
    today.setHours(0,0,0,0);

    switch (preset) {
      case 'ROLLING90D': {
        const s = new Date(today); s.setDate(s.getDate() - 89);
        return { dateFrom: fmt(s), dateTo: fmt(today) };
      }
      case 'MTD':
        return { dateFrom: fmt(startOf('month', today)), dateTo: fmt(today) };
      case 'LM': {
        const lm = new Date(today); lm.setDate(0);
        return { dateFrom: fmt(startOf('month', lm)), dateTo: fmt(lm) };
      }
      case 'QTD':
        return { dateFrom: fmt(startOf('quarter', today)), dateTo: fmt(today) };
      case 'LQ': {
        const lq = new Date(today); lq.setMonth(Math.floor(lq.getMonth()/3)*3 - 1, 1);
        return { dateFrom: fmt(startOf('quarter', lq)), dateTo: fmt(endOf('quarter', lq)) };
      }
      case 'YTD':
        return { dateFrom: fmt(startOf('year', today)), dateTo: fmt(today) };
      case 'LY': {
        const ly = new Date(today); ly.setFullYear(ly.getFullYear()-1);
        return { dateFrom: fmt(startOf('year', ly)), dateTo: fmt(endOf('year', ly)) };
      }
      case 'ALL':
        return { dateFrom: '', dateTo: '' };
      case 'CUSTOM':
        return { dateFrom: from || fmt(today), dateTo: to || fmt(today) };
      default:
        return { dateFrom: fmt(startOf('year', today)), dateTo: fmt(today) };
    }
  }

  /** Human-readable label for a preset key. */
  function presetLabel(preset) {
    const map = { MTD:'This Month', QTD:'This Quarter', YTD:'This Year',
                  ROLLING90D:'Last 90 Days', LM:'Last Month', LQ:'Last Quarter',
                  LY:'Last Year', ALL:'All Time', CUSTOM:'Custom' };
    return map[preset] || preset;
  }

  /** Compute prior-period range equal in length to the given range, ending just before dateFrom. */
  function priorPeriod(dateFrom, dateTo) {
    const from = new Date(dateFrom);
    const to   = new Date(dateTo);
    const days = Math.round((to - from) / 86400000);
    const pTo  = new Date(from); pTo.setDate(pTo.getDate() - 1);
    const pFrom = new Date(pTo); pFrom.setDate(pFrom.getDate() - days);
    return { dateFrom: fmt(pFrom), dateTo: fmt(pTo) };
  }

  return { resolve, presetLabel, priorPeriod, fmt };
});

// CommonJS export for Node.js unit tests (Jest)
if (typeof module !== 'undefined' && module.exports) {
  const MONTHS = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
  function pad(n) { return String(n).padStart(2, '0'); }
  function fmt(d)  { return `${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}`; }
  function startOf(unit, d) {
    const r = new Date(d);
    if (unit === 'month')   { r.setDate(1); r.setHours(0,0,0,0); return r; }
    if (unit === 'quarter') { r.setMonth(Math.floor(r.getMonth()/3)*3,1); r.setHours(0,0,0,0); return r; }
    if (unit === 'year')    { r.setMonth(0,1); r.setHours(0,0,0,0); return r; }
    return r;
  }
  function endOf(unit, d) {
    const r = new Date(d);
    if (unit === 'month')   { r.setMonth(r.getMonth()+1,0); r.setHours(23,59,59,999); return r; }
    if (unit === 'quarter') { r.setMonth(Math.floor(r.getMonth()/3)*3+3,0); r.setHours(23,59,59,999); return r; }
    if (unit === 'year')    { r.setMonth(11,31); r.setHours(23,59,59,999); return r; }
    return r;
  }
  function resolve(preset, from, to) {
    const today = new Date(); today.setHours(0,0,0,0);
    switch (preset) {
      case 'ROLLING90D': { const s = new Date(today); s.setDate(s.getDate()-89); return { dateFrom: fmt(s), dateTo: fmt(today) }; }
      case 'MTD':  return { dateFrom: fmt(startOf('month', today)), dateTo: fmt(today) };
      case 'LM':   { const lm = new Date(today); lm.setDate(0); return { dateFrom: fmt(startOf('month', lm)), dateTo: fmt(lm) }; }
      case 'QTD':  return { dateFrom: fmt(startOf('quarter', today)), dateTo: fmt(today) };
      case 'LQ':   { const lq = new Date(today); lq.setMonth(Math.floor(lq.getMonth()/3)*3-1,1); return { dateFrom: fmt(startOf('quarter', lq)), dateTo: fmt(endOf('quarter', lq)) }; }
      case 'YTD':  return { dateFrom: fmt(startOf('year', today)), dateTo: fmt(today) };
      case 'LY':   { const ly = new Date(today); ly.setFullYear(ly.getFullYear()-1); return { dateFrom: fmt(startOf('year', ly)), dateTo: fmt(endOf('year', ly)) }; }
      case 'ALL':    return { dateFrom: '', dateTo: '' };
      case 'CUSTOM': return { dateFrom: from || fmt(today), dateTo: to || fmt(today) };
      default:       return { dateFrom: fmt(startOf('year', today)), dateTo: fmt(today) };
    }
  }
  function priorPeriod(dateFrom, dateTo) {
    const from = new Date(dateFrom), to = new Date(dateTo);
    const days = Math.round((to - from) / 86400000);
    const pTo  = new Date(from); pTo.setDate(pTo.getDate() - 1);
    const pFrom = new Date(pTo); pFrom.setDate(pFrom.getDate() - days);
    return { dateFrom: fmt(pFrom), dateTo: fmt(pTo) };
  }
  module.exports = { resolve, priorPeriod, fmt };
}
