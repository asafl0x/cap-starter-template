// © 2026 ASAPIO GmbH. Licensed under Proprietary License.
sap.ui.define([
  'sap/ui/core/mvc/Controller',
  'spendlens/app/lib/ApiClient',
  'spendlens/app/lib/Formatters',
  'spendlens/app/lib/DateHelper',
  'spendlens/app/lib/DataLineage',
  'spendlens/app/lib/DeepLinks',
  'spendlens/app/lib/SupplierUtils',
  'spendlens/app/lib/ExportUtils',
  'spendlens/app/lib/Labels'
], function (Controller, Api, Fmt, DateHelper, Lineage, DeepLinks, SupplierUtils, ExportUtils, Labels) {
  'use strict';

  const CHART_PALETTE = ['#0064B0','#00A9E0','#7B2FA0','#E76500','#107E3E',
    '#BB0000','#2B6CB0','#D69E2E','#38A169','#805AD5'];

  const GROUPS = [
    { key: 'suppliers',    label: 'Suppliers' },
    { key: 'MaterialGroup', label: 'Material Group' },
    { key: 'CompanyCode',   label: 'Company Code' },
    { key: 'Plant',         label: 'Plant' },
  ];

  function buildFilters(af, extra) {
    const out = {};
    Object.entries(af || {}).forEach(([k, v]) => { if (Array.isArray(v) && v.length) out[k] = v; });
    if (extra) Object.assign(out, extra);
    return Object.keys(out).length ? JSON.stringify(out) : '';
  }

  return Controller.extend('spendlens.app.controller.Suppliers', {

    onInit() {
      this._suppliers  = [];
      this._selected   = null;
      this._trendChart = null;
      this._groupBy    = 'suppliers';
      this._drillDim   = null; // drilled dimension value when in a group view
      this._listSearch = '';

      const router = this.getOwnerComponent().getRouter();
      router.getRoute('suppliers').attachPatternMatched(this._onMatched, this);
      sap.ui.getCore().getEventBus().subscribe('spendlens', 'filtersChanged', this._onFiltersChanged, this);
    },

    onExit() {
      sap.ui.getCore().getEventBus().unsubscribe('spendlens', 'filtersChanged', this._onFiltersChanged, this);
      if (this._trendChart) { try { this._trendChart.destroy(); } catch {} }
    },

    _onFiltersChanged() {
      if (document.getElementById('sl-suppliers')) this._load();
    },

    async _onMatched(evt) {
      await this._ensureDom();
      this._renderShell();
      const query = evt.getParameter('arguments')?.['?query'] || {};
      if (query.supplierId) {
        this._groupBy  = 'suppliers';
        this._drillDim = null;
        this._selected = decodeURIComponent(query.supplierId);
      }
      this._load();
    },

    _ensureDom() {
      return new Promise(resolve => {
        const check = () => { document.getElementById('sl-suppliers') ? resolve() : setTimeout(check, 60); };
        check();
      });
    },

    _state() { return this.getOwnerComponent().getModel('state'); },

    _params(extraFilters) {
      const s = this._state();
      return {
        dateFrom:  s.getProperty('/dateFrom'),
        dateTo:    s.getProperty('/dateTo'),
        dateField: s.getProperty('/dateField'),
        filters:   buildFilters(s.getProperty('/activeFilters'), extraFilters)
      };
    },

    // ── Shell ─────────────────────────────────────────────────────────────────

    _renderShell() {
      const el = document.getElementById('sl-suppliers');
      if (!el) return;
      el.setAttribute('data-sl-suppliers', '');
      el.__ctrl = this;
      DeepLinks.preload();

      const groupBtns = GROUPS.map(g => `
        <button class="sl-dim-btn${g.key === this._groupBy ? ' active' : ''}" data-group="${g.key}"
          onclick="document.querySelector('[data-sl-suppliers]').__ctrl._onGroupClick('${g.key}')">
          ${g.label}
        </button>`).join('');

      el.innerHTML = `
        <div class="sl-page-header">
          <div><h1 class="sl-page-title">Suppliers ${Lineage.infoBtn('topSuppliers')}</h1><p class="sl-page-subtitle">Select a supplier to view details</p></div>
          <div style="display:flex;gap:8px;align-items:center">
            <button class="sl-btn sl-btn-ghost sl-export-hide" aria-label="Print / Export PDF"
              onclick="window.print()">⎙ Print</button>
            <button class="sl-btn sl-btn-ghost sl-export-hide" aria-label="Export PPTX"
              onclick="document.querySelector('[data-sl-suppliers]').__ctrl._exportPPTX(this)">↓ PPTX</button>
            <button class="sl-btn sl-btn-ghost sl-export-hide" onclick="document.querySelector('.sl-audit-card')?.scrollIntoView({behavior:'smooth',block:'start'})" aria-label="Jump to data source">ⓘ Data Source</button>
          </div>
        </div>
        <div class="sl-supplier-grid">
          <div class="sl-supplier-list-panel">
            <div style="padding:8px 12px;border-bottom:1px solid var(--sl-border);flex-shrink:0">
              <div class="sl-dim-buttons" role="tablist" aria-label="Group by">${groupBtns}</div>
              <input type="search" id="sl-sup-search" placeholder="Filter list…"
                style="margin-top:8px;width:100%;height:30px;padding:0 8px;border:1px solid var(--sl-border);border-radius:4px;font-size:12px;box-sizing:border-box"
                aria-label="Filter supplier list"
                oninput="document.querySelector('[data-sl-suppliers]').__ctrl._onSupSearch(this.value)"/>
            </div>
            <div class="sl-supplier-list-scroll" id="sl-sup-list">
              <div class="sl-empty" style="padding:24px"><div class="sl-empty-icon">⏳</div><div>Loading…</div></div>
            </div>
          </div>
          <div id="sl-sup-detail">
            <div class="sl-empty" style="margin-top:60px"><div class="sl-empty-icon">👈</div><div class="sl-empty-title">Select a supplier</div></div>
          </div>
        </div>`;
    },

    // ── Grouping ──────────────────────────────────────────────────────────────

    _onGroupClick(group) {
      this._groupBy    = group;
      this._drillDim   = null;
      this._selected   = null;
      this._listSearch = '';
      const searchEl = document.getElementById('sl-sup-search');
      if (searchEl) searchEl.value = '';
      // Update button states
      document.querySelectorAll('[data-sl-suppliers] [data-group]').forEach(b => {
        b.classList.toggle('active', b.dataset.group === group);
      });
      this._load();
    },

    _onSupSearch(val) {
      this._listSearch = (val || '').toLowerCase().trim();
      this._renderList();
    },

    _onDimValueClick(val) {
      this._drillDim = val;
      this._load();
    },

    _onDrillBack() {
      this._drillDim = null;
      this._selected = null;
      this._load();
    },

    // ── Load ──────────────────────────────────────────────────────────────────

    async _load() {
      const listEl = document.getElementById('sl-sup-list');
      if (!listEl) return;
      listEl.innerHTML = '<div class="sl-empty" style="padding:24px"><div class="sl-empty-icon">⏳</div><div>Loading…</div></div>';

      try {
        if (this._groupBy === 'suppliers' || this._drillDim !== null) {
          const extra = this._drillDim !== null ? { [this._groupBy]: [this._drillDim] } : {};
          const p = this._params(extra);
          const res = await Api.topSuppliers({ ...p, top: this._selected ? 100 : 20 });
          this._suppliers = res?.value ?? res ?? [];
          this._renderList();
          if (this._selected) {
            const still = this._suppliers.find(s => s.supplier === this._selected);
            if (still) this._loadDetail(still);
          }
        } else {
          const p = this._params();
          const res = await Api.spendByDimension({ ...p, dimension: this._groupBy });
          const rows = res?.value ?? res ?? [];
          this._renderDimList(rows);
        }
      } catch (e) {
        listEl.innerHTML = `<div class="sl-empty"><div class="sl-empty-icon">⚠</div><div>${this._esc(e.message)}</div></div>`;
      }
    },

    // ── Render list (supplier mode) ───────────────────────────────────────────

    _renderList() {
      const listEl = document.getElementById('sl-sup-list');
      if (!listEl) return;
      if (!this._suppliers.length) {
        const p = this._params();
        listEl.innerHTML = `<div class="sl-empty" style="padding:32px"><div class="sl-empty-icon">🏭</div><div class="sl-empty-title">No suppliers found</div><div style="color:var(--sl-text-muted);font-size:0.85rem;margin-top:6px">No POs from <strong>${p.dateFrom||'—'}</strong> to <strong>${p.dateTo||'—'}</strong>.<br>Try <em>Last Year</em> or <em>This Year</em>.</div></div>`;
        return;
      }

      const backBtn = this._drillDim !== null
        ? `<button onclick="document.querySelector('[data-sl-suppliers]').__ctrl._onDrillBack()"
             style="display:flex;align-items:center;gap:6px;background:none;border:none;cursor:pointer;
                    font-size:12px;color:var(--sl-brand);padding:8px 12px;width:100%;text-align:left;
                    border-bottom:1px solid var(--sl-border)">
             ← Back to ${GROUPS.find(g => g.key === this._groupBy)?.label || this._groupBy}
           </button>`
        : '';

      const esc = s => this._esc(s);
      const q = this._listSearch || '';
      const visible = q
        ? this._suppliers.filter(s =>
            (s.supplier     || '').toLowerCase().includes(q) ||
            (s.supplierName || '').toLowerCase().includes(q)
          )
        : this._suppliers;

      const maxSpend = Number(visible[0]?.netAmount || this._suppliers[0]?.netAmount || 1);
      const rows = visible.map((s, i) => {
        const pct = Math.min(100, (Number(s.netAmount) / maxSpend) * 100).toFixed(1);
        const isActive = s.supplier === this._selected;
        const cur = s.currency || '';
        return `
          <div class="sl-supplier-item${isActive ? ' active' : ''}" role="button" tabindex="0"
            aria-label="${esc(s.supplierName || s.supplier)}"
            onclick="document.querySelector('[data-sl-suppliers]').__ctrl._onSupplierClick('${s.supplier}')"
            onkeydown="if(event.key==='Enter'||event.key===' '){event.preventDefault();document.querySelector('[data-sl-suppliers]').__ctrl._onSupplierClick('${s.supplier}')}">
            <div class="sl-supplier-rank">#${i+1}</div>
            <div style="flex:1;min-width:0">
              <div class="sl-supplier-name" title="${esc(s.supplierName || s.supplier)}">${esc(s.supplierName || s.supplier || '—')}</div>
              ${s.supplierName && s.supplierName !== s.supplier ? `<div class="sl-supplier-id">${esc(s.supplier)}</div>` : ''}
              <div class="sl-share-bar" style="width:100%;margin-top:4px" aria-label="${Fmt.percent(s.sharePercent)} share">
                <div class="sl-share-fill" style="width:${pct}%;background:${isActive ? 'var(--sl-brand-dark)' : 'var(--sl-brand)'}"></div>
              </div>
            </div>
            <div style="text-align:right">
              <div class="sl-supplier-amount">${Fmt.compact(s.netAmount, cur)}</div>
              <div class="sl-supplier-share">${Fmt.percent(s.sharePercent)}</div>
            </div>
          </div>`;
      }).join('');
      const emptySearch = q && !visible.length
        ? `<div class="sl-empty" style="padding:20px"><div>No results for &ldquo;${esc(q)}&rdquo;</div></div>`
        : '';
      listEl.innerHTML = backBtn + rows + emptySearch;
    },

    // ── Render list (dimension group mode) ────────────────────────────────────

    _renderDimList(rows) {
      const listEl = document.getElementById('sl-sup-list');
      if (!listEl) return;
      if (!rows.length) {
        listEl.innerHTML = '<div class="sl-empty" style="padding:32px"><div class="sl-empty-icon">🏭</div><div class="sl-empty-title">No data</div></div>';
        return;
      }
      const groupLabel = GROUPS.find(g => g.key === this._groupBy)?.label || this._groupBy;
      const maxSpend = Number(rows[0]?.netAmount || 1);
      const esc = s => this._esc(s);
      const itemsHtml = rows.slice(0, 20).map((r, i) => {
        const pct = Math.min(100, (Number(r.netAmount) / maxSpend) * 100).toFixed(1);
        const label = esc(r.dimensionLabel || r.dimensionValue || '—');
        const val   = r.dimensionValue || '';
        const cur   = r.currency || '';
        return `
          <div class="sl-supplier-item" role="button" tabindex="0"
            aria-label="${label}"
            onclick="document.querySelector('[data-sl-suppliers]').__ctrl._onDimValueClick('${val.replace(/'/g,"\\'")}')">
            <div class="sl-supplier-rank">#${i+1}</div>
            <div style="flex:1;min-width:0">
              <div class="sl-supplier-name" title="${label}">${label}</div>
              ${r.dimensionLabel && r.dimensionLabel !== r.dimensionValue
                ? `<div class="sl-supplier-id">${esc(r.dimensionValue)}</div>` : ''}
              <div class="sl-share-bar" style="width:100%;margin-top:4px">
                <div class="sl-share-fill" style="width:${pct}%"></div>
              </div>
            </div>
            <div style="text-align:right">
              <div class="sl-supplier-amount">${Fmt.compact(r.netAmount, cur)}</div>
              <div class="sl-supplier-share">${r.poCount ? `${Fmt.number(r.poCount)} POs` : ''}</div>
            </div>
          </div>`;
      }).join('');
      const detailEl = document.getElementById('sl-sup-detail');
      if (detailEl) detailEl.innerHTML = `<div class="sl-empty" style="margin-top:60px"><div class="sl-empty-icon">👆</div><div class="sl-empty-title">Select a ${groupLabel}</div><div style="color:var(--sl-text-muted);font-size:13px;margin-top:4px">Click a group to see its top suppliers</div></div>`;
      listEl.innerHTML = itemsHtml;
    },

    _onSupplierClick(supplierId) {
      this._selected = supplierId;
      this._renderList();
      const supplier = this._suppliers.find(s => s.supplier === supplierId);
      if (supplier) this._loadDetail(supplier);
    },

    // ── Supplier detail ───────────────────────────────────────────────────────

    async _loadDetail(supplier) {
      const detailEl = document.getElementById('sl-sup-detail');
      if (!detailEl) return;
      detailEl.innerHTML = '<div class="sl-empty" style="margin-top:60px"><div class="sl-empty-icon">⏳</div><div>Loading…</div></div>';

      const cur = supplier.currency || '';
      const p   = this._params({ Supplier: [supplier.supplier] });

      try {
        const s      = this._state();
        const dtFrom = s.getProperty('/dateFrom');
        const dtTo   = s.getProperty('/dateTo');
        const dtFld  = s.getProperty('/dateField') || 'CreationDate';

        const [kpi, trend, poRes, byPlant, byMatGrp, byEntity] = await Promise.allSettled([
          Api.kpiSummary(p),
          Api.spendTrend(p),
          Api.poMonitorRows({
            dateFrom: dtFrom,
            dateTo:   dtTo,
            dateField: dtFld,
            filters:  JSON.stringify({ Supplier: [supplier.supplier] })
          }),
          Api.spendByDimension({ ...p, dimension: 'Plant' }),
          Api.spendByDimension({ ...p, dimension: 'MaterialGroup' }),
          Api.spendByDimension({ ...p, dimension: 'CompanyCode' }),
        ]);

        const kpiData   = kpi.status     === 'fulfilled' ? (kpi.value?.value     ?? kpi.value)     : {};
        const trendData = trend.status   === 'fulfilled' ? (trend.value?.value   ?? trend.value   ?? []) : [];
        const poData    = poRes.status   === 'fulfilled' ? (poRes.value          ?? [])            : [];
        const plants    = byPlant.status === 'fulfilled' ? (byPlant.value?.value ?? byPlant.value ?? []) : [];
        const matGrps   = byMatGrp.status === 'fulfilled' ? (byMatGrp.value?.value ?? byMatGrp.value ?? []) : [];
        const entities  = byEntity.status === 'fulfilled' ? (byEntity.value?.value ?? byEntity.value ?? []) : [];

        const addr      = poData[0]?._SupplierAddress || null;
        const recentPOs = poData.slice(0, 50);
        const profile = SupplierUtils.buildProfile(kpiData, recentPOs, dtFrom, dtTo);

        detailEl.innerHTML = `
          <div style="padding:0 4px">
            ${this._renderInfoboard(supplier, addr, kpiData, cur, profile)}

            <div class="sl-kpi-grid" style="grid-template-columns:repeat(auto-fit,minmax(140px,1fr));margin-bottom:16px">
              ${this._kpiTile('Total Spend', Fmt.compact(kpiData.totalNetAmount, kpiData.currency || cur), `${Fmt.number(kpiData.totalPOCount)} POs`, '')}
              ${this._kpiTile('Open PO Value', Fmt.compact(kpiData.openPOValue, kpiData.currency || cur), '', '')}
              ${this._kpiTile('Share of Wallet', Fmt.percent(supplier.sharePercent), '', 'kpi-success')}
              ${this._kpiTile('Overdue POs', Fmt.number(kpiData.overduePOCount), '', kpiData.overduePOCount > 0 ? 'kpi-error' : 'kpi-success')}
              ${supplier.avgLeadDays != null ? this._kpiTile('Avg Lead Time', `${supplier.avgLeadDays} days`, 'planned delivery', '') : ''}
              ${profile.onTimeDeliveryPct != null ? this._kpiTile('On-Time Delivery', `${profile.onTimeDeliveryPct} %`, 'within GR deadline', profile.onTimeDeliveryPct >= 80 ? 'kpi-success' : 'kpi-warning') : ''}
              ${(kpiData.capexAmount || 0) + (kpiData.opexAmount || 0) > 0 ? this._kpiTile('CapEx', Fmt.compact(kpiData.capexAmount, kpiData.currency || cur), 'capital expenditure', '') : ''}
              ${(kpiData.capexAmount || 0) + (kpiData.opexAmount || 0) > 0 ? this._kpiTile('OpEx', Fmt.compact(kpiData.opexAmount, kpiData.currency || cur), 'operational expenditure', '') : ''}
            </div>

            <div class="sl-chart-grid" style="margin-bottom:16px">
              <div class="sl-card sl-card-full">
                <div class="sl-card-header"><div class="sl-card-title">Spend Trend ${Lineage.infoBtn('spendTrend')}</div></div>
                <div class="sl-card-body"><div class="sl-chart-wrap"><canvas id="sl-sup-trend-chart"></canvas></div></div>
              </div>
            </div>

            <div class="sl-chart-grid" style="margin-bottom:16px">
              ${this._renderDimCard('Delivery Locations (Plants)', plants, kpiData.currency || cur, 'Plant')}
              ${this._renderDimCard('Material Groups', matGrps, kpiData.currency || cur)}
              ${entities.length > 1 ? this._renderDimCard('Company Codes Served', entities, kpiData.currency || cur, 'CompanyCode') : ''}
            </div>

            <div class="sl-card">
              <div class="sl-card-header"><div class="sl-card-title">Recent Purchase Orders ${Lineage.infoBtn('poMonitor')}</div></div>
              <div class="sl-card-body" style="padding:0">${this._renderPOTable(recentPOs)}</div>
            </div>

            ${Lineage.auditCard('topSuppliers')}
          </div>`;

        setTimeout(() => this._renderTrendChart(trendData, kpiData.currency || cur), 50);
      } catch (e) {
        detailEl.innerHTML = `<div class="sl-empty"><div class="sl-empty-icon">⚠</div><div>${this._esc(e.message)}</div></div>`;
      }
    },

    _renderInfoboard(supplier, addr, kpiData, cur, profile) {
      const esc      = s => this._esc(s);
      const rawName  = supplier.supplierName || supplier.supplier || '';
      const name     = esc(rawName);
      const id       = esc(supplier.supplier);
      const initial  = rawName.charAt(0).toUpperCase() || '?';
      const addrHtml = SupplierUtils.formatAddress(addr);
      const avgValYr = profile?.avgValuePerYear > 0
        ? Fmt.compact(profile.avgValuePerYear, kpiData.currency || cur) + ' / yr'
        : null;
      const ordersYr = profile?.ordersPerYear > 0
        ? Math.round(profile.ordersPerYear) + ' / yr'
        : null;

      const metrics = [
        { label: 'Avg Spend / Year', value: avgValYr },
        { label: 'Orders / Year',    value: ordersYr },
        { label: 'First PO in Period', value: profile?.firstPOInPeriod ? Fmt.date(profile.firstPOInPeriod) : null },
        { label: 'Most Recent PO',   value: profile?.lastPOInPeriod  ? Fmt.date(profile.lastPOInPeriod)  : null },
      ].filter(m => m.value);

      const metricsHtml = metrics.length
        ? `<div class="sl-infoboard-metrics">${metrics.map(m => `
            <div class="sl-infoboard-metric">
              <div class="sl-infoboard-metric-value">${m.value}</div>
              <div class="sl-infoboard-metric-label">${m.label}</div>
            </div>`).join('')}
          </div>`
        : '';

      return `
        <div class="sl-supplier-infoboard">
          <div class="sl-infoboard-identity">
            <div class="sl-infoboard-avatar">${initial}</div>
            <div style="flex:1;min-width:0">
              <h2 class="sl-infoboard-name">${name}</h2>
              <div class="sl-infoboard-id">Supplier ID: ${id}</div>
              ${addrHtml ? `<div class="sl-infoboard-address">${addrHtml}</div>` : ''}
            </div>
          </div>
          ${metricsHtml}
        </div>`;
    },

    _renderDimCard(title, rows, cur, dimType) {
      if (!rows || !rows.length) return '';
      const top5 = rows.slice(0, 5);
      const total = top5.reduce((s, r) => s + Number(r.netAmount || 0), 0);
      const rowsHtml = top5.map(r => {
        const share = total > 0 ? ((Number(r.netAmount) / total) * 100).toFixed(0) : '0';
        const cellHtml = dimType
          ? Labels.displayHtml(dimType, r.dimensionValue)
          : (r.dimensionLabel || r.dimensionValue || '—');
        return `<tr>
          <td style="font-size:12px;max-width:120px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap" title="${r.dimensionValue}">${cellHtml}</td>
          <td class="sl-amount" style="font-size:12px">${Fmt.compact(r.netAmount, cur)}</td>
          <td style="font-size:11px;color:var(--sl-text-muted);width:36px;text-align:right">${share}%</td>
        </tr>`;
      }).join('');
      return `
        <div class="sl-card">
          <div class="sl-card-header"><div class="sl-card-title">${title}</div></div>
          <div class="sl-card-body" style="padding:0">
            <div class="sl-table-wrap" style="border:none;border-radius:0">
              <table class="sl-table" aria-label="${title}">
                <thead><tr><th>Value</th><th>Spend</th><th>%</th></tr></thead>
                <tbody>${rowsHtml}</tbody>
              </table>
            </div>
          </div>
        </div>`;
    },

    _kpiTile(label, value, count, cls) {
      return `
        <div class="sl-kpi-tile ${cls}">
          <div class="sl-kpi-label">${label}</div>
          <div class="sl-kpi-value">${value || '—'}</div>
          ${count ? `<div class="sl-kpi-count">${count}</div>` : ''}
        </div>`;
    },

    _renderTrendChart(rows, cur) {
      const canvas = document.getElementById('sl-sup-trend-chart');
      if (!canvas || typeof Chart === 'undefined') return;
      if (this._trendChart) { try { this._trendChart.destroy(); } catch {} }
      if (!rows || !rows.length) {
        canvas.parentElement.innerHTML = '<div class="sl-empty" style="padding:32px"><div class="sl-empty-icon">📈</div><div class="sl-empty-title">No trend data</div></div>';
        return;
      }
      const sorted = [...rows].sort((a, b) => (a.year * 100 + a.month) - (b.year * 100 + b.month));
      this._trendChart = new Chart(canvas, {
        type: 'bar',
        data: {
          labels: sorted.map(r => r.label || `${r.year}-${String(r.month).padStart(2,'0')}`),
          datasets: [{ label: `Spend (${cur})`, data: sorted.map(r => Number(r.netAmount||0)),
            backgroundColor: CHART_PALETTE[0], borderRadius: 4 }]
        },
        options: {
          responsive: true, maintainAspectRatio: false,
          plugins: { legend: { display: false }, tooltip: { callbacks: { label: ctx => ` ${Fmt.compact(ctx.raw, cur)}` } } },
          scales: {
            x: { grid: { display: false }, ticks: { font: { size: 11 } } },
            y: { grid: { color: '#eee' }, ticks: { font: { size: 11 }, callback: v => Fmt.compact(v, '') } }
          }
        }
      });
    },

    _esc(s) {
      return String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
    },

    async _exportPPTX(btn) {
      if (btn) { btn.disabled = true; btn.textContent = '…'; }
      try {
        const s = this._state();
        const dateRange = `${s.getProperty('/dateFrom')} – ${s.getProperty('/dateTo')}`;
        await ExportUtils.exportSuppliers(dateRange);
      } catch (e) {
        sap.m.MessageToast.show('PPTX export failed: ' + e.message);
      } finally {
        if (btn) { btn.disabled = false; btn.textContent = '↓ PPTX'; }
      }
    },

    _renderPOTable(rows) {
      if (!rows || !rows.length) return '<div class="sl-empty" style="padding:24px"><div class="sl-empty-icon">📋</div><div class="sl-empty-title">No POs found</div></div>';
      const rowsHtml = rows.map(r => {
        const badge = Fmt.poStatusBadge({
          PurchasingProcessingStatus:     r.PurchasingProcessingStatus,
          ReleaseIsNotCompleted:          r.ReleaseIsNotCompleted,
          IsCompletelyDelivered:          r._isCompletelyDelivered,
          IsFinallyInvoiced:              r._isFinallyInvoiced,
          GoodsReceiptLatestCreationDate: r._grlcDate
        });
        return `<tr>
          <td>${DeepLinks.poCellSync(r.PurchaseOrder)}</td>
          <td>${Fmt.date(r.PurchaseOrderDate)}</td>
          <td>${Labels.displayEscaped('PurchasingGroup', r.PurchasingGroup)}</td>
          <td>${r._currency || r.DocumentCurrency || '—'}</td>
          <td>${r._netAmount != null ? Fmt.compact(r._netAmount, r._currency) : '—'}</td>
          <td><span class="sl-badge ${badge.cls}">${badge.text}</span></td>
          <td><button class="sl-btn sl-btn-ghost sl-po-nav-btn" title="Open PO details"
            onclick="window.sl_navTo('pomonitor?po=${encodeURIComponent(r.PurchaseOrder)}')">›</button></td>
        </tr>`;
      }).join('');
      return `
        <div class="sl-table-wrap" style="border:none;border-radius:0">
          <table class="sl-table" aria-label="Purchase orders for supplier">
            <thead><tr><th>PO Number</th><th>Date</th><th>Purch. Group</th><th>Currency</th><th>Net Amount</th><th>Status</th><th></th></tr></thead>
            <tbody>${rowsHtml}</tbody>
          </table>
        </div>`;
    }
  });
});
