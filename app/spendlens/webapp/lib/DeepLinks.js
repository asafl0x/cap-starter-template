// © 2026 ASAPIO GmbH. Licensed under Proprietary License.
sap.ui.define(['spendlens/app/lib/ApiClient'], function (Api) {
  'use strict';

  let _cfg = null;
  let _loading = null;

  async function _getConfig() {
    if (_cfg !== null) return _cfg;
    if (_loading) return _loading;
    _loading = Api.getConfig().then(data => {
      _cfg = data || {};
      _loading = null;
      return _cfg;
    }).catch(() => {
      _cfg = {};
      _loading = null;
      return _cfg;
    });
    return _loading;
  }

  /** Invalidate cache (call after settings save). */
  function invalidate() { _cfg = null; }

  function _esc(s) {
    return String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  /**
   * Build a deep link URL for a PO number.
   * Returns null if deep links are disabled or config is missing.
   */
  async function poUrl(poNumber) {
    if (!poNumber) return null;
    const cfg = await _getConfig();
    if (!cfg.enableDeepLinks || !cfg.deepLinkBaseUrl) return null;

    const base   = cfg.deepLinkBaseUrl.replace(/\/$/, '');
    const client = cfg.sapClient ? `&sap-client=${encodeURIComponent(cfg.sapClient)}` : '';

    if (cfg.deepLinkType === 'fiori') {
      // Fiori Launchpad: #PurchaseOrder-manage?PurchaseOrder={po}
      return `${base}?sap-client=${cfg.sapClient || ''}#PurchaseOrder-manage?PurchaseOrder=${encodeURIComponent(poNumber)}`;
    }

    // SAP GUI for HTML — ME23N with PO number pre-filled via transaction+field syntax
    const txn = encodeURIComponent(`ME23N EKKO-EBELN=${poNumber}`);
    return `${base}?~transaction=${txn}${client}`;
  }

  /**
   * Render a PO number as a deep-link anchor (or plain text if links disabled).
   * Usage: await DeepLinks.poCell('4500001234')
   */
  async function poCell(poNumber, label) {
    const url = await poUrl(poNumber);
    const display = _esc(label || poNumber || '—');
    if (!url) return `<strong>${display}</strong>`;
    return `<a href="${url}" target="_blank" rel="noopener" class="sl-deep-link" title="Open in S/4HANA">${display}</a>`;
  }

  /**
   * Synchronous variant — uses cached config. Returns plain text if cache not ready.
   * Use after the first async call has populated the cache.
   */
  function poCellSync(poNumber, label) {
    const display = _esc(label || poNumber || '—');
    if (!_cfg?.enableDeepLinks || !_cfg?.deepLinkBaseUrl || !poNumber) {
      return `<strong>${display}</strong>`;
    }
    const base   = _cfg.deepLinkBaseUrl.replace(/\/$/, '');
    const client = _cfg.sapClient ? `&sap-client=${encodeURIComponent(_cfg.sapClient)}` : '';
    let url;
    if (_cfg.deepLinkType === 'fiori') {
      url = `${base}?sap-client=${_cfg.sapClient || ''}#PurchaseOrder-manage?PurchaseOrder=${encodeURIComponent(poNumber)}`;
    } else {
      const txn = encodeURIComponent(`ME23N EKKO-EBELN=${poNumber}`);
      url = `${base}?~transaction=${txn}${client}`;
    }
    return `<a href="${url}" target="_blank" rel="noopener" class="sl-deep-link" title="Open in S/4HANA">${display}</a>`;
  }

  /**
   * Returns just a small icon link for the PO (no label text).
   * Renders nothing if deep links are disabled or config not ready.
   */
  function poLinkIconSync(poNumber) {
    if (!_cfg?.enableDeepLinks || !_cfg?.deepLinkBaseUrl || !poNumber) return '';
    const base   = _cfg.deepLinkBaseUrl.replace(/\/$/, '');
    const client = _cfg.sapClient ? `&sap-client=${encodeURIComponent(_cfg.sapClient)}` : '';
    let url;
    if (_cfg.deepLinkType === 'fiori') {
      url = `${base}?sap-client=${_cfg.sapClient || ''}#PurchaseOrder-manage?PurchaseOrder=${encodeURIComponent(poNumber)}`;
    } else {
      const txn = encodeURIComponent(`ME23N EKKO-EBELN=${poNumber}`);
      url = `${base}?~transaction=${txn}${client}`;
    }
    return `<a href="${url}" target="_blank" rel="noopener" class="sl-po-link-icon" title="Open in S/4HANA" aria-label="Open PO ${_esc(poNumber)} in S/4HANA">↗</a>`;
  }

  /** Pre-warm config cache — call once at app start or page load. */
  function preload() { _getConfig(); }

  return { poUrl, poCell, poCellSync, poLinkIconSync, preload, invalidate };
});
