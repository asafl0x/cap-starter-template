sap.ui.define([
  'sap/ui/core/mvc/Controller',
  'spendlens/cockpit/lib/DateHelper',
], function (Controller, DateHelper) {
  'use strict';

  return Controller.extend('spendlens.cockpit.controller.App', {


    onInit() {
      const router = this.getOwnerComponent().getRouter();
      router.attachRouteMatched(this._onRouteMatched, this);

      this.getView().addEventDelegate({ onAfterRendering: () => {
        this._renderFilterBar();
        this._wireSidebar();
      }});

      // Sync alert badge from global state model
      const state = this.getOwnerComponent().getModel('state');
      state.attachPropertyChange(evt => {
        if (evt.getParameter('path') === '/alertCount') {
          this._updateAlertBadge(state.getProperty('/alertCount'));
        }
      });
    },

    _onRouteMatched(evt) {
      const name = evt.getParameter('name');
      document.querySelectorAll('.sl-nav-item[data-route]').forEach(el =>
        el.classList.toggle('active', el.dataset.route === name)
      );
    },

    _wireSidebar() {
      const router = this.getOwnerComponent().getRouter();
      document.querySelectorAll('.sl-nav-item[data-route]').forEach(el => {
        el.addEventListener('click', () => router.navTo(el.dataset.route));
        el.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') el.click(); });
      });
      const settings = document.getElementById('navSettings');
      if (settings) {
        settings.addEventListener('click', () => { window.location.href = '/app/spendlens/config/'; });
        settings.addEventListener('keydown', e => { if (e.key === 'Enter') settings.click(); });
      }
    },

    _updateAlertBadge(count) {
      const badge = document.getElementById('alertBadge');
      if (!badge) return;
      badge.textContent = count > 99 ? '99+' : String(count);
      badge.style.display = count > 0 ? 'inline-block' : 'none';
    },

    _renderFilterBar() {
      const bar   = document.getElementById('globalFilterBar');
      if (!bar || bar._rendered) return;
      bar._rendered = true;

      const state = this.getOwnerComponent().getModel('state');

      // Preset select
      const select = document.createElement('select');
      select.style.cssText = 'border:1px solid #d0d5dd;border-radius:6px;padding:4px 8px;font-size:13px;background:#fff;cursor:pointer;';
      DateHelper.presetItems().forEach(item => {
        const opt = document.createElement('option');
        opt.value = item.key; opt.text = item.text;
        if (item.key === state.getProperty('/datePreset')) opt.selected = true;
        select.appendChild(opt);
      });
      bar.appendChild(select);

      // Custom date inputs
      this._fromInput = this._mkDateInput(state.getProperty('/dateFrom'));
      this._toInput   = this._mkDateInput(state.getProperty('/dateTo'));
      const sep = document.createElement('span');
      sep.textContent = '→';
      sep.style.cssText = 'color:#667085;';
      this._fromInput.style.display = 'none';
      this._toInput.style.display   = 'none';
      sep.style.display             = 'none';
      this._dateSep = sep;
      bar.appendChild(this._fromInput);
      bar.appendChild(sep);
      bar.appendChild(this._toInput);

      select.addEventListener('change', () => {
        const preset = select.value;
        const custom = preset === 'CUSTOM';
        this._fromInput.style.display = custom ? '' : 'none';
        this._toInput.style.display   = custom ? '' : 'none';
        sep.style.display             = custom ? '' : 'none';
        state.setProperty('/datePreset', preset);
        if (!custom) {
          const { dateFrom, dateTo } = DateHelper.resolve(preset);
          state.setProperty('/dateFrom', dateFrom);
          state.setProperty('/dateTo',   dateTo);
          this._fromInput.value = dateFrom;
          this._toInput.value   = dateTo;
          this._broadcast();
        }
      });
      this._fromInput.addEventListener('change', () => {
        state.setProperty('/dateFrom', this._fromInput.value);
        if (this._fromInput.value && this._toInput.value) this._broadcast();
      });
      this._toInput.addEventListener('change', () => {
        state.setProperty('/dateTo', this._toInput.value);
        if (this._fromInput.value && this._toInput.value) this._broadcast();
      });

      // Date field toggle
      const dfLabel = document.createElement('span');
      dfLabel.textContent = 'Field:';
      dfLabel.style.cssText = 'font-size:12px;color:#667085;margin-left:8px;';
      bar.appendChild(dfLabel);

      const dfSel = document.createElement('select');
      dfSel.style.cssText = 'border:1px solid #d0d5dd;border-radius:6px;padding:4px 8px;font-size:13px;background:#fff;cursor:pointer;';
      [['CreationDate','Creation Date'],['LastChangeDateTime','Last Changed']].forEach(([k, t]) => {
        const opt = document.createElement('option');
        opt.value = k; opt.text = t;
        if (k === state.getProperty('/dateField')) opt.selected = true;
        dfSel.appendChild(opt);
      });
      dfSel.addEventListener('change', () => {
        state.setProperty('/dateField', dfSel.value);
        this._broadcast();
      });
      bar.appendChild(dfSel);
    },

    _mkDateInput(val) {
      const el = document.createElement('input');
      el.type = 'date'; el.value = val || '';
      el.style.cssText = 'border:1px solid #d0d5dd;border-radius:6px;padding:4px 8px;font-size:13px;background:#fff;';
      return el;
    },

    _broadcast() {
      sap.ui.getCore().getEventBus().publish('spendlens', 'filtersChanged', {});
    },
  });
});
