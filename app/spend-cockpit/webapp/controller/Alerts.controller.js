sap.ui.define([
  'sap/ui/core/mvc/Controller',
  'spendlens/cockpit/lib/ApiClient',
  'spendlens/cockpit/lib/Formatters',
], function (Controller, Api, Fmt) {
  'use strict';

  return Controller.extend('spendlens.cockpit.controller.Alerts', {

    onInit() {
      this.getOwnerComponent().getRouter().attachRouteMatched(evt => {
        if (evt.getParameter('name') === 'alerts') {
          this._wireControls();
          this._load();
        }
      }, this);

      this.getView().addEventDelegate({ onAfterRendering: () => {
        this._wireControls();
        this._load();
      }});
    },

    _wireControls() {
      const wire = (id, fn) => { const el = document.getElementById(id); if (el && !el._wired) { el._wired = true; el.addEventListener('click', fn); } };
      wire('btnNewAlert',    () => this._showForm());
      wire('btnCancelAlert', () => this._hideForm());
      wire('btnSaveAlert',   () => this._saveAlert());
      wire('btnEvaluate',    () => this._evaluate());
    },

    async _load() {
      await Promise.all([this._renderAlerts(), this._renderHistory()]);
    },

    async _renderAlerts() {
      const grid = document.getElementById('alertGrid');
      if (!grid) return;
      grid.innerHTML = '<div style="color:#667085;font-size:13px;">Loading alerts…</div>';
      try {
        const alerts = await Api.getAlerts();
        grid.innerHTML = '';
        if (!alerts.length) {
          grid.innerHTML = '<div class="sl-empty"><div class="sl-empty-icon">🔔</div><div class="sl-empty-text">No alerts configured yet. Click "+ New Alert" to add one.</div></div>';
          return;
        }
        alerts.forEach(a => grid.appendChild(this._makeAlertCard(a)));
      } catch (e) {
        grid.innerHTML = `<div style="color:#e53e3e;font-size:13px;">Error: ${e.message}</div>`;
      }
    },

    _makeAlertCard(a) {
      const card = document.createElement('div');
      const isTriggered = a.isTriggered && a.isActive;
      card.className = `sl-alert-card ${isTriggered ? 'triggered' : (a.isActive ? 'ok' : '')}`;

      const statusClass = !a.isActive ? 'inactive' : isTriggered ? 'triggered' : 'ok';
      const statusText  = !a.isActive ? 'Inactive' : isTriggered ? 'Triggered' : 'OK';

      const dimLabel = a.scopeDimension && a.scopeValue ? ` · ${a.scopeDimension}: ${a.scopeValue}` : '';
      const metricFmt = isNaN(a.thresholdValue) ? a.thresholdValue : Fmt.compact(a.thresholdValue, 'EUR');

      card.innerHTML = `
        <div class="sl-alert-actions">
          <button data-id="${a.ID}" class="btn-toggle-alert"
            style="padding:4px 10px;border:1px solid #d0d5dd;border-radius:6px;background:#fff;font-size:11px;cursor:pointer;">
            ${a.isActive ? 'Disable' : 'Enable'}
          </button>
          <button data-id="${a.ID}" class="btn-delete-alert"
            style="padding:4px 10px;border:1px solid #fee2e2;border-radius:6px;background:#fff;color:#e53e3e;font-size:11px;cursor:pointer;">
            ✕
          </button>
        </div>
        <div class="sl-alert-name">${a.name}</div>
        <div class="sl-alert-meta">
          ${a.metric} ${a.operator} ${metricFmt}${dimLabel} · ${a.period || 'ROLLING90D'}
        </div>
        ${a.currentValue != null ? `<div style="font-size:13px;margin-bottom:10px;">Current: <strong>${Fmt.compact(a.currentValue, 'EUR')}</strong></div>` : ''}
        <span class="sl-alert-status ${statusClass}">
          <span class="sl-alert-dot"></span>${statusText}
        </span>
        ${a.lastTriggeredAt ? `<div style="font-size:11px;color:#667085;margin-top:8px;">Last triggered: ${Fmt.date(a.lastTriggeredAt)}</div>` : ''}`;

      card.querySelector('.btn-toggle-alert').addEventListener('click', () => this._toggleAlert(a.ID, !a.isActive));
      card.querySelector('.btn-delete-alert').addEventListener('click', () => this._deleteAlert(a.ID));
      return card;
    },

    async _renderHistory() {
      const wrap = document.getElementById('alertHistory');
      if (!wrap) return;
      wrap.innerHTML = '<div style="padding:16px 20px;color:#667085;font-size:13px;">Loading…</div>';
      try {
        const rows = await Api.getAlertHistory();
        if (!rows.length) {
          wrap.innerHTML = '<div style="padding:24px 20px;color:#667085;font-size:13px;text-align:center;">No trigger events recorded yet.</div>';
          return;
        }
        wrap.innerHTML = '';
        rows.forEach((r, i) => {
          const row = document.createElement('div');
          row.style.cssText = `display:flex;align-items:center;gap:12px;padding:12px 20px;border-bottom:1px solid #f0f2f5;background:${i % 2 ? '#fafafa' : '#fff'};font-size:13px;`;
          row.innerHTML = `
            <span style="color:#e53e3e;font-size:16px;">🔔</span>
            <span style="flex:1;font-weight:500;color:#101828;">${r.alertName || 'Alert'}</span>
            <span style="color:#667085;">${Fmt.compact(r.triggeredValue, 'EUR')} vs threshold ${Fmt.compact(r.thresholdValue, 'EUR')}</span>
            <span style="color:#667085;white-space:nowrap;">${Fmt.date(r.triggeredAt)}</span>
            ${r.isDismissed ? '<span class="sl-badge neutral">Dismissed</span>' : `<button data-hid="${r.ID}" class="btn-dismiss" style="padding:3px 10px;border:1px solid #d0d5dd;border-radius:6px;background:#fff;font-size:11px;cursor:pointer;">Dismiss</button>`}`;
          if (!r.isDismissed) {
            row.querySelector('.btn-dismiss')?.addEventListener('click', async (e) => {
              await Api.dismissAlert(r.alert_ID);
              this._load();
            });
          }
          wrap.appendChild(row);
        });
      } catch (e) {
        wrap.innerHTML = `<div style="padding:16px 20px;color:#e53e3e;font-size:13px;">Error: ${e.message}</div>`;
      }
    },

    _showForm() {
      const w = document.getElementById('alertFormWrap');
      if (w) w.style.display = 'block';
    },

    _hideForm() {
      const w = document.getElementById('alertFormWrap');
      if (w) w.style.display = 'none';
      this._clearForm();
    },

    _clearForm() {
      ['alertName', 'alertThreshold', 'alertDimValue', 'alertEmail'].forEach(id => {
        const el = document.getElementById(id); if (el) el.value = '';
      });
    },

    async _saveAlert() {
      const name      = document.getElementById('alertName')?.value?.trim();
      const metric    = document.getElementById('alertMetric')?.value;
      const threshold = parseFloat(document.getElementById('alertThreshold')?.value);
      const operator  = document.getElementById('alertOperator')?.value;
      const dimension = document.getElementById('alertDimension')?.value;
      const dimValue  = document.getElementById('alertDimValue')?.value?.trim();
      const period    = document.getElementById('alertPeriod')?.value;
      const email     = document.getElementById('alertEmail')?.value?.trim();

      if (!name || isNaN(threshold)) {
        sap.m.MessageToast.show('Please fill in Name and Threshold.');
        return;
      }

      const btn = document.getElementById('btnSaveAlert');
      if (btn) { btn.disabled = true; btn.textContent = 'Saving…'; }
      try {
        await Api.createAlert({ name, metric, thresholdValue: threshold, operator, scopeDimension: dimension || null, scopeValue: dimValue || null, period, notifyEmail: email || null, isActive: true });
        this._hideForm();
        await this._renderAlerts();
      } catch (e) {
        sap.m.MessageToast.show(`Save failed: ${e.message}`);
      } finally {
        if (btn) { btn.disabled = false; btn.textContent = 'Save Alert'; }
      }
    },

    async _toggleAlert(id, isActive) {
      try {
        await Api.updateAlert(id, { isActive });
        await this._renderAlerts();
      } catch (e) {
        sap.m.MessageToast.show(`Update failed: ${e.message}`);
      }
    },

    async _deleteAlert(id) {
      try {
        await Api.deleteAlert(id);
        await this._renderAlerts();
      } catch (e) {
        sap.m.MessageToast.show(`Delete failed: ${e.message}`);
      }
    },

    async _evaluate() {
      const btn = document.getElementById('btnEvaluate');
      if (btn) { btn.disabled = true; btn.textContent = '⏳ Evaluating…'; }
      try {
        await Api.evaluateAlerts();
        sap.m.MessageToast.show('Alert evaluation complete.');
        await this._load();
      } catch (e) {
        sap.m.MessageToast.show(`Evaluation failed: ${e.message}`);
      } finally {
        if (btn) { btn.disabled = false; btn.textContent = '▶ Evaluate Now'; }
      }
    },
  });
});
