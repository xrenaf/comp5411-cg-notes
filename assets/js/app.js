/* ==========================================================================
   Shared Interactive Runtime for COMP5411 Static Study Atlas
   - Standalone Dictionary page renderer & live filter (dictionary.html)
   - Offline KaTeX auto-rendering
   - Sticky hanging right-margin TOC + ScrollSpy + Mobile TOC
   - Separated Hover Tooltips: Dictionary Atoms vs. Core Concept Cards
   - Upgraded 3-Tab Slide-Over Sidebar Drawer (Dictionary | Concepts | Symbols, hotkey: N)
   - Interactive Olog Typed Concept Knowledge Graph (on Atlas page)
   ========================================================================== */

(function () {
  'use strict';

  const dictList = Array.isArray(window.CG_DICTIONARY) ? window.CG_DICTIONARY : [];
  const glossaryList = Array.isArray(window.CG_GLOSSARY) ? window.CG_GLOSSARY : [];
  const conceptList = glossaryList.filter(i => i.category !== 'symbol');
  const symbolList = glossaryList.filter(i => i.category === 'symbol');

  // Unified lookup map while preserving clear source distinction
  const termLookup = new Map();
  glossaryList.forEach(item => {
    termLookup.set(item.id, Object.assign({ _source: item.category === 'symbol' ? 'symbol' : 'concept' }, item));
  });
  dictList.forEach(item => {
    termLookup.set(item.id, Object.assign({ _source: 'dictionary' }, item));
  });

  /* ------------------------------------------------------------------------
     0. Standalone Dictionary Page Renderer (dictionary.html)
     ------------------------------------------------------------------------ */
  function initDictionaryPage() {
    const root = document.getElementById('dictionary-root');
    if (!root || !dictList.length) return;

    const groups = [
      { key: 'rendering', id: 'dict-sec-rendering', toc: '1. Rendering & Screen', title: '1. Rendering & Screen Atoms' },
      { key: 'buffers',   id: 'dict-sec-buffers',   toc: '2. Buffers & Pipeline', title: '2. Buffers, Shaders & Pipeline Atoms' },
      { key: 'geometry',  id: 'dict-sec-geometry',  toc: '3. Geometry & Mesh',    title: '3. Geometry, Math & Mesh Atoms' },
      { key: 'signals',   id: 'dict-sec-signals',   toc: '4. Signals, Curves & VR', title: '4. Signals, Textures, Shadows, Curves & VR Atoms' }
    ];

    root.innerHTML = groups.map(g => {
      const items = dictList.filter(d => d.group === g.key);
      const visuals = window.CG_DICT_VISUALS || {};
      const cards = items.map(item => {
        const relHtml = (item.related || []).map(r =>
          '<a class="xref-pill" href="' + escapeHtml(r.href) + '">' + escapeHtml(r.label) + '</a>'
        ).join('');
        const visHtml = visuals[item.id]
          ? '<div class="dict-card-visual">' + visuals[item.id] + '</div>'
          : '';
        return (
          '<article class="dict-card" id="dict-' + escapeHtml(item.id) + '" data-dict-group="' + escapeHtml(item.group) + '" data-search="' +
            escapeHtml((item.name + ' ' + item.symbol + ' ' + item.chapter + ' ' + item.intuition + ' ' + item.definition + ' ' + item.id).toLowerCase()) + '">' +
            '<div class="dict-card-head">' +
              '<div class="dict-card-title-group">' +
                '<span class="dict-card-sym">' + escapeHtml(item.symbol) + '</span>' +
                '<span class="dict-card-name">' + escapeHtml(item.name) + '</span>' +
              '</div>' +
              '<span class="dict-card-prov">' + escapeHtml(item.provenance || item.chapter) + '</span>' +
            '</div>' +
            '<div class="dict-card-body">' +
              '<p class="dict-card-intuition"><strong>Intuition:</strong>' + escapeHtml(item.intuition) + '</p>' +
              visHtml +
              '<div class="dict-card-def">' +
                '<p><strong>Course Definition:</strong> ' + escapeHtml(item.definition) + '</p>' +
                (item.zhRef ? '<div class="dict-card-zh"><strong>In brief:</strong>' + escapeHtml(item.zhRef) + '</div>' : '') +
              '</div>' +
              (relHtml ? '<div class="dict-card-related"><span class="dict-rel-label">Used in</span>' + relHtml + '</div>' : '') +
            '</div>' +
          '</article>'
        );
      }).join('');

      return (
        '<section class="dict-section" data-section-group="' + g.key + '">' +
          '<h2 id="' + g.id + '" data-toc-label="' + g.toc + '">' + g.title + '</h2>' +
          cards +
        '</section>'
      );
    }).join('');

    const searchInput = document.getElementById('dict-search');
    const countEl = document.getElementById('dict-count');
    const filterWrap = document.getElementById('dict-filters');
    let activeGroup = 'all';

    function applyFilter() {
      const q = (searchInput ? searchInput.value : '').trim().toLowerCase();
      let visibleCount = 0;

      root.querySelectorAll('.dict-section').forEach(sec => {
        const sg = sec.getAttribute('data-section-group');
        let secVisible = 0;
        sec.querySelectorAll('.dict-card').forEach(card => {
          const matchesGroup = activeGroup === 'all' || sg === activeGroup;
          const matchesQuery = !q || card.getAttribute('data-search').includes(q);
          const show = matchesGroup && matchesQuery;
          card.style.display = show ? '' : 'none';
          if (show) { secVisible++; visibleCount++; }
        });
        sec.style.display = secVisible > 0 ? '' : 'none';
      });

      if (countEl) {
        countEl.textContent = visibleCount + ' / ' + dictList.length + ' terms';
      }
    }

    if (searchInput) {
      searchInput.addEventListener('input', applyFilter);
    }
    if (filterWrap) {
      filterWrap.querySelectorAll('[data-dict-group]').forEach(btn => {
        btn.addEventListener('click', () => {
          activeGroup = btn.getAttribute('data-dict-group');
          filterWrap.querySelectorAll('[data-dict-group]').forEach(b => b.classList.toggle('active', b === btn));
          applyFilter();
        });
      });
    }

    applyFilter();
    if (typeof window.initDictRaysWidget === 'function') {
      window.initDictRaysWidget();
    }
  }

  /* ------------------------------------------------------------------------
     1. KaTeX Rendering
     ------------------------------------------------------------------------ */
  function renderMath() {
    if (typeof window.renderMathInElement !== 'function') return;
    window.renderMathInElement(document.body, {
      delimiters: [
        { left: '$$', right: '$$', display: true },
        { left: '\\[', right: '\\]', display: true },
        { left: '$', right: '$', display: false },
        { left: '\\(', right: '\\)', display: false }
      ],
      throwOnError: false,
      strict: false
    });
  }

  /* ------------------------------------------------------------------------
     2. Auto-build Sticky Right-Margin TOC & Mobile TOC + Heading Anchors
     ------------------------------------------------------------------------ */
  function initTOC() {
    const paper = document.querySelector('.paper-sheet');
    const desktopList = document.getElementById('toc-desktop-list');
    const mobileList = document.getElementById('toc-mobile-list');
    if (!paper || (!desktopList && !mobileList)) return;

    const headings = Array.from(paper.querySelectorAll('h2[id], h3[id]')).filter(
      el => !el.hasAttribute('data-toc-skip')
    );

    const links = [];
    headings.forEach(h => {
      if (!h.querySelector('.heading-anchor')) {
        const a = document.createElement('a');
        a.className = 'heading-anchor';
        a.href = '#' + h.id;
        a.setAttribute('aria-label', 'Link to section');
        a.textContent = '#';
        h.appendChild(a);
      }

      const label = h.getAttribute('data-toc-label') || h.childNodes[0].textContent.trim();
      const level = h.tagName === 'H3' ? 'level-3' : 'level-2';

      [desktopList, mobileList].forEach(list => {
        if (!list) return;
        const li = document.createElement('li');
        const link = document.createElement('a');
        link.href = '#' + h.id;
        link.className = 'toc-link ' + level;
        link.textContent = label;
        li.appendChild(link);
        list.appendChild(li);
        if (list === desktopList) {
          links.push({ id: h.id, el: h, link });
        }
      });
    });

    if (!links.length) return;

    const header = document.querySelector('.site-header');

    function updateActive() {
      const scrollY = window.scrollY + (header?.offsetHeight || 0) + 28;
      let current = links[0];
      for (let i = 0; i < links.length; i++) {
        if (links[i].el.offsetTop <= scrollY) {
          current = links[i];
        }
      }
      links.forEach(item => item.link.classList.toggle('active', item === current));
    }

    window.addEventListener('scroll', updateActive, { passive: true });
    updateActive();
  }

  /* ------------------------------------------------------------------------
     Helper: Reliable Same-Page & Cross-Page Anchor Jump + Highlight Pulse
     ------------------------------------------------------------------------ */
  function currentPageFile() {
    const seg = window.location.pathname.split('/').pop();
    return seg || 'index.html';
  }

  function parseHref(href) {
    if (!href) return { file: '', hash: '' };
    const idx = href.indexOf('#');
    if (idx === -1) return { file: href, hash: '' };
    return { file: href.slice(0, idx), hash: href.slice(idx + 1) };
  }

  function isSamePageHref(href) {
    const { file, hash } = parseHref(href);
    if (!hash) return false;
    return !file || file === currentPageFile();
  }

  function jumpToAnchor(hashId, behavior = 'auto') {
    if (!hashId) return false;
    const el = document.getElementById(hashId);
    if (!el) return false;
    // If on dictionary page and card was hidden by filter, reset filter first
    if (el.classList.contains('dict-card') && el.style.display === 'none') {
      const s = document.getElementById('dict-search');
      if (s) s.value = '';
      const allBtn = document.querySelector('[data-dict-group="all"]');
      if (allBtn) allBtn.click();
    }
    let collapsed = el.closest('details:not([open])');
    while (collapsed) {
      collapsed.open = true;
      collapsed = collapsed.parentElement.closest('details:not([open])');
    }
    el.scrollIntoView({ behavior, block: 'start' });
    el.classList.remove('jump-highlight');
    void el.offsetWidth;
    el.classList.add('jump-highlight');
    try {
      history.replaceState(null, '', '#' + hashId);
    } catch (_) {
      window.location.hash = hashId;
    }
    return true;
  }

  function normalizeSearch(text) {
    return text.normalize('NFKD')
      .replace(/\p{M}/gu, '')
      .replace(/([a-z])([A-Z])/g, '$1 $2')
      .toLowerCase()
      .replace(/[^\p{L}\p{N}]+/gu, ' ')
      .trim();
  }

  function initSiteSearch() {
    const form = document.querySelector('.site-search');
    if (!form) return;
    const input = form.querySelector('.site-search-input');
    const panel = form.querySelector('.site-search-panel');
    const status = form.querySelector('.site-search-status');
    const results = form.querySelector('.site-search-results');
    const glossaryAliases = new Map();
    let firstMatch;

    glossaryList.forEach(({ href, name, id, symbol }) => {
      const aliases = glossaryAliases.get(href) || [];
      aliases.push(name, id, symbol);
      glossaryAliases.set(href, aliases);
    });

    const dictionaryEntries = dictList.map(({ href, name, chapter, id, symbol, definition, intuition }) =>
      [href, name, `Dictionary · ${chapter}`, 'term', [id, symbol].join(' '), [definition, intuition].join(' ')]
    );
    const entries = [...(window.CG_SEARCH_INDEX || []), ...dictionaryEntries]
      .map(([href, title, context, kind, aliases, body]) => {
        const name = normalizeSearch(title);
        return {
          href, title, context, kind, name,
          compactName: name.replaceAll(' ', ''),
          aliases: normalizeSearch([aliases, ...(glossaryAliases.get(href) || [])].join(' ')),
          body: normalizeSearch(body)
        };
      });

    function score(entry, query, words, compactQuery) {
      const { name, compactName, aliases, body, kind } = entry;
      const title = ' ' + name + ' ';
      const phrase = ' ' + query + ' ';
      const priority = kind === 'concept' ? 10 : kind === 'term' ? 6 : 0;
      if (name === query || compactName === compactQuery) return 160 + priority;
      if (title.includes(phrase)) return 130 + priority;
      if ((' ' + aliases + ' ').includes(phrase)) return 108 + priority;
      if (query.length >= 3 && compactName.includes(compactQuery)) return 98 + priority;

      const hasWord = (text, word) => text.includes(' ' + word + (word.length <= 2 ? ' ' : ''));
      const keywords = title + aliases + ' ';
      const article = ' ' + body + ' ';
      let points = 0;
      for (const word of words) {
        if (hasWord(title, word)) points += 18;
        else if (hasWord(keywords, word)) points += 10;
        else if (hasWord(article, word)) points += 1;
        else return 0;
      }
      if (article.includes(phrase)) points += 8;
      return Math.min(points, 86) + priority;
    }

    function updateResults() {
      const query = normalizeSearch(input.value);
      firstMatch = null;
      results.replaceChildren();
      if (!query) {
        panel.hidden = true;
        return;
      }

      const words = Array.from(new Set(query.split(' ')));
      const compactQuery = query.replaceAll(' ', '');
      const matches = entries
        .map(entry => ({ entry, score: score(entry, query, words, compactQuery) }))
        .filter(match => match.score > 0)
        .sort((a, b) => b.score - a.score);
      firstMatch = matches[0]?.entry;
      matches.forEach(({ entry }) => {
        const item = document.createElement('li');
        const link = document.createElement('a');
        const context = document.createElement('small');
        link.href = entry.href;
        link.textContent = entry.title;
        context.textContent = entry.context;
        link.append(context);
        item.append(link);
        results.append(item);
      });
      status.textContent = matches.length
        ? `${matches.length} result${matches.length === 1 ? '' : 's'}`
        : 'No matching topics.';
      panel.hidden = false;
    }

    function jumpToLocalResult(href) {
      if (!isSamePageHref(href)) return false;
      const { hash } = parseHref(href);
      const target = document.getElementById(hash);
      if (!target) return false;
      panel.hidden = true;
      input.blur();
      if (location.hash !== '#' + hash) history.pushState(null, '', '#' + hash);
      jumpToAnchor(hash, 'instant');
      if (!target.hasAttribute('tabindex')) target.tabIndex = -1;
      target.focus({ preventScroll: true });
      return true;
    }

    input.addEventListener('input', updateResults);
    input.addEventListener('focus', updateResults);
    form.addEventListener('submit', event => {
      event.preventDefault();
      if (panel.hidden) updateResults();
      if (firstMatch && !jumpToLocalResult(firstMatch.href)) window.location.assign(firstMatch.href);
    });

    results.addEventListener('click', event => {
      const link = event.target.closest('a');
      if (!link || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      if (jumpToLocalResult(link.getAttribute('href'))) event.preventDefault();
    });
    form.addEventListener('keydown', event => {
      if (panel.hidden) return;
      if (event.key === 'Escape') {
        event.preventDefault();
        input.focus();
        panel.hidden = true;
        return;
      }
      if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') return;
      const links = Array.from(results.querySelectorAll('a'));
      if (!links.length) return;
      const current = links.indexOf(document.activeElement);
      const next = event.key === 'ArrowDown'
        ? links[current + 1] || links[0]
        : links[current - 1] || links.at(-1);
      event.preventDefault();
      next.focus();
    });
    document.addEventListener('pointerdown', event => {
      if (!form.contains(event.target)) panel.hidden = true;
    });
    form.addEventListener('focusout', event => {
      if (event.relatedTarget && !form.contains(event.relatedTarget)) panel.hidden = true;
    });
  }

  /* ------------------------------------------------------------------------
     3. Separated Inline Hover Tooltips (Dictionary vs. Concept Cards)
     ------------------------------------------------------------------------ */
  function initGlossaryTooltips() {
    let tooltip = document.getElementById('glossary-tooltip');
    if (!tooltip) {
      tooltip = document.createElement('div');
      tooltip.id = 'glossary-tooltip';
      tooltip.setAttribute('role', 'tooltip');
      document.body.appendChild(tooltip);
    }

    let hideTimer = null;

    function hideNow() {
      clearTimeout(hideTimer);
      tooltip.classList.remove('visible');
    }

    function showTooltip(target) {
      const id = target.getAttribute('data-term');
      const entry = termLookup.get(id);
      if (!entry) return;
      clearTimeout(hideTimer);

      const { hash } = parseHref(entry.href);
      const samePage = isSamePageHref(entry.href);
      const alreadyInsideTarget = samePage && hash && target.closest('#' + CSS.escape(hash));

      const isDict = entry._source === 'dictionary';
      const isSym = entry._source === 'symbol';
      const badgeClass = isDict ? 'is-dict' : (isSym ? 'is-symbol' : 'is-concept');
      const badgeLabel = isDict ? 'Dictionary' : (isSym ? 'Symbol' : 'Concept Card');
      const jumpText = isDict ? 'View in dictionary' : 'Open chapter card';

      const actionHtml = alreadyInsideTarget
        ? '<span class="tt-here">You are viewing the full card</span>'
        : '<a class="tt-jump-link" href="' + escapeHtml(entry.href) + '">' + jumpText + '</a>';

      tooltip.innerHTML =
        '<div class="tt-badge-row">' +
          '<span class="tt-badge ' + badgeClass + '">' + badgeLabel + '</span>' +
          '<span class="tt-sym">' + escapeHtml(entry.symbol || entry.chapter) + '</span>' +
        '</div>' +
        '<div class="tt-head">' +
          '<span class="tt-title">' + escapeHtml(entry.name) + '</span>' +
        '</div>' +
        '<p class="tt-body">' + escapeHtml(entry.intuition) + '</p>' +
        '<div class="tt-foot">' + escapeHtml(entry.chapter) +
        ' &nbsp;·&nbsp; ' + actionHtml + '</div>';

      tooltip.classList.add('visible');

      const rect = target.getBoundingClientRect();
      const ttRect = tooltip.getBoundingClientRect();
      let left = rect.left + rect.width / 2 - ttRect.width / 2;
      left = Math.max(12, Math.min(window.innerWidth - ttRect.width - 12, left));
      let top = rect.bottom + 4;
      if (top + ttRect.height > window.innerHeight - 12) {
        top = rect.top - ttRect.height - 4;
      }
      tooltip.style.left = left + 'px';
      tooltip.style.top = Math.max(12, top) + 'px';
    }

    function scheduleHide() {
      clearTimeout(hideTimer);
      hideTimer = setTimeout(() => tooltip.classList.remove('visible'), 260);
    }

    document.querySelectorAll('.term[data-term]').forEach(el => {
      const id = el.getAttribute('data-term');
      const entry = termLookup.get(id);
      if (entry && entry._source === 'dictionary') {
        el.classList.add('term-dict');
      }
      el.setAttribute('tabindex', '0');
      el.addEventListener('mouseenter', () => showTooltip(el));
      el.addEventListener('focus', () => showTooltip(el));
      el.addEventListener('mouseleave', scheduleHide);
      el.addEventListener('blur', scheduleHide);
    });

    tooltip.addEventListener('mouseenter', () => clearTimeout(hideTimer));
    tooltip.addEventListener('mousedown', () => clearTimeout(hideTimer));
    tooltip.addEventListener('focusin', () => clearTimeout(hideTimer));
    tooltip.addEventListener('mouseleave', scheduleHide);

    tooltip.addEventListener('click', e => {
      const link = e.target.closest('a.tt-jump-link');
      if (!link) return;
      const href = link.getAttribute('href');
      if (isSamePageHref(href)) {
        e.preventDefault();
        hideNow();
        jumpToAnchor(parseHref(href).hash);
      }
    });
  }

  /* ------------------------------------------------------------------------
     4. Segmented 3-Tab Slide-Over Sidebar Drawer (Dictionary | Concepts | Symbols)
     ------------------------------------------------------------------------ */
  function initNotationDrawer() {
    if (!dictList.length && !glossaryList.length) return;

    const backdrop = document.createElement('div');
    backdrop.className = 'drawer-backdrop';
    const drawer = document.createElement('aside');
    drawer.className = 'notation-drawer';
    drawer.setAttribute('aria-label', 'Dictionary, Concepts and Symbols Lookup');
    drawer.innerHTML =
      '<div class="drawer-header">' +
        '<h3>Dictionary &amp; Notation</h3>' +
        '<button class="drawer-close" type="button" aria-label="Close">×</button>' +
      '</div>' +
      '<div class="drawer-search-wrap">' +
        '<input class="drawer-search" type="search" placeholder="Search terms, concepts, or symbols (e.g. primitive, fragment, QEM)…">' +
      '</div>' +
      '<div class="drawer-tabs" role="tablist">' +
        '<button type="button" class="drawer-tab active" data-drawer-tab="dictionary" role="tab">Dictionary <span class="drawer-tab-count" id="cnt-dictionary">0</span></button>' +
        '<button type="button" class="drawer-tab" data-drawer-tab="concepts" role="tab">Concepts <span class="drawer-tab-count" id="cnt-concepts">0</span></button>' +
        '<button type="button" class="drawer-tab" data-drawer-tab="symbols" role="tab">Symbols <span class="drawer-tab-count" id="cnt-symbols">0</span></button>' +
      '</div>' +
      '<div class="drawer-body" id="drawer-notation-list"></div>' +
      '<div class="drawer-footer">' +
        '<span style="color:var(--text-faint);">Search across the tabs above</span>' +
        '<a href="dictionary.html">Open the full dictionary</a>' +
      '</div>';

    document.body.appendChild(backdrop);
    document.body.appendChild(drawer);

    const listEl = drawer.querySelector('#drawer-notation-list');
    const searchEl = drawer.querySelector('.drawer-search');
    const closeBtn = drawer.querySelector('.drawer-close');
    const tabBtns = drawer.querySelectorAll('[data-drawer-tab]');

    let activeTab = 'dictionary'; // Default to Foundational Dictionary for quick lookup while reading!

    function matchesQuery(item, q) {
      if (!q) return true;
      return (
        (item.id || '').toLowerCase().includes(q) ||
        (item.symbol || '').toLowerCase().includes(q) ||
        (item.name || '').toLowerCase().includes(q) ||
        (item.chapter || '').toLowerCase().includes(q) ||
        (item.intuition || '').toLowerCase().includes(q) ||
        (item.definition || '').toLowerCase().includes(q)
      );
    }

    function renderList(query) {
      const q = (query || '').trim().toLowerCase();
      const dictMatches = dictList.filter(i => matchesQuery(i, q));
      const conceptMatches = conceptList.filter(i => matchesQuery(i, q));
      const symbolMatches = symbolList.filter(i => matchesQuery(i, q));

      drawer.querySelector('#cnt-dictionary').textContent = dictMatches.length;
      drawer.querySelector('#cnt-concepts').textContent = conceptMatches.length;
      drawer.querySelector('#cnt-symbols').textContent = symbolMatches.length;

      let currentItems = dictMatches;
      let bannerHtml = '<div class="drawer-scope-banner"><strong>Foundational Dictionary</strong> includes terms such as <code>Pixel</code>, <code>Fragment</code>, <code>Primitive</code>, and <code>Z-Buffer</code>. Select a term to open its dictionary entry.</div>';
      let linkLabel = 'View in Dictionary →';

      if (activeTab === 'concepts') {
        currentItems = conceptMatches;
        bannerHtml = '<div class="drawer-scope-banner is-concepts"><strong>Core Chapter Concepts</strong> includes <code>Rasterization</code>, <code>QEM</code>, <code>Shadow Maps</code>, and <code>Catmull–Clark</code>. Select a concept to open its chapter card.</div>';
        linkLabel = 'Go to Chapter Card →';
      } else if (activeTab === 'symbols') {
        currentItems = symbolMatches;
        bannerHtml = '<div class="drawer-scope-banner is-symbols"><strong>Global Mathematical Symbols</strong> lists the notation used throughout the course. Select a symbol to open its definition.</div>';
        linkLabel = 'Go to Definition →';
      }

      if (!currentItems.length) {
        const crossBtns = [];
        if (activeTab !== 'dictionary' && dictMatches.length) {
          crossBtns.push('<button type="button" class="drawer-cross-btn" data-switch-tab="dictionary">Dictionary matches: ' + dictMatches.length + '</button>');
        }
        if (activeTab !== 'concepts' && conceptMatches.length) {
          crossBtns.push('<button type="button" class="drawer-cross-btn" data-switch-tab="concepts">Concept matches: ' + conceptMatches.length + '</button>');
        }
        if (activeTab !== 'symbols' && symbolMatches.length) {
          crossBtns.push('<button type="button" class="drawer-cross-btn" data-switch-tab="symbols">Symbol matches: ' + symbolMatches.length + '</button>');
        }

        listEl.innerHTML =
          bannerHtml +
          '<div class="drawer-cross-hint">' +
            'No matches in this tab.' +
            (crossBtns.length ? '<div style="margin-top:6px;">' + crossBtns.join('') + '</div>' : '') +
          '</div>';
        return;
      }

      listEl.innerHTML =
        bannerHtml +
        currentItems.map(item =>
          '<div class="notation-item">' +
            '<div class="notation-item-top">' +
              '<span class="notation-sym">' + escapeHtml(item.symbol || item.chapter) + '</span>' +
              '<span class="notation-ch">' + escapeHtml(item.chapter) + ' · <a class="drawer-jump-link" href="' + escapeHtml(item.href) + '">' + linkLabel + '</a></span>' +
            '</div>' +
            '<div class="notation-name">' + escapeHtml(item.name) + '</div>' +
            '<p class="notation-def">' + escapeHtml(item.intuition) + '</p>' +
          '</div>'
        ).join('');
    }

    function setTab(tabName) {
      activeTab = tabName;
      tabBtns.forEach(b => b.classList.toggle('active', b.getAttribute('data-drawer-tab') === tabName));
      renderList(searchEl.value);
    }

    tabBtns.forEach(btn => {
      btn.addEventListener('click', () => setTab(btn.getAttribute('data-drawer-tab')));
    });

    function openDrawer() {
      backdrop.classList.add('open');
      drawer.classList.add('open');
      renderList(searchEl.value);
      setTimeout(() => searchEl.focus(), 180);
    }

    function closeDrawer() {
      backdrop.classList.remove('open');
      drawer.classList.remove('open');
    }

    listEl.addEventListener('click', e => {
      const switchBtn = e.target.closest('[data-switch-tab]');
      if (switchBtn) {
        setTab(switchBtn.getAttribute('data-switch-tab'));
        return;
      }
      const link = e.target.closest('a.drawer-jump-link');
      if (!link) return;
      const href = link.getAttribute('href');
      if (isSamePageHref(href)) {
        e.preventDefault();
        closeDrawer();
        jumpToAnchor(parseHref(href).hash);
      }
    });

    // Pulse highlight when clicking inline .xref-pill same-page links
    document.addEventListener('click', e => {
      const pill = e.target.closest('a.xref-pill');
      if (!pill) return;
      const href = pill.getAttribute('href');
      if (isSamePageHref(href)) {
        e.preventDefault();
        jumpToAnchor(parseHref(href).hash);
      }
    });

    document.querySelectorAll('[data-open-notation]').forEach(btn => {
      btn.addEventListener('click', openDrawer);
    });
    backdrop.addEventListener('click', closeDrawer);
    closeBtn.addEventListener('click', closeDrawer);
    searchEl.addEventListener('input', () => renderList(searchEl.value));

    document.addEventListener('keydown', e => {
      if (e.key === 'Escape' && drawer.classList.contains('open')) {
        closeDrawer();
      } else if (
        (e.key === 'n' || e.key === 'N') &&
        !e.metaKey && !e.ctrlKey && !e.altKey &&
        !/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)
      ) {
        e.preventDefault();
        drawer.classList.contains('open') ? closeDrawer() : openDrawer();
      }
    });
  }

  /* ------------------------------------------------------------------------
     5. Interactive Olog Typed Concept Graph (Mounted on index.html)
     ------------------------------------------------------------------------ */
  function initOlogGraph() {
    const mount = document.getElementById('olog-graph-root');
    if (!mount || !window.CG_GRAPH) return;

    const G = window.CG_GRAPH;
    const nodeById = new Map(G.nodes.map(n => [n.id, n]));
    const activeEdges = new Set(Object.keys(G.edgeTypes));
    let activePillar = 0;
    let selectedId = 'homogeneous';

    const W = 920;
    const H = 740;
    const NODE_W = 176;
    const NODE_H = 48;

    const toolbar = document.getElementById('olog-toolbar');
    const inspector = document.getElementById('olog-inspector');

    function buildToolbar() {
      if (!toolbar) return;
      const edgePills = Object.entries(G.edgeTypes).map(([key, cfg]) =>
        '<button type="button" class="edge-pill active" data-edge-type="' + key + '">' +
          '<span class="edge-dot" style="background:' + cfg.color + '"></span>' +
          escapeHtml(cfg.label) +
        '</button>'
      ).join('');

      const pillarBtns =
        '<button type="button" class="widget-btn active" data-pillar="0">All 4 Pillars (19 Ch)</button>' +
        G.pillars.map(p =>
          '<button type="button" class="widget-btn" data-pillar="' + p.id + '">' +
            escapeHtml(p.title) + ' (' + p.chapters + ')' +
          '</button>'
        ).join('');

      toolbar.innerHTML =
        '<div class="olog-filter-row"><span class="olog-filter-label">Pillars</span>' + pillarBtns + '</div>' +
        '<div class="olog-filter-row"><span class="olog-filter-label">Relationship types</span>' + edgePills + '</div>';

      toolbar.querySelectorAll('[data-pillar]').forEach(btn => {
        btn.addEventListener('click', () => {
          activePillar = Number(btn.getAttribute('data-pillar'));
          toolbar.querySelectorAll('[data-pillar]').forEach(b => b.classList.toggle('active', b === btn));
          renderGraph();
        });
      });

      toolbar.querySelectorAll('[data-edge-type]').forEach(btn => {
        btn.addEventListener('click', () => {
          const type = btn.getAttribute('data-edge-type');
          if (activeEdges.has(type)) {
            activeEdges.delete(type);
            btn.classList.remove('active');
          } else {
            activeEdges.add(type);
            btn.classList.add('active');
          }
          renderGraph();
        });
      });
    }

    function getReachable(startId) {
      const upstream = new Set();
      const downstream = new Set();
      const incEdges = [];
      const outEdges = [];

      G.edges.forEach((e, idx) => {
        if (!activeEdges.has(e.type)) return;
        if (e.to === startId) {
          upstream.add(e.from);
          incEdges.push({ edge: e, idx });
        }
        if (e.from === startId) {
          downstream.add(e.to);
          outEdges.push({ edge: e, idx });
        }
        if (e.type === 'contrasts') {
          if (e.from === startId) upstream.add(e.to);
          if (e.to === startId) downstream.add(e.from);
        }
      });

      return { upstream, downstream, incEdges, outEdges };
    }

    function edgePath(a, b) {
      const sameCol = a.pillar === b.pillar;
      if (sameCol) {
        const y1 = a.y < b.y ? a.y + NODE_H / 2 : a.y - NODE_H / 2;
        const y2 = a.y < b.y ? b.y - NODE_H / 2 : b.y + NODE_H / 2;
        const dist = Math.abs(b.y - a.y);
        if (dist <= 130) {
          return 'M ' + a.x + ' ' + y1 + ' L ' + b.x + ' ' + y2;
        }
        const bulge = a.pillar <= 2 ? -108 : 108;
        const xOff = a.pillar <= 2 ? a.x - NODE_W / 2 : a.x + NODE_W / 2;
        return 'M ' + xOff + ' ' + a.y + ' C ' + (xOff + bulge * 0.65) + ' ' + a.y + ', ' + (xOff + bulge * 0.65) + ' ' + b.y + ', ' + xOff + ' ' + b.y;
      }
      const leftToRight = a.x < b.x;
      const x1 = leftToRight ? a.x + NODE_W / 2 : a.x - NODE_W / 2;
      const x2 = leftToRight ? b.x - NODE_W / 2 : b.x + NODE_W / 2;
      const dx = Math.abs(x2 - x1);
      const ctrl = Math.max(46, dx * 0.42);
      const cx1 = leftToRight ? x1 + ctrl : x1 - ctrl;
      const cx2 = leftToRight ? x2 - ctrl : x2 + ctrl;
      return 'M ' + x1 + ' ' + a.y + ' C ' + cx1 + ' ' + a.y + ', ' + cx2 + ' ' + b.y + ', ' + x2 + ' ' + b.y;
    }

    function renderGraph() {
      const rel = selectedId ? getReachable(selectedId) : { upstream: new Set(), downstream: new Set(), incEdges: [], outEdges: [] };
      const highlightNodes = new Set([selectedId, ...rel.upstream, ...rel.downstream]);

      const defs = Object.entries(G.edgeTypes).map(([key, cfg]) =>
        '<marker id="arrow-' + key + '" viewBox="0 0 10 10" refX="8.5" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto-start-reverse">' +
          '<path d="M 0 1.2 L 9 5 L 0 8.8 z" fill="' + cfg.color + '"/>' +
        '</marker>'
      ).join('');

      const colHeaders = G.pillars.map(p => {
        const dimmed = activePillar !== 0 && activePillar !== p.id ? 0.28 : 1;
        return (
          '<g opacity="' + dimmed + '">' +
            '<rect x="' + (p.x - 94) + '" y="14" width="188" height="36" rx="6" fill="rgba(220,207,195,0.68)" stroke="' + p.color + '" stroke-opacity="0.4"/>' +
            '<text x="' + p.x + '" y="30" text-anchor="middle" font-size="12.5" font-weight="700" fill="#1F1E1B">' + escapeHtml(p.title) + '</text>' +
            '<text x="' + p.x + '" y="44" text-anchor="middle" font-size="10.5" font-family="SF Mono, Menlo, monospace" fill="#5C534B">' + escapeHtml(p.chapters) + '</text>' +
          '</g>'
        );
      }).join('');

      const edgesSvg = G.edges.map(e => {
        if (!activeEdges.has(e.type)) return '';
        const a = nodeById.get(e.from);
        const b = nodeById.get(e.to);
        if (!a || !b) return '';

        const cfg = G.edgeTypes[e.type];
        const touchesSelected = selectedId && (e.from === selectedId || e.to === selectedId);
        const touchesPillar = activePillar === 0 || a.pillar === activePillar || b.pillar === activePillar;

        let opacity = 0.24;
        let width = 1.4;
        if (selectedId) {
          opacity = touchesSelected ? 0.95 : 0.08;
          width = touchesSelected ? 2.4 : 1.1;
        } else if (touchesPillar) {
          opacity = 0.55;
        } else {
          opacity = 0.08;
        }

        const markerStart = e.type === 'contrasts' ? ' marker-start="url(#arrow-' + e.type + ')"' : '';
        const dashAttr = cfg.dash ? ' stroke-dasharray="' + cfg.dash + '"' : '';
        return (
          '<path d="' + edgePath(a, b) + '" fill="none" stroke="' + cfg.color + '" stroke-width="' + width + '"' +
          ' opacity="' + opacity + '"' + dashAttr +
          ' marker-end="url(#arrow-' + e.type + ')"' + markerStart + '/>'
        );
      }).join('');

      const nodesSvg = G.nodes.map(n => {
        const isSel = n.id === selectedId;
        const isRel = selectedId && highlightNodes.has(n.id);
        const inPillar = activePillar === 0 || n.pillar === activePillar;
        const pColor = G.pillars[n.pillar - 1].color;

        let opacity = 1;
        if (selectedId && !isRel) opacity = 0.34;
        else if (!selectedId && !inPillar) opacity = 0.28;

        const fill = isSel ? '#9E6D43' : (n.ready ? '#FDF8F2' : '#EFE6DC');
        const stroke = isSel ? '#5F3D20' : pColor;
        const strokeW = isSel ? 2.5 : (isRel ? 2 : 1.2);
        const textFill = isSel ? '#FFFDF9' : '#1F1E1B';
        const subFill = isSel ? 'rgba(255,253,249,0.85)' : '#665C52';

        return (
          '<g class="olog-node" data-node-id="' + n.id + '" style="cursor:pointer" opacity="' + opacity + '">' +
            '<rect x="' + (n.x - NODE_W / 2) + '" y="' + (n.y - NODE_H / 2) + '" width="' + NODE_W + '" height="' + NODE_H + '" rx="7" fill="' + fill + '" stroke="' + stroke + '" stroke-width="' + strokeW + '"/>' +
            '<text x="' + (n.x - NODE_W / 2 + 10) + '" y="' + (n.y - 6) + '" font-size="10" font-family="SF Mono, Menlo, monospace" font-weight="700" fill="' + subFill + '">' + escapeHtml(n.ch) + (n.ready ? ' · Ready' : ' · Planned') + '</text>' +
            '<text x="' + (n.x - NODE_W / 2 + 10) + '" y="' + (n.y + 13) + '" font-size="11.4" font-weight="700" fill="' + textFill + '">' + escapeHtml(n.label) + '</text>' +
          '</g>'
        );
      }).join('');

      mount.innerHTML =
        '<svg viewBox="0 0 ' + W + ' ' + H + '" width="' + W + '" height="' + H + '" role="img" aria-label="COMP5411 Olog Typed Concept Knowledge Graph">' +
          '<defs>' + defs + '</defs>' +
          colHeaders +
          edgesSvg +
          nodesSvg +
        '</svg>';

      mount.querySelectorAll('.olog-node').forEach(el => {
        el.addEventListener('click', () => {
          const id = el.getAttribute('data-node-id');
          selectedId = selectedId === id ? null : id;
          renderGraph();
          renderInspector();
        });
      });

      renderInspector();
    }

    function renderInspector() {
      if (!inspector) return;
      if (!selectedId) {
        inspector.innerHTML = '<strong>Select a node</strong> to see its prerequisites, the concepts it supports, and an explanation of each relationship.';
        return;
      }

      const node = nodeById.get(selectedId);
      const inc = G.edges.filter(e => activeEdges.has(e.type) && e.to === selectedId);
      const out = G.edges.filter(e => activeEdges.has(e.type) && e.from === selectedId);

      const renderRelItem = (e, dir) => {
        const other = nodeById.get(dir === 'in' ? e.from : e.to);
        const cfg = G.edgeTypes[e.type];
        return (
          '<li>' +
            '<span class="edge-dot" style="background:' + cfg.color + ';margin-right:5px;"></span>' +
            '<strong>' + escapeHtml(other.ch + ' ' + other.label) + '</strong>：' +
            escapeHtml(e.verb) +
          '</li>'
        );
      };

      inspector.innerHTML =
        '<div style="display:flex;align-items:baseline;justify-content:space-between;flex-wrap:wrap;gap:8px;">' +
          '<div>' +
            '<span class="concept-id">' + escapeHtml(node.ch) + '</span> ' +
            '<strong>' + escapeHtml(node.label) + '</strong> ' +
            '<span style="color:var(--text-secondary);font-size:0.86rem;">(' + escapeHtml(node.en) + ')</span>' +
          '</div>' +
          '<a class="xref-pill" href="' + escapeHtml(node.href) + '">' + (node.ready ? 'Open chapter notes' : 'View chapter outline') + '</a>' +
        '</div>' +
        '<p style="margin:8px 0 0;color:var(--text-secondary);">' + escapeHtml(node.summary) + '</p>' +
        '<div class="olog-inspector-grid">' +
          '<div>' +
            '<strong style="font-size:0.74rem;text-transform:uppercase;letter-spacing:0.06em;color:var(--accent-dark);">Prerequisites (' + inc.length + ')</strong>' +
            (inc.length ? '<ul class="olog-rel-list">' + inc.map(e => renderRelItem(e, 'in')).join('') + '</ul>' : '<p style="margin:4px 0 0;font-size:0.82rem;color:var(--text-faint);">This concept has no prerequisites in the current view.</p>') +
          '</div>' +
          '<div>' +
            '<strong style="font-size:0.74rem;text-transform:uppercase;letter-spacing:0.06em;color:var(--slate);">Dependent concepts (' + out.length + ')</strong>' +
            (out.length ? '<ul class="olog-rel-list">' + out.map(e => renderRelItem(e, 'out')).join('') + '</ul>' : '<p style="margin:4px 0 0;font-size:0.82rem;color:var(--text-faint);">No dependent concepts in the current view.</p>') +
          '</div>' +
        '</div>';
    }

    buildToolbar();
    renderGraph();
  }

  /* ------------------------------------------------------------------------
     Utility & Boot
     ------------------------------------------------------------------------ */
  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  document.addEventListener('DOMContentLoaded', () => {
    const header = document.querySelector('.site-header');
    if (header) {
      const measureHeader = () =>
        document.documentElement.style.setProperty('--site-header-height', header.offsetHeight + 'px');
      measureHeader();
      if ('ResizeObserver' in window) new ResizeObserver(measureHeader).observe(header);
      else window.addEventListener('resize', measureHeader);
    }
    initDictionaryPage();
    initSiteSearch();
    renderMath();
    initTOC();
    initGlossaryTooltips();
    initNotationDrawer();
    initOlogGraph();

    // Support direct cross-page deep links like dictionary.html#dict-primitive
    const initialHash = window.location.hash;
    if (initialHash.length > 1) {
      const targetId = decodeURIComponent(initialHash.slice(1));
      const fontsReady = document.fonts?.ready || Promise.resolve();
      fontsReady.then(() => {
        if (window.location.hash === initialHash) jumpToAnchor(targetId, 'instant');
      });
    }
  });
})();
