// © 2026 ASAPIO GmbH. Licensed under Proprietary License.
sap.ui.define([
  'sap/ui/core/mvc/Controller'
], function (Controller) {
  'use strict';

  return Controller.extend('spendlens.app.controller.Help', {

    onInit() {
      this._rendered = false;
      const router = this.getOwnerComponent().getRouter();
      router.getRoute('help').attachPatternMatched(this._onMatched, this);
    },

    async _onMatched() {
      await this._ensureDom();
      if (this._rendered) return;
      await this._render();
    },

    _ensureDom() {
      return new Promise(resolve => {
        const check = () => { document.getElementById('sl-help') ? resolve() : setTimeout(check, 60); };
        check();
      });
    },

    // ── Render ────────────────────────────────────────────────────────────────

    async _render() {
      const el = document.getElementById('sl-help');
      if (!el) return;
      el.setAttribute('data-sl-help', '');
      el.__ctrl = this;

      el.innerHTML = `
        <div class="sl-page-header">
          <div>
            <h1 class="sl-page-title">Help &amp; Documentation</h1>
            <p class="sl-page-subtitle">ASAPIO Spend Lens — SAP S/4HANA Procurement Intelligence</p>
          </div>
          <div style="display:flex;gap:8px;align-items:center">
            <input type="search" id="sl-help-search" placeholder="Search docs…"
              style="height:34px;padding:0 10px;border:1px solid var(--sl-border);border-radius:4px;font-size:13px;width:220px"
              aria-label="Search documentation"
              oninput="document.querySelector('[data-sl-help]').__ctrl._onSearch(this.value)"/>
            <button class="sl-btn sl-btn-ghost" onclick="window.print()" aria-label="Print">⎙ Print</button>
          </div>
        </div>
        <div id="sl-help-tabs" style="margin-bottom:20px"></div>
        <div class="sl-help-layout">
          <nav class="sl-help-toc" id="sl-help-toc" aria-label="Table of contents">
            <div style="padding:16px;color:var(--sl-text-muted);font-size:12px">Loading…</div>
          </nav>
          <article class="sl-help-content" id="sl-help-body" role="main">
            <div class="sl-empty" style="padding:48px">
              <div class="sl-empty-icon">⏳</div>
              <div>Loading documentation…</div>
            </div>
          </article>
        </div>`;

      try {
        const [r1, r2] = await Promise.all([
          fetch('/app/help-content'),
          fetch('/app/techdoc'),
        ]);
        if (!r1.ok) throw new Error(`help-content HTTP ${r1.status}`);
        if (!r2.ok) throw new Error(`techdoc HTTP ${r2.status}`);
        this._mdGuide  = await r1.text();
        this._mdTech   = await r2.text();
        this._activeTab = 'guide';
        this._renderTabs();
        this._applyContent(this._mdGuide);
        this._rendered = true;
      } catch (e) {
        const body = document.getElementById('sl-help-body');
        if (body) body.innerHTML = `
          <div class="sl-empty">
            <div class="sl-empty-icon">⚠</div>
            <div class="sl-empty-title">Could not load documentation</div>
            <div style="margin-top:4px;font-size:12px">${e.message}</div>
          </div>`;
      }
    },

    _renderTabs() {
      const tabBar = document.getElementById('sl-help-tabs');
      if (!tabBar) return;
      tabBar.innerHTML = `
        <div class="sl-settings-tabs" style="margin-bottom:0;border-bottom:2px solid var(--sl-border)">
          <button class="sl-settings-tab${this._activeTab === 'guide' ? ' sl-settings-tab-active' : ''}"
            onclick="document.querySelector('[data-sl-help]').__ctrl._switchTab('guide')">User Guide</button>
          <button class="sl-settings-tab${this._activeTab === 'tech' ? ' sl-settings-tab-active' : ''}"
            onclick="document.querySelector('[data-sl-help]').__ctrl._switchTab('tech')">Technical Reference</button>
        </div>`;
    },

    _switchTab(tab) {
      this._activeTab = tab;
      this._renderTabs();
      this._applyContent(tab === 'guide' ? this._mdGuide : this._mdTech);
      const search = document.getElementById('sl-help-search');
      if (search) { search.value = ''; this._onSearch(''); }
    },

    _applyContent(md) {
      const body = document.getElementById('sl-help-body');
      const toc  = document.getElementById('sl-help-toc');
      if (!body) return;

      body.innerHTML = this._parseMarkdown(md);

      // Build TOC from rendered H2 headings
      if (toc) {
        const h2s = [...body.querySelectorAll('h2.sl-help-h2')];
        if (h2s.length) {
          toc.innerHTML = `
            <div class="sl-help-toc-label">Contents</div>
            ${h2s.map(h => `
              <a class="sl-help-toc-link" href="javascript:void(0)" data-target="${h.id}"
                onclick="document.querySelector('[data-sl-help]').__ctrl._scrollTo('${h.id}')">
                ${h.textContent}
              </a>`).join('')}`;
        } else {
          toc.innerHTML = '';
        }
      }

      // Highlight active TOC link on scroll
      this._initScrollSpy();
    },

    _scrollTo(id) {
      const target = document.getElementById(id);
      if (!target) return;
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      this._setActiveTocLink(id);
    },

    _setActiveTocLink(id) {
      document.querySelectorAll('.sl-help-toc-link').forEach(a => {
        a.classList.toggle('active', a.dataset.target === id);
      });
    },

    _initScrollSpy() {
      if (this._scrollObs) this._scrollObs.disconnect();
      const links = [...document.querySelectorAll('.sl-help-toc-link')];
      if (!links.length) return;

      const scrollEl = document.querySelector('.sapMScrollContainerScroll');
      if (!scrollEl) return;

      const headings = links.map(a => document.getElementById(a.dataset.target));

      const onScroll = () => {
        const scroll = scrollEl.scrollTop;
        let active = null;
        for (const h of headings) {
          if (!h) continue;
          if (h.offsetTop - 40 <= scroll) active = h.id;
        }
        if (active) this._setActiveTocLink(active);
      };

      scrollEl.addEventListener('scroll', onScroll, { passive: true });
      this._cleanupScroll = () => scrollEl.removeEventListener('scroll', onScroll);
    },

    onExit() {
      if (this._cleanupScroll) this._cleanupScroll();
    },

    // ── Search ────────────────────────────────────────────────────────────────

    _onSearch(query) {
      const q = (query || '').trim().toLowerCase();
      const body = document.getElementById('sl-help-body');
      if (!body) return;

      if (!q) {
        // Clear search: restore full content
        body.querySelectorAll('.sl-help-section').forEach(s => s.style.display = '');
        body.querySelectorAll('.sl-help-search-none').forEach(e => e.remove());
        return;
      }

      let shown = 0;
      body.querySelectorAll('.sl-help-section').forEach(s => {
        const match = s.textContent.toLowerCase().includes(q);
        s.style.display = match ? '' : 'none';
        if (match) shown++;
      });

      // Remove old no-results message
      body.querySelector('.sl-help-search-none')?.remove();
      if (!shown) {
        const msg = document.createElement('p');
        msg.className = 'sl-help-search-none';
        msg.style.cssText = 'padding:24px;color:var(--sl-text-muted);text-align:center;font-size:14px';
        msg.textContent = `No results for "${query}"`;
        body.appendChild(msg);
      }
    },

    // ── Markdown parser ───────────────────────────────────────────────────────

    _parseMarkdown(md) {
      const lines = md.split('\n');
      const out   = [];
      let state   = 'normal';   // normal | code | list | table
      let listType  = '';
      let listItems = [];
      let tableRows = [];
      let codeLines = [];
      let paraLines = [];
      let inSection = false;

      const flush = () => {
        if (paraLines.length) {
          const t = paraLines.join(' ').trim();
          if (t) out.push(`<p>${this._inline(t)}</p>`);
          paraLines = [];
        }
        if (listItems.length) {
          const tag = listType === 'ol' ? 'ol' : 'ul';
          out.push(`<${tag} class="sl-help-list">${listItems.map(i => `<li>${this._inline(i)}</li>`).join('')}</${tag}>`);
          listItems = []; listType = ''; state = 'normal';
        }
        if (tableRows.length) {
          const sepIdx = tableRows.findIndex(r => r.every(c => /^[|:\- ]+$/.test(c)));
          const headerRows = tableRows.slice(0, sepIdx > 0 ? sepIdx : 1);
          const bodyRows   = tableRows.slice(sepIdx > 0 ? sepIdx + 1 : 1);
          out.push(
            `<div class="sl-table-wrap"><table class="sl-table">` +
            `<thead>${headerRows.map(r => `<tr>${r.map(c => `<th>${this._inline(c)}</th>`).join('')}</tr>`).join('')}</thead>` +
            `<tbody>${bodyRows.map(r => `<tr>${r.map(c => `<td>${this._inline(c)}</td>`).join('')}</tr>`).join('')}</tbody>` +
            `</table></div>`
          );
          tableRows = []; state = 'normal';
        }
      };

      for (const line of lines) {

        // ── Code fence ──────────────────────────────────────────────────────
        if (line.startsWith('```')) {
          if (state === 'code') {
            const escaped = codeLines
              .map(l => l.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;'))
              .join('\n');
            out.push(`<pre class="sl-help-pre"><code>${escaped}</code></pre>`);
            codeLines = []; state = 'normal';
          } else {
            flush();
            state = 'code';
          }
          continue;
        }
        if (state === 'code') { codeLines.push(line); continue; }

        // ── Blank line ───────────────────────────────────────────────────────
        if (!line.trim()) { flush(); continue; }

        // ── Headings ─────────────────────────────────────────────────────────
        const h4 = line.match(/^#### (.+)/);
        const h3 = line.match(/^### (.+)/);
        const h2 = line.match(/^## (.+)/);
        const h1 = line.match(/^# (.+)/);

        if (h1) {
          flush();
          const id = this._headingId(h1[1]);
          out.push(`<h1 id="${id}" class="sl-help-h1">${this._inline(h1[1])}</h1>`);
          continue;
        }
        if (h2) {
          flush();
          if (inSection) out.push('</section>');
          const id = this._headingId(h2[1]);
          out.push(`<section class="sl-help-section"><h2 id="${id}" class="sl-help-h2">${this._inline(h2[1])}</h2>`);
          inSection = true;
          continue;
        }
        if (h3) {
          flush();
          const id = this._headingId(h3[1]);
          out.push(`<h3 id="${id}" class="sl-help-h3">${this._inline(h3[1])}</h3>`);
          continue;
        }
        if (h4) {
          flush();
          out.push(`<h4 class="sl-help-h4">${this._inline(h4[1])}</h4>`);
          continue;
        }

        // ── HR ────────────────────────────────────────────────────────────────
        if (/^---+$/.test(line.trim())) {
          flush();
          out.push('<hr class="sl-help-hr">');
          continue;
        }

        // ── Blockquote ───────────────────────────────────────────────────────
        if (line.startsWith('> ')) {
          flush();
          out.push(`<blockquote class="sl-help-quote">${this._inline(line.slice(2))}</blockquote>`);
          continue;
        }

        // ── Table ─────────────────────────────────────────────────────────────
        if (line.startsWith('|')) {
          if (state !== 'table') { flush(); state = 'table'; }
          const cells = line.split('|').slice(1, -1).map(c => c.trim());
          tableRows.push(cells);
          continue;
        }
        if (state === 'table') flush();

        // ── Lists ─────────────────────────────────────────────────────────────
        const ulM = line.match(/^[-*] (.+)/);
        if (ulM) {
          if (state !== 'list' || listType !== 'ul') { flush(); state = 'list'; listType = 'ul'; }
          listItems.push(ulM[1]);
          continue;
        }
        const olM = line.match(/^\d+\. (.+)/);
        if (olM) {
          if (state !== 'list' || listType !== 'ol') { flush(); state = 'list'; listType = 'ol'; }
          listItems.push(olM[1]);
          continue;
        }
        if (state === 'list') flush();

        // ── Paragraph ─────────────────────────────────────────────────────────
        paraLines.push(line);
      }

      flush();
      if (inSection) out.push('</section>');
      return out.join('\n');
    },

    _headingId(text) {
      // GitHub-compatible heading ID algorithm
      return text.toLowerCase()
        .replace(/\s/g, '-')
        .replace(/[^\w-]/g, '');
    },

    _inline(text) {
      return text
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        // Links first (before other replacements mutate the content)
        .replace(/\[([^\]]+)\]\(([^)]+)\)/g,
          '<a href="$2" target="_blank" rel="noopener noreferrer" class="sl-help-link">$1</a>')
        .replace(/`([^`]+)`/g, '<code class="sl-help-ic">$1</code>')
        .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
        .replace(/\*([^*]+)\*/g, '<em>$1</em>');
    }
  });
});
