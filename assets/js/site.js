/* ==========================================================================
   Leia-me InfoRadio — interações do site
   - Tema claro/escuro (preferência salva em localStorage)
   - Menu lateral recolhível em telas menores
   - Busca local (sem servidor, funciona abrindo o arquivo direto no navegador)
   - Destaque da seção atual em "Nesta página"
   - Botões de copiar
   JavaScript nativo, sem dependências.
   ========================================================================== */
(function () {
  'use strict';

  var THEME_KEY = 'inforadio-leia-me-tema';
  var root = document.documentElement;
  var basePath = root.getAttribute('data-root') || '';
  var darkQuery = window.matchMedia ? window.matchMedia('(prefers-color-scheme: dark)') : null;
  var desktopQuery = window.matchMedia ? window.matchMedia('(min-width: 1024px)') : null;

  var ICONS = {
    page: '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z"/><path d="M14 2v4a2 2 0 0 0 2 2h4"/><path d="M10 9H8"/><path d="M16 13H8"/><path d="M16 17H8"/></svg>',
    section: '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><line x1="4" x2="20" y1="9" y2="9"/><line x1="4" x2="20" y1="15" y2="15"/><line x1="10" x2="8" y1="3" y2="21"/><line x1="16" x2="14" y1="3" y2="21"/></svg>',
    enter: '<svg class="icon search-result__enter" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><polyline points="9 10 4 15 9 20"/><path d="M20 4v7a4 4 0 0 1-4 4H4"/></svg>'
  };

  /* ---------- Utilidades ---------- */
  function $all(selector, scope) {
    return Array.prototype.slice.call((scope || document).querySelectorAll(selector));
  }

  function readStorage(key) {
    try { return window.localStorage.getItem(key); } catch (e) { return null; }
  }

  function writeStorage(key, value) {
    try { window.localStorage.setItem(key, value); } catch (e) { /* armazenamento indisponível */ }
  }

  function onMediaChange(query, handler) {
    if (!query) return;
    if (query.addEventListener) query.addEventListener('change', handler);
    else if (query.addListener) query.addListener(handler);
  }

  function escapeHtml(text) {
    return String(text)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  var liveRegion = null;
  function announce(message) {
    if (!liveRegion) liveRegion = document.querySelector('[data-live]');
    if (!liveRegion) return;
    liveRegion.textContent = '';
    window.setTimeout(function () { liveRegion.textContent = message; }, 60);
  }

  function isVisible(el) {
    return !!(el.offsetWidth || el.offsetHeight || el.getClientRects().length);
  }

  function focusableIn(container) {
    return $all('a[href], button:not([disabled]), input:not([disabled]), [tabindex]:not([tabindex="-1"])', container)
      .filter(isVisible);
  }

  function trapFocus(event, container) {
    var items = focusableIn(container);
    if (!items.length) return;
    var first = items[0];
    var last = items[items.length - 1];
    var active = document.activeElement;
    if (!container.contains(active)) {
      event.preventDefault();
      first.focus();
    } else if (event.shiftKey && active === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && active === last) {
      event.preventDefault();
      first.focus();
    }
  }

  /* ---------- Tema ---------- */
  function storedTheme() {
    var value = readStorage(THEME_KEY);
    return value === 'light' || value === 'dark' ? value : null;
  }

  function systemTheme() {
    return darkQuery && darkQuery.matches ? 'dark' : 'light';
  }

  function applyTheme(theme) {
    var isDark = theme === 'dark';
    root.setAttribute('data-theme', theme);
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', isDark ? '#09090b' : '#ffffff');
    $all('[data-theme-toggle]').forEach(function (button) {
      button.setAttribute('aria-pressed', String(isDark));
      button.setAttribute('title', isDark ? 'Mudar para o tema claro' : 'Mudar para o tema escuro');
    });
  }

  function initTheme() {
    applyTheme(storedTheme() || systemTheme());

    $all('[data-theme-toggle]').forEach(function (button) {
      button.addEventListener('click', function () {
        var next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
        applyTheme(next);
        writeStorage(THEME_KEY, next);
        announce(next === 'dark' ? 'Tema escuro ativado' : 'Tema claro ativado');
      });
    });

    // Sem escolha salva, acompanha a mudança de tema do sistema operacional.
    onMediaChange(darkQuery, function (event) {
      if (!storedTheme()) applyTheme(event.matches ? 'dark' : 'light');
    });
  }

  /* ---------- Menu lateral (telas menores) ---------- */
  function initSidebar() {
    var sidebar = document.getElementById('sidebar');
    if (!sidebar) return;

    var backdrop = document.querySelector('[data-sidebar-backdrop]');
    var openers = $all('[data-sidebar-open]');
    var closers = $all('[data-sidebar-close]');
    var inertTargets = $all('[data-inert-on-menu]');
    var lastOpener = null;

    function isOpen() {
      return sidebar.classList.contains('is-open');
    }

    function setBackgroundInert(on) {
      inertTargets.forEach(function (el) {
        if (on) el.setAttribute('inert', '');
        else el.removeAttribute('inert');
      });
    }

    function open(opener) {
      lastOpener = opener || document.activeElement;
      sidebar.classList.add('is-open');
      sidebar.setAttribute('role', 'dialog');
      sidebar.setAttribute('aria-modal', 'true');
      if (backdrop) backdrop.hidden = false;
      document.body.classList.add('is-locked');
      openers.forEach(function (b) {
        b.setAttribute('aria-expanded', 'true');
      });
      setBackgroundInert(true);
      window.requestAnimationFrame(function () {
        var target = sidebar.querySelector('[aria-current="page"]') || focusableIn(sidebar)[0];
        if (target) target.focus();
      });
    }

    function close(restoreFocus) {
      if (!isOpen()) return;
      sidebar.classList.remove('is-open');
      sidebar.removeAttribute('role');
      sidebar.removeAttribute('aria-modal');
      if (backdrop) backdrop.hidden = true;
      document.body.classList.remove('is-locked');
      openers.forEach(function (b) {
        b.setAttribute('aria-expanded', 'false');
      });
      setBackgroundInert(false);
      if (restoreFocus && lastOpener && lastOpener.focus) lastOpener.focus();
    }

    openers.forEach(function (button) {
      button.addEventListener('click', function () {
        if (isOpen()) close(true);
        else open(button);
      });
    });

    closers.forEach(function (button) {
      button.addEventListener('click', function () {
        close(true);
      });
    });

    if (backdrop) {
      backdrop.addEventListener('click', function () {
        close(true);
      });
    }

    sidebar.addEventListener('click', function (event) {
      if (isOpen() && event.target.closest('a[href]')) close(false);
    });

    document.addEventListener('keydown', function (event) {
      if (!isOpen()) return;
      if (event.key === 'Escape') {
        event.preventDefault();
        close(true);
      } else if (event.key === 'Tab') {
        trapFocus(event, sidebar);
      }
    });

    onMediaChange(desktopQuery, function (event) {
      if (event.matches) close(false);
    });
  }

  /* ---------- Busca ---------- */
  function normalize(text) {
    return String(text).normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
  }

  // Normaliza mantendo o mapa de posições para destacar o texto original.
  function normalizeWithMap(text) {
    var out = '';
    var map = [];
    for (var i = 0; i < text.length; i++) {
      var piece = normalize(text.charAt(i));
      for (var j = 0; j < piece.length; j++) {
        out += piece.charAt(j);
        map.push(i);
      }
    }
    map.push(text.length);
    return { text: out, map: map };
  }

  function startsWord(haystack, term) {
    var index = haystack.indexOf(term);
    while (index !== -1) {
      if (index === 0 || /[\s(\-–—/.,:;]/.test(haystack.charAt(index - 1))) return true;
      index = haystack.indexOf(term, index + 1);
    }
    return false;
  }

  function countOccurrences(haystack, term) {
    var count = 0;
    var index = haystack.indexOf(term);
    while (index !== -1 && count < 10) {
      count++;
      index = haystack.indexOf(term, index + term.length);
    }
    return count;
  }

  function highlight(text, terms) {
    var normalized = normalizeWithMap(text);
    var ranges = [];
    terms.forEach(function (term) {
      var index = normalized.text.indexOf(term);
      while (index !== -1) {
        ranges.push([normalized.map[index], normalized.map[index + term.length - 1] + 1]);
        index = normalized.text.indexOf(term, index + term.length);
      }
    });
    if (!ranges.length) return escapeHtml(text);

    ranges.sort(function (a, b) { return a[0] - b[0]; });
    var merged = [ranges[0]];
    for (var i = 1; i < ranges.length; i++) {
      var last = merged[merged.length - 1];
      if (ranges[i][0] <= last[1]) last[1] = Math.max(last[1], ranges[i][1]);
      else merged.push(ranges[i]);
    }

    var html = '';
    var position = 0;
    merged.forEach(function (range) {
      html += escapeHtml(text.slice(position, range[0]));
      html += '<mark>' + escapeHtml(text.slice(range[0], range[1])) + '</mark>';
      position = range[1];
    });
    return html + escapeHtml(text.slice(position));
  }

  function buildSnippet(text, terms) {
    if (!text) return '';
    var normalized = normalizeWithMap(text);
    var first = -1;
    terms.forEach(function (term) {
      var index = normalized.text.indexOf(term);
      if (index !== -1 && (first === -1 || index < first)) first = index;
    });

    var size = 170;
    if (first === -1) {
      return text.length > size ? text.slice(0, size).replace(/\s+\S*$/, '') + '…' : text;
    }

    var hit = normalized.map[first];
    var start = Math.max(0, hit - 55);
    if (start > 0) {
      var space = text.indexOf(' ', start);
      if (space !== -1 && space < hit) start = space + 1;
    }
    var end = Math.min(text.length, start + size);
    if (end < text.length) {
      var lastSpace = text.lastIndexOf(' ', end);
      if (lastSpace > hit) end = lastSpace;
    }
    return (start > 0 ? '…' : '') + text.slice(start, end) + (end < text.length ? '…' : '');
  }

  function initSearch() {
    var dialog = document.getElementById('search-dialog');
    if (!dialog) return;

    var input = dialog.querySelector('[data-search-input]');
    var list = dialog.querySelector('[data-search-results]');
    var label = dialog.querySelector('[data-search-label]');
    var empty = dialog.querySelector('[data-search-empty]');
    var status = dialog.querySelector('[data-search-status]');
    var openers = $all('[data-search-open]');
    var closers = $all('[data-search-close]', dialog);
    var rawIndex = Array.isArray(window.LEIAME_INDICE) ? window.LEIAME_INDICE : [];
    var lastFocus = null;
    var current = [];
    var activeIndex = -1;
    var timer = null;

    var prepared = rawIndex.map(function (entry, order) {
      return {
        entry: entry,
        order: order,
        title: normalize((entry.num ? entry.num + ' ' : '') + entry.page),
        section: normalize(entry.section || ''),
        keywords: normalize(entry.keywords || ''),
        body: normalize(entry.text || '')
      };
    });

    // Ajusta o atalho exibido para macOS.
    if (/Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent)) {
      $all('[data-shortcut]').forEach(function (el) { el.textContent = '⌘ K'; });
    }

    function search(query) {
      var terms = normalize(query).split(/\s+/).filter(Boolean);
      if (!terms.length) return { terms: [], items: [] };

      var items = [];
      prepared.forEach(function (item) {
        var score = 0;
        var ownMatch = false;
        for (var i = 0; i < terms.length; i++) {
          var term = terms[i];
          var termScore = 0;
          if (item.title.indexOf(term) !== -1) {
            termScore = (item.entry.type === 'page' ? 12 : 4) + (startsWord(item.title, term) ? 4 : 0);
          }
          if (item.section && item.section.indexOf(term) !== -1) {
            termScore = Math.max(termScore, 10 + (startsWord(item.section, term) ? 3 : 0));
            ownMatch = true;
          }
          if (item.keywords.indexOf(term) !== -1) {
            termScore = Math.max(termScore, 6);
            ownMatch = true;
          }
          if (item.body.indexOf(term) !== -1) {
            termScore += 1 + Math.min(countOccurrences(item.body, term), 5) * 0.25;
            ownMatch = true;
          }
          if (!termScore) return; // todos os termos precisam aparecer
          score += termScore;
        }
        // Seções só aparecem quando o próprio trecho contém o termo buscado.
        if (item.entry.type === 'section' && !ownMatch) return;
        items.push({ item: item, score: score });
      });

      items.sort(function (a, b) {
        return b.score - a.score || a.item.order - b.item.order;
      });
      return { terms: terms, items: items.slice(0, 25) };
    }

    function setActive(index) {
      var options = $all('[role="option"]', list);
      if (!options.length) {
        activeIndex = -1;
        input.removeAttribute('aria-activedescendant');
        return;
      }
      activeIndex = (index + options.length) % options.length;
      options.forEach(function (option, i) {
        option.setAttribute('aria-selected', i === activeIndex ? 'true' : 'false');
      });
      var active = options[activeIndex];
      input.setAttribute('aria-activedescendant', active.id);
      active.scrollIntoView({ block: 'nearest' });
    }

    function render(query) {
      var result;
      var terms = [];
      if (normalize(query).trim()) {
        result = search(query);
        terms = result.terms;
        current = result.items.map(function (r) { return r.item.entry; });
        label.textContent = current.length ? 'Resultados' : '';
      } else {
        current = rawIndex.filter(function (entry) { return entry.type === 'page'; });
        label.textContent = 'Tópicos';
      }

      list.innerHTML = '';
      current.forEach(function (entry, i) {
        var li = document.createElement('li');
        var isPage = entry.type === 'page';
        var title = isPage ? entry.page : entry.section;
        var meta = isPage
          ? (entry.num ? 'Tópico ' + entry.num : 'Página inicial')
          : (entry.num ? entry.num + ' · ' : '') + entry.page;
        var snippet = terms.length ? buildSnippet(entry.text || '', terms) : (entry.summary || '');

        li.id = 'search-option-' + i;
        li.className = 'search-result';
        li.setAttribute('role', 'option');
        li.setAttribute('aria-selected', 'false');
        li.setAttribute('data-href', basePath + entry.url);
        li.innerHTML =
          (isPage ? ICONS.page : ICONS.section) +
          '<span><span class="search-result__title">' + highlight(title, terms) + '</span>' +
          '<span class="search-result__meta">' + escapeHtml(meta) + '</span>' +
          (snippet ? '<span class="search-result__snippet">' + highlight(snippet, terms) + '</span>' : '') +
          '</span>' + ICONS.enter;

        li.addEventListener('click', function () { go(li.getAttribute('data-href')); });
        li.addEventListener('mousemove', function () {
          if (activeIndex !== i) setActive(i);
        });
        list.appendChild(li);
      });

      var hasItems = current.length > 0;
      list.hidden = !hasItems;
      label.hidden = !hasItems;
      input.setAttribute('aria-expanded', hasItems ? 'true' : 'false');

      if (!rawIndex.length) {
        empty.textContent = 'O índice de busca não foi carregado.';
        empty.hidden = false;
      } else if (!hasItems) {
        empty.textContent = 'Nenhum resultado para “' + query.trim() + '”.';
        empty.hidden = false;
      } else {
        empty.hidden = true;
      }

      setActive(hasItems ? 0 : -1);
      if (terms.length) {
        status.textContent = hasItems
          ? current.length + (current.length === 1 ? ' resultado encontrado.' : ' resultados encontrados.')
          : 'Nenhum resultado encontrado.';
      } else {
        status.textContent = '';
      }
    }

    function go(href) {
      if (!href) return;
      var target = new URL(href, window.location.href);
      var samePage = target.pathname === window.location.pathname;
      closeSearch(!samePage);
      window.location.href = target.href;
      if (samePage && target.hash) {
        var heading = document.getElementById(decodeURIComponent(target.hash.slice(1)));
        if (heading) {
          if (!heading.hasAttribute('tabindex')) heading.setAttribute('tabindex', '-1');
          window.requestAnimationFrame(function () { heading.focus({ preventScroll: true }); });
        }
      }
    }

    function openSearch() {
      if (dialog.open) return;
      lastFocus = document.activeElement;
      if (typeof dialog.showModal === 'function') dialog.showModal();
      else dialog.setAttribute('open', '');
      document.body.classList.add('is-locked');
      render(input.value);
      input.focus();
      input.select();
    }

    function closeSearch(restoreFocus) {
      if (!dialog.open) return;
      dialog.__restoreFocus = restoreFocus !== false;
      if (typeof dialog.close === 'function') dialog.close();
      else {
        dialog.removeAttribute('open');
        handleClosed();
      }
    }

    function handleClosed() {
      document.body.classList.remove('is-locked');
      var restore = dialog.__restoreFocus !== false;
      dialog.__restoreFocus = true;
      if (restore && lastFocus && lastFocus.focus) lastFocus.focus();
    }

    dialog.addEventListener('close', handleClosed);

    dialog.addEventListener('click', function (event) {
      if (event.target === dialog) closeSearch();
    });

    openers.forEach(function (button) {
      button.addEventListener('click', openSearch);
    });

    closers.forEach(function (button) {
      button.addEventListener('click', function () { closeSearch(); });
    });

    input.addEventListener('input', function () {
      window.clearTimeout(timer);
      timer = window.setTimeout(function () { render(input.value); }, 80);
    });

    input.addEventListener('keydown', function (event) {
      if (event.key === 'ArrowDown') {
        event.preventDefault();
        setActive(activeIndex + 1);
      } else if (event.key === 'ArrowUp') {
        event.preventDefault();
        setActive(activeIndex - 1);
      } else if (event.key === 'Enter') {
        event.preventDefault();
        var option = list.querySelector('[aria-selected="true"]');
        if (option) go(option.getAttribute('data-href'));
      } else if (event.key === 'Escape' && typeof dialog.showModal !== 'function') {
        closeSearch(); // navegadores sem <dialog> nativo
      }
    });

    document.addEventListener('keydown', function (event) {
      var key = (event.key || '').toLowerCase();
      if ((event.ctrlKey || event.metaKey) && !event.altKey && key === 'k') {
        event.preventDefault();
        if (dialog.open) closeSearch();
        else openSearch();
        return;
      }
      if (key === '/' && !event.ctrlKey && !event.metaKey && !event.altKey && !dialog.open) {
        var target = event.target;
        var typing = target && (target.isContentEditable || /^(input|textarea|select)$/i.test(target.tagName));
        if (!typing) {
          event.preventDefault();
          openSearch();
        }
      }
    });
  }

  /* ---------- "Nesta página": seção atual ---------- */
  function initToc() {
    var links = $all('[data-toc] a[href^="#"]');
    if (!links.length) return;

    var headings = links
      .map(function (link) { return document.getElementById(decodeURIComponent(link.getAttribute('href').slice(1))); })
      .filter(Boolean);
    if (!headings.length) return;

    var ticking = false;

    function setCurrent(id) {
      links.forEach(function (link) {
        if (link.getAttribute('href') === '#' + id) link.setAttribute('aria-current', 'true');
        else link.removeAttribute('aria-current');
      });
    }

    function update() {
      ticking = false;
      var offset = 140;
      var currentId = headings[0].id;
      for (var i = 0; i < headings.length; i++) {
        if (headings[i].getBoundingClientRect().top <= offset) currentId = headings[i].id;
        else break;
      }
      var doc = document.documentElement;
      if (window.innerHeight + window.pageYOffset >= doc.scrollHeight - 4) {
        currentId = headings[headings.length - 1].id;
      }
      setCurrent(currentId);
    }

    window.addEventListener('scroll', function () {
      if (!ticking) {
        ticking = true;
        window.requestAnimationFrame(update);
      }
    }, { passive: true });
    window.addEventListener('resize', update);
    update();
  }

  /* ---------- Copiar ---------- */
  function fallbackCopy(text) {
    return new Promise(function (resolve, reject) {
      var area = document.createElement('textarea');
      area.value = text;
      area.setAttribute('readonly', '');
      area.style.position = 'fixed';
      area.style.top = '0';
      area.style.opacity = '0';
      document.body.appendChild(area);
      area.select();
      try {
        if (document.execCommand('copy')) resolve();
        else reject(new Error('copy failed'));
      } catch (error) {
        reject(error);
      } finally {
        document.body.removeChild(area);
      }
    });
  }

  function copyText(text) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      return navigator.clipboard.writeText(text).catch(function () { return fallbackCopy(text); });
    }
    return fallbackCopy(text);
  }

  function initCopy() {
    $all('[data-copy]').forEach(function (button) {
      var originalLabel = button.getAttribute('aria-label') || 'Copiar';
      button.addEventListener('click', function () {
        var text = button.getAttribute('data-copy');
        if (!text) {
          var target = document.getElementById(button.getAttribute('data-copy-target'));
          text = target ? target.textContent.trim() : '';
        }
        if (!text) return;
        copyText(text).then(function () {
          button.setAttribute('data-copied', 'true');
          button.setAttribute('aria-label', 'Copiado');
          announce('Copiado para a área de transferência');
          window.setTimeout(function () {
            button.removeAttribute('data-copied');
            button.setAttribute('aria-label', originalLabel);
          }, 1800);
        }, function () {
          announce('Não foi possível copiar. Selecione o texto e use Ctrl+C.');
        });
      });
    });
  }

  /* ---------- Tabelas com rolagem horizontal ---------- */
  // Tabelas que não cabem na tela viram regiões focáveis, roláveis pelo teclado.
  function initTables() {
    var wraps = $all('.table-wrap');
    if (!wraps.length) return;

    function update() {
      wraps.forEach(function (wrap) {
        if (wrap.scrollWidth > wrap.clientWidth + 1) {
          var caption = wrap.querySelector('caption');
          wrap.setAttribute('tabindex', '0');
          wrap.setAttribute('role', 'region');
          wrap.setAttribute('aria-label', caption ? caption.textContent.trim() : 'Tabela com rolagem horizontal');
        } else {
          wrap.removeAttribute('tabindex');
          wrap.removeAttribute('role');
          wrap.removeAttribute('aria-label');
        }
      });
    }

    var timer = null;
    window.addEventListener('resize', function () {
      window.clearTimeout(timer);
      timer = window.setTimeout(update, 150);
    });
    $all('details').forEach(function (details) {
      details.addEventListener('toggle', update);
    });
    update();
  }

  /* ---------- Inicialização ---------- */
  function init() {
    initTheme();
    initSidebar();
    initSearch();
    initToc();
    initCopy();
    initTables();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
