sap.ui.define([
  'sap/ui/core/mvc/Controller',
  'spendlens/app/lib/ApiClient',
  'spendlens/app/lib/Formatters',
  'spendlens/app/lib/DateHelper',
  'spendlens/app/lib/DataLineage',
  'spendlens/app/lib/DeepLinks'
], function (Controller, Api, Fmt, DateHelper, Lineage, DeepLinks) {
  'use strict';

  const CHART_PALETTE = ['#0064B0','#00A9E0','#7B2FA0','#E76500','#107E3E',
    '#BB0000','#2B6CB0','#D69E2E','#38A169','#805AD5'];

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

    async _onMatched() {
      await this._ensureDom();
      this._renderShell();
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

      el.innerHTML = `
        <div class="sl-page-header">
          <div><h1 class="sl-page-title">Suppliers ${Lineage.infoBtn('topSuppliers')}</h1><p class="sl-page-subtitle">Select a supplier to view details</p></div>
        </div>
        <div class="sl-supplier-grid">
          <div class="sl-supplier-list-panel" id="sl-sup-list">
            <div class="sl-empty" style="padding:24px"><div class="sl-empty-icon">⏳</div><div>Loading…</div></div>
          </div>
          <div id="sl-sup-detail">
            <div class="sl-empty" style="margin-top:60px"><div class="sl-empty-icon">👈</div><div class="sl-empty-title">Select a supplier</div></div>
          </div>
        </div>`;
    },

    // ── Load top suppliers list ───────────────────────────────────────────────

    async _load() {
      const listEl = document.getElementById('sl-sup-list');
      if (!listEl) return;
      listEl.innerHTML = '<div class="sl-empty" style="padding:24px"><div class="sl-empty-icon">⏳</div><div>Loading…</div></div>';

      try {
        const p = this._params();
        const res = await Api.topSuppliers({ ...p, top: 20 });
        this._suppliers = res?.value ?? res ?? [];
        this._renderList();
        if (this._selected) {
          const still = this._suppliers.find(s => s.supplier === this._selected);
          if (still) this._loadDetail(still);
        }
      } catch (e) {
        listEl.innerHTML = `<div class="sl-empty"><div class="sl-empty-icon">⚠</div><div>${e.message}</div></div>`;
      }
    },

    _renderList() {
      const listEl = document.getElementById('sl-sup-list');
      if (!listEl) return;
      if (!this._suppliers.length) {
        const p = this._params();
        listEl.innerHTML = `<div class="sl-empty" style="padding:32px"><div class="sl-empty-icon">🏭</div><div class="sl-empty-title">No suppliers found</div><div style="color:var(--sl-text-muted);font-size:0.85rem;margin-top:6px">No POs from <strong>${p.dateFrom||'—'}</strong> to <strong>${p.dateTo||'—'}</strong>.<br>Try <em>Last Year</em> or <em>This Year</em>.</div></div>`;
        return;
      }
      const maxSpend = Number(this._suppliers[0]?.netAmount || 1);
      const rows = this._suppliers.map((s, i) => {
        const pct = Math.min(100, (Number(s.netAmount) / maxSpend) * 100).toFixed(1);
        const isActive = s.supplier === this._selected;
        const cur = s.currency || '';
        return `
          <div class="sl-supplier-item${isActive ? ' active' : ''}" role="button" tabindex="0"
            aria-label="${s.supplierName || s.supplier}"
            onclick="document.querySelector('[data-sl-suppliers]').__ctrl._onSupplierClick('${s.supplier}')"
            onkeydown="if(event.key==='Enter'||event.key===' '){event.preventDefault();document.querySelector('[data-sl-suppliers]').__ctrl._onSupplierClick('${s.supplier}')}">
            <div class="sl-supplier-rank">#${i+1}</div>
            <div style="flex:1;min-width:0">
              <div class="sl-supplier-name" title="${s.supplierName || s.supplier}">${s.supplierName || s.supplier || '—'}</div>
              ${s.supplierName && s.supplierName !== s.supplier ? `<div class="sl-supplier-id">${s.supplier}</div>` : ''}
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
      listEl.innerHTML = rows;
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
        const [kpi, trend, poRes, byPlant, byMatGrp, byEntity, addrRes] = await Promise.allSettled([
          Api.kpiSummary(p),
          Api.spendTrend(p),
          Api.purchaseOrders({
            $filter: `Supplier eq '${supplier.supplier}'`,
            $top: 50,
            $orderby: 'PurchaseOrderDate desc',
            $select: 'PurchaseOrder,PurchaseOrderDate,PurchasingGroup,DocumentCurrency,ReleaseIsNotCompleted'
          }),
          Api.spendByDimension({ ...p, dimension: 'Plant' }),
          Api.spendByDimension({ ...p, dimension: 'MaterialGroup' }),
          Api.spendByDimension({ ...p, dimension: 'CompanyCode' }),
          Api.purchaseOrders({
            $filter: `Supplier eq '${supplier.supplier}'`,
            $top: 1,
            $select: 'PurchaseOrder',
            $expand: '_SupplierAddress($select=OrganizationName1,OrganizationName2,StreetName,HouseNumber,PostalCode,CityName,Region,Country,PhoneNumber,FaxNumber,EmailAddress)'
          })
        ]);

        const kpiData   = kpi.status     === 'fulfilled' ? (kpi.value?.value     ?? kpi.value)     : {};
        const trendData = trend.status   === 'fulfilled' ? (trend.value?.value   ?? trend.value   ?? []) : [];
        const poData    = poRes.status   === 'fulfilled' ? (poRes.value?.value   ?? [])            : [];
        const plants    = byPlant.status === 'fulfilled' ? (byPlant.value?.value ?? byPlant.value ?? []) : [];
        const matGrps   = byMatGrp.status === 'fulfilled' ? (byMatGrp.value?.value ?? byMatGrp.value ?? []) : [];
        const entities  = byEntity.status === 'fulfilled' ? (byEntity.value?.value ?? byEntity.value ?? []) : [];
        const addrPO    = addrRes.status  === 'fulfilled' ? (addrRes.value?.value ?? [])[0] : null;
        const addr      = addrPO?._SupplierAddress || null;

        detailEl.innerHTML = `
          <div style="padding:0 4px">
            ${this._renderInfoboard(supplier, addr, kpiData, cur)}

            <div class="sl-kpi-grid" style="grid-template-columns:repeat(4,1fr);margin-bottom:16px">
              ${this._kpiTile('Total Spend', Fmt.compact(kpiData.totalNetAmount, kpiData.currency || cur), `${Fmt.number(kpiData.totalPOCount)} POs`, '')}
              ${this._kpiTile('Open PO Value', Fmt.compact(kpiData.openPOValue, kpiData.currency || cur), '', '')}
              ${this._kpiTile('Share of Wallet', Fmt.percent(supplier.sharePercent), '', 'kpi-success')}
              ${this._kpiTile('Overdue POs', Fmt.number(kpiData.overduePOCount), '', kpiData.overduePOCount > 0 ? 'kpi-error' : 'kpi-success')}
            </div>

            <div class="sl-chart-grid" style="margin-bottom:16px">
              <div class="sl-card sl-card-full">
                <div class="sl-card-header"><div class="sl-card-title">Spend Trend ${Lineage.infoBtn('spendTrend')}</div></div>
                <div class="sl-card-body"><div class="sl-chart-wrap"><canvas id="sl-sup-trend-chart"></canvas></div></div>
              </div>
            </div>

            <div class="sl-chart-grid" style="margin-bottom:16px">
              ${this._renderDimCard('Delivery Locations (Plants)', plants, kpiData.currency || cur)}
              ${this._renderDimCard('Material Groups', matGrps, kpiData.currency || cur)}
              ${entities.length > 1 ? this._renderDimCard('Company Codes Served', entities, kpiData.currency || cur) : ''}
            </div>

            <div class="sl-card">
              <div class="sl-card-header"><div class="sl-card-title">Recent Purchase Orders ${Lineage.infoBtn('poList')}</div></div>
              <div class="sl-card-body" style="padding:0">${this._renderPOTable(poData)}</div>
            </div>
          </div>`;

        setTimeout(() => this._renderTrendChart(trendData, kpiData.currency || cur), 50);
      } catch (e) {
        detailEl.innerHTML = `<div class="sl-empty"><div class="sl-empty-icon">⚠</div><div>${e.message}</div></div>`;
      }
    },

    _renderInfoboard(supplier, addr, kpiData, cur) {
      const name = supplier.supplierName || supplier.supplier;
      const id   = supplier.supplier;

      const addressLines = [];
      if (addr) {
        const street = [addr.StreetName, addr.HouseNumber].filter(Boolean).join(' ');
        const city   = [addr.PostalCode, addr.CityName].filter(Boolean).join(' ');
        const region = [city, addr.Region, addr.Country].filter(Boolean).join(', ');
        if (street) addressLines.push(street);
        if (region) addressLines.push(region);
      }

      const contactItems = [];
      if (addr?.PhoneNumber)   contactItems.push(`<span style="margin-right:16px">📞 ${addr.PhoneNumber}</span>`);
      if (addr?.FaxNumber)     contactItems.push(`<span style="margin-right:16px">🖨 ${addr.FaxNumber}</span>`);
      if (addr?.EmailAddress)  contactItems.push(`<a href="mailto:${addr.EmailAddress}" style="color:var(--sl-brand)">✉ ${addr.EmailAddress}</a>`);

      const orgName2 = addr?.OrganizationName2 || '';

      return `
        <div class="sl-supplier-infoboard">
          <div class="sl-infoboard-identity">
            <div class="sl-infoboard-avatar">${name.charAt(0).toUpperCase()}</div>
            <div style="flex:1;min-width:0">
              <h2 class="sl-infoboard-name">${name}</h2>
              ${orgName2 ? `<div class="sl-infoboard-name2">${orgName2}</div>` : ''}
              <div class="sl-infoboard-id">ID: ${id}</div>
            </div>
          </div>
          ${addressLines.length ? `
          <div class="sl-infoboard-section">
            <div class="sl-infoboard-section-label">Address</div>
            <div class="sl-infoboard-section-body">${addressLines.join('<br>')}</div>
          </div>` : ''}
          ${contactItems.length ? `
          <div class="sl-infoboard-section">
            <div class="sl-infoboard-section-label">Contact</div>
            <div class="sl-infoboard-section-body" style="font-size:12px">${contactItems.join('')}</div>
          </div>` : ''}
        </div>`;
    },

    _renderDimCard(title, rows, cur) {
      if (!rows || !rows.length) return '';
      const top5 = rows.slice(0, 5);
      const total = top5.reduce((s, r) => s + Number(r.netAmount || 0), 0);
      const rowsHtml = top5.map(r => {
        const share = total > 0 ? ((Number(r.netAmount) / total) * 100).toFixed(0) : '0';
        return `<tr>
          <td style="font-size:12px;max-width:120px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap" title="${r.dimensionValue}">${r.dimensionLabel || r.dimensionValue || '—'}</td>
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

    _renderPOTable(rows) {
      if (!rows || !rows.length) return '<div class="sl-empty" style="padding:24px"><div class="sl-empty-icon">📋</div><div class="sl-empty-title">No POs found</div></div>';
      const rowsHtml = rows.map(r => {
        const badge = Fmt.poStatusBadge(r);
        return `<tr>
          <td>${DeepLinks.poCellSync(r.PurchaseOrder)}</td>
          <td>${Fmt.date(r.PurchaseOrderDate)}</td>
          <td>${r.PurchasingGroup || '—'}</td>
          <td>${r.DocumentCurrency || '—'}</td>
          <td><span class="sl-badge ${badge.cls}">${badge.text}</span></td>
        </tr>`;
      }).join('');
      return `
        <div class="sl-table-wrap" style="border:none;border-radius:0">
          <table class="sl-table" aria-label="Purchase orders for supplier">
            <thead><tr><th>PO Number</th><th>Date</th><th>Purch. Group</th><th>Currency</th><th>Status</th></tr></thead>
            <tbody>${rowsHtml}</tbody>
          </table>
        </div>`;
    }
  });
});
