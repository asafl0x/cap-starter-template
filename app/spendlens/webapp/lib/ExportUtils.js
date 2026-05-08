sap.ui.define([], function () {
  'use strict';

  let _loaded = false;

  function _loadPptx() {
    return new Promise((resolve, reject) => {
      if (_loaded || window.PptxGenJS) { _loaded = true; return resolve(); }
      const s = document.createElement('script');
      s.src = '/app/lib/vendor/pptxgen.bundle.js';
      s.onload  = () => { _loaded = true; resolve(); };
      s.onerror = () => reject(new Error('Failed to load PptxGenJS from /app/lib/vendor/pptxgen.bundle.js'));
      document.head.appendChild(s);
    });
  }

  // ── Slide helpers ─────────────────────────────────────────────────────────────

  function _initPptx(title) {
    const pptx = new window.PptxGenJS();
    pptx.layout  = 'LAYOUT_WIDE';
    pptx.author  = 'SpendLens';
    pptx.subject = title;
    return pptx;
  }

  function _titleSlide(pptx, title, subtitle) {
    const s = pptx.addSlide();
    s.background = { color: '0A3A6E' };
    s.addText('SpendLens', {
      x: 0.5, y: 1.2, w: 12.33, h: 0.55,
      fontSize: 13, color: 'AACCEE', fontFace: 'Calibri'
    });
    s.addText(title, {
      x: 0.5, y: 1.9, w: 12.33, h: 1.5,
      fontSize: 30, bold: true, color: 'FFFFFF', fontFace: 'Calibri'
    });
    if (subtitle) {
      s.addText(subtitle, {
        x: 0.5, y: 3.6, w: 12.33, h: 0.7,
        fontSize: 15, color: 'AACCEE', fontFace: 'Calibri'
      });
    }
    s.addText(`Generated ${new Date().toLocaleString()}`, {
      x: 0.5, y: 6.8, w: 12.33, h: 0.4,
      fontSize: 9, color: '6688AA', fontFace: 'Calibri', align: 'right'
    });
  }

  function _slideTitle(slide, text) {
    slide.addText(text, {
      x: 0.4, y: 0.15, w: 12.5, h: 0.48,
      fontSize: 17, bold: true, color: '0A3A6E', fontFace: 'Calibri',
      border: { type: 'none' }
    });
  }

  function _canvasData(id) {
    const c = id instanceof HTMLCanvasElement ? id : document.getElementById(id);
    if (!c) return null;
    try { return c.toDataURL('image/png'); } catch { return null; }
  }

  function _tableRows(tableEl, maxRows) {
    if (!tableEl) return [];
    const rows = [];
    const thead = tableEl.querySelector('thead');
    if (thead) {
      rows.push([...thead.querySelectorAll('th')].map(th => ({
        text: th.textContent.trim(),
        options: { bold: true, fill: { color: '0A3A6E' }, color: 'FFFFFF', fontSize: 9, fontFace: 'Calibri' }
      })));
    }
    const bodyRows = [...tableEl.querySelectorAll('tbody tr')];
    const limit = maxRows ? bodyRows.slice(0, maxRows) : bodyRows;
    limit.forEach(tr => {
      rows.push([...tr.querySelectorAll('td')].map(td => ({
        text: td.textContent.trim(),
        options: { fontSize: 8.5, fontFace: 'Calibri' }
      })));
    });
    return rows;
  }

  // ── Dashboard export ──────────────────────────────────────────────────────────

  async function exportDashboard(dateRange, filterLabel) {
    await _loadPptx();

    const label = dateRange || '';
    const pptx  = _initPptx('Dashboard');

    _titleSlide(pptx, 'Spend Dashboard', `${label}${filterLabel ? '  ·  ' + filterLabel : ''}`);

    // ── Slide 2: KPI tiles ───────────────────────────────────────────────────
    const kpiSlide = pptx.addSlide();
    _slideTitle(kpiSlide, 'KPI Summary' + (label ? '  ·  ' + label : ''));

    const tiles = [...document.querySelectorAll('#sl-dashboard .sl-kpi-tile')];
    const COLS = 4, CELL_W = 3.1, CELL_H = 1.38, START_X = 0.2, START_Y = 0.73;
    tiles.forEach((t, i) => {
      const col = i % COLS;
      const row = Math.floor(i / COLS);
      const x = START_X + col * CELL_W;
      const y = START_Y + row * CELL_H;
      const lbl = t.querySelector('.sl-kpi-label')?.textContent?.trim() || '';
      const val = t.querySelector('.sl-kpi-value')?.textContent?.trim() || '—';
      const cnt = t.querySelector('.sl-kpi-count')?.textContent?.trim() || '';
      const dlt = t.querySelector('.sl-delta-up, .sl-delta-down')?.textContent?.trim() || '';

      kpiSlide.addShape(pptx.ShapeType.rect, {
        x, y, w: CELL_W - 0.08, h: CELL_H - 0.08,
        line: { color: 'DDDDDD', width: 0.75 }, fill: { color: 'FAFAFA' }
      });
      kpiSlide.addText(lbl,        { x: x + 0.1, y: y + 0.07, w: CELL_W - 0.2, h: 0.28, fontSize: 8.5, color: '777777', fontFace: 'Calibri' });
      kpiSlide.addText(val,        { x: x + 0.1, y: y + 0.33, w: CELL_W - 0.2, h: 0.55, fontSize: 13,  bold: true, color: '111111', fontFace: 'Calibri' });
      if (cnt) kpiSlide.addText(cnt, { x: x + 0.1, y: y + 0.85, w: CELL_W - 0.2, h: 0.28, fontSize: 7.5, color: '999999', fontFace: 'Calibri' });
      if (dlt) kpiSlide.addText(dlt, { x: x + CELL_W - 0.85, y: y + 0.07, w: 0.75, h: 0.28, fontSize: 8, color: '555555', fontFace: 'Calibri', align: 'right' });
    });

    // ── Slide 3: Spend Trend chart ───────────────────────────────────────────
    const trendData = _canvasData('sl-trend-chart');
    if (trendData) {
      const s = pptx.addSlide();
      _slideTitle(s, 'Monthly Spend Trend');
      s.addImage({ data: trendData, x: 0.5, y: 0.72, w: 12.33, h: 6.05 });
    }

    // ── Slide 4: Top Suppliers chart + table ─────────────────────────────────
    const supChartData = _canvasData('sl-supplier-chart');
    const supTableEl   = document.querySelector('#sl-dashboard .sl-table-wrap .sl-table, #sl-dashboard .sl-card-body .sl-table');
    const supRows      = _tableRows(supTableEl, 20);

    if (supChartData || supRows.length) {
      const s = pptx.addSlide();
      _slideTitle(s, 'Top Suppliers');
      if (supChartData) {
        s.addImage({ data: supChartData, x: 0.4, y: 0.72, w: 5.8, h: 5.8 });
      }
      if (supRows.length) {
        s.addTable(supRows, {
          x: 6.6, y: 0.72, w: 6.5, rowH: 0.32,
          border: { type: 'solid', pt: 0.5, color: 'E0E0E0' },
          autoPage: false
        });
      }
    }

    const fileName = `SpendLens_Dashboard_${(label || 'export').replace(/[^\w-]/g, '_')}.pptx`;
    await pptx.writeFile({ fileName });
  }

  // ── Analytics export ──────────────────────────────────────────────────────────

  async function exportAnalytics(dimension, dateRange) {
    await _loadPptx();

    const label = dateRange || '';
    const pptx  = _initPptx('Analytics');

    _titleSlide(pptx, `Analytics – Spend by ${dimension}`, label);

    // ── Slide 2: Chart ───────────────────────────────────────────────────────
    const chartData = _canvasData('sl-ana-chart');
    if (chartData) {
      const s = pptx.addSlide();
      const chartTitle = document.getElementById('sl-ana-chart-title')?.textContent?.trim()
        || `Spend by ${dimension}`;
      _slideTitle(s, chartTitle);
      s.addImage({ data: chartData, x: 0.5, y: 0.72, w: 12.33, h: 6.05 });
    }

    // ── Slide 3: Detail table ────────────────────────────────────────────────
    const tableEl = document.querySelector('#sl-ana-table table');
    const rows    = _tableRows(tableEl, 50);
    if (rows.length) {
      const s = pptx.addSlide();
      _slideTitle(s, `Detail Table – Spend by ${dimension}`);
      s.addTable(rows, {
        x: 0.4, y: 0.72, w: 12.53, rowH: 0.3,
        border: { type: 'solid', pt: 0.5, color: 'E0E0E0' },
        autoPage: true, autoPageRepeatHeader: true
      });
    }

    const fileName = `SpendLens_Analytics_${dimension}_${(label || 'export').replace(/[^\w-]/g, '_')}.pptx`;
    await pptx.writeFile({ fileName });
  }

  return { exportDashboard, exportAnalytics };
});
