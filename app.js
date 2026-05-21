// ═══════════════════════════════════════════════════════════════════
// HERP CODEX — Main application logic (vanilla JS)
// ═══════════════════════════════════════════════════════════════════

// ─── State ──────────────────────────────────────────────────────────
const STORAGE_KEY = 'herp-field-journal';
const state = {
  activeRegion: 'k',
  activeTab: 'snakes',
  search: '',
  activeFilter: 'all',
  expandedId: null,
  addingSighting: null,
  found: {},
  notes: {},
  sightings: {},
  imageCache: {},
};

// ─── Persistence ────────────────────────────────────────────────────
function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const data = JSON.parse(raw);
      state.found = data.found || {};
      state.notes = data.notes || {};
      state.sightings = data.sightings || {};
      if (data.activeRegion) state.activeRegion = data.activeRegion;
    }
  } catch (e) {
    console.warn('Failed to load saved state', e);
  }
}

let saveTimeout;
function saveState() {
  clearTimeout(saveTimeout);
  saveTimeout = setTimeout(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({
        found: state.found,
        notes: state.notes,
        sightings: state.sightings,
        activeRegion: state.activeRegion,
      }));
    } catch (e) {
      console.warn('Failed to save', e);
    }
  }, 300);
}

// ─── Wikipedia image fetcher ────────────────────────────────────────
async function fetchImage(slug) {
  if (state.imageCache[slug] !== undefined) return;
  state.imageCache[slug] = 'loading';
  try {
    const res = await fetch(`https://en.wikipedia.org/api/rest_v1/page/summary/${slug}`);
    if (!res.ok) throw new Error('not found');
    const data = await res.json();
    const url = (data.thumbnail && data.thumbnail.source) ||
                (data.originalimage && data.originalimage.source) || null;
    state.imageCache[slug] = url;
    // Re-render only the affected card thumbs
    document.querySelectorAll(`[data-wiki="${slug}"]`).forEach(el => {
      if (url) {
        el.innerHTML = `<img src="${url}" alt="" loading="lazy" />`;
      }
    });
  } catch (e) {
    state.imageCache[slug] = null;
  }
}

// ─── Icon helpers (inline SVG) ──────────────────────────────────────
const ICONS = {
  search: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>',
  x: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>',
  chevron: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m6 9 6 6 6-6"/></svg>',
  alert: '<svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z"/><path d="M12 9v4"/><path d="M12 17h.01"/></svg>',
  shield: '<svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"/></svg>',
  check: '<svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6 9 17l-5-5"/></svg>',
  checkBig: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6 9 17l-5-5"/></svg>',
  ruler: '<svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21.3 15.3a2.4 2.4 0 0 1 0 3.4l-2.6 2.6a2.4 2.4 0 0 1-3.4 0L2.7 8.7a2.41 2.41 0 0 1 0-3.4l2.6-2.6a2.41 2.41 0 0 1 3.4 0Z"/><path d="m14.5 12.5 2-2"/><path d="m11.5 9.5 2-2"/><path d="m8.5 6.5 2-2"/><path d="m17.5 15.5 2-2"/></svg>',
  pin: '<svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 10c0 4.993-5.539 10.193-7.399 11.799a1 1 0 0 1-1.202 0C9.539 20.193 4 14.993 4 10a8 8 0 0 1 16 0"/><circle cx="12" cy="10" r="3"/></svg>',
  calendar: '<svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M8 2v4"/><path d="M16 2v4"/><rect width="18" height="18" x="3" y="4" rx="2"/><path d="M3 10h18"/></svg>',
  clock: '<svg width="9" height="9" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>',
  plus: '<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14"/><path d="M12 5v14"/></svg>',
  trash: '<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/></svg>',
  external: '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 3h6v6"/><path d="M10 14 21 3"/><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/></svg>',
  book: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H19a1 1 0 0 1 1 1v18a1 1 0 0 1-1 1H6.5a1 1 0 0 1 0-5H20"/></svg>',
  compass: '<svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m16.24 7.76-1.804 5.411a2 2 0 0 1-1.265 1.265L7.76 16.24l1.804-5.411a2 2 0 0 1 1.265-1.265z"/><circle cx="12" cy="12" r="10"/></svg>',
};

// ─── HTML escape ────────────────────────────────────────────────────
function esc(str) {
  if (str == null) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

// ─── Computed ────────────────────────────────────────────────────────
function regionSpecies() {
  return SPECIES.filter(s => s.regions.includes(state.activeRegion));
}

function visibleSpecies() {
  let list = regionSpecies().filter(s => s.cat === state.activeTab);
  const q = state.search.trim().toLowerCase();
  if (q) {
    list = list.filter(s =>
      s.common.toLowerCase().includes(q) || s.sci.toLowerCase().includes(q)
    );
  }
  if (state.activeFilter === 'venomous') list = list.filter(s => s.venom);
  if (state.activeFilter === 'protected') list = list.filter(s => s.prot);
  if (state.activeFilter === 'found') list = list.filter(s => state.found[s.id]);
  if (state.activeFilter === 'unfound') list = list.filter(s => !state.found[s.id]);
  return list;
}

function tabCount(catId) {
  return regionSpecies().filter(s => s.cat === catId).length;
}

function formatDate(d) {
  if (!d) return '—';
  try {
    const date = new Date(d + 'T00:00:00');
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  } catch {
    return d;
  }
}

// ─── Renderers ──────────────────────────────────────────────────────
function renderRegionToggle() {
  return `
    <div class="region-section">
      <div class="region-label">Region</div>
      <div class="region-toggle">
        ${REGIONS.map(r => `
          <button class="region-tab ${state.activeRegion === r.id ? 'active' : ''}" data-region="${r.id}">
            <div class="region-tab-name">${esc(r.label)}</div>
            <div class="region-tab-sub">${esc(r.sublabel)}</div>
          </button>
        `).join('')}
      </div>
    </div>
  `;
}

function renderHeader() {
  const region = REGIONS.find(r => r.id === state.activeRegion);
  const total = regionSpecies().length;
  const foundCount = regionSpecies().filter(s => state.found[s.id]).length;
  const pct = total ? (foundCount / total) * 100 : 0;
  return `
    <header>
      <div class="header-row">
        <div class="brand">
          <span style="color: #c97b3c; display: flex;">${ICONS.book}</span>
          <h1>Herp Codex</h1>
        </div>
        <div class="found-count">${foundCount}/${total} found</div>
      </div>
      <p class="tagline">${esc(region.tagline)}</p>
      <div class="progress-bar"><div class="progress-fill" style="width: ${pct}%"></div></div>
    </header>
  `;
}

function renderSearch() {
  return `
    <div class="search-section">
      <div class="search-wrap">
        <span class="search-icon">${ICONS.search}</span>
        <input type="text" id="search-input" placeholder="Search species…" value="${esc(state.search)}" autocomplete="off" autocorrect="off" autocapitalize="off" />
        ${state.search ? `<button class="search-clear" id="search-clear">${ICONS.x}</button>` : ''}
      </div>
    </div>
  `;
}

function renderTabs() {
  return `
    <div class="tabs-section">
      <div class="tabs-row">
        ${TABS.map(t => {
          const count = tabCount(t.id);
          if (count === 0) return '';
          const active = state.activeTab === t.id;
          return `
            <button class="tab-pill ${active ? 'active' : ''}" data-tab="${t.id}">
              <span class="tab-pill-icon">${t.icon}</span>
              <span>${esc(t.label)}</span>
              <span class="tab-pill-count">${count}</span>
            </button>
          `;
        }).join('')}
      </div>
    </div>
  `;
}

function renderFilters() {
  const filters = [
    { id: 'all', label: 'All' },
    { id: 'venomous', label: 'Venomous', icon: ICONS.alert },
    { id: 'protected', label: 'Protected', icon: ICONS.shield },
    { id: 'found', label: 'Found', icon: ICONS.check },
    { id: 'unfound', label: 'Unfound' },
  ];
  return `
    <div class="filters-section">
      <div class="filters-row">
        ${filters.map(f => `
          <button class="filter-pill ${state.activeFilter === f.id ? 'active' : ''}" data-filter="${f.id}">
            ${f.icon || ''}
            <span>${esc(f.label)}</span>
          </button>
        `).join('')}
      </div>
    </div>
  `;
}

function renderCard(s) {
  const isExpanded = state.expandedId === s.id;
  const isFound = !!state.found[s.id];
  const img = state.imageCache[s.wiki];
  const sList = state.sightings[s.id] || [];
  const tab = TABS.find(t => t.id === s.cat);

  return `
    <div class="codex-card ${isExpanded ? 'expanded' : ''}" data-card="${s.id}">
      <button class="card-head" data-action="toggle-expand" data-id="${s.id}">
        <div class="card-thumb" data-wiki="${esc(s.wiki)}">
          ${img && img !== 'loading'
            ? `<img src="${esc(img)}" alt="" loading="lazy" />`
            : `<span class="card-thumb-fallback">${tab ? tab.icon : '·'}</span>`}
        </div>
        <div class="card-info">
          <div class="card-row-top">
            <div class="card-titles">
              <div class="card-common">${esc(s.common)}</div>
              <div class="card-sci">${esc(s.sci)}</div>
            </div>
            <span class="card-chevron">${ICONS.chevron}</span>
          </div>
          <div class="badge-row">
            ${s.venom ? `<span class="badge badge-venom">${ICONS.alert}Venomous</span>` : ''}
            ${s.prot ? `<span class="badge badge-prot">${ICONS.shield}Protected</span>` : ''}
            ${isFound ? `<span class="badge badge-found">${ICONS.check}Found</span>` : ''}
            ${sList.length > 0 ? `<span class="badge badge-logs">${ICONS.clock}${sList.length} log${sList.length > 1 ? 's' : ''}</span>` : ''}
            <span class="rarity-text">${esc(getRarity(s, state.activeRegion))}</span>
          </div>
        </div>
      </button>
      ${isExpanded ? renderExpanded(s) : ''}
    </div>
  `;
}

function renderExpanded(s) {
  const isFound = !!state.found[s.id];
  const sList = (state.sightings[s.id] || []).slice().sort((a, b) =>
    (b.date || '').localeCompare(a.date || '')
  );
  const noteVal = state.notes[s.id] || '';
  const isAdding = state.addingSighting === s.id;

  return `
    <div class="expanded-content">
      <div class="divider"></div>
      <p class="description">${esc(s.desc)}</p>
      <div class="stat-grid">
        ${statRow(ICONS.ruler, 'Size', s.size)}
        ${statRow(ICONS.pin, 'Habitat', s.habitat)}
        ${statRow(ICONS.calendar, 'Best season', s.season)}
      </div>
      <button class="found-toggle ${isFound ? 'is-found' : ''}" data-action="toggle-found" data-id="${s.id}">
        ${isFound ? ICONS.checkBig + ' Marked as found' : 'Mark as found'}
      </button>

      <div class="notes-section">
        <div class="section-label"><span>Field notes</span></div>
        <textarea data-action="update-note" data-id="${s.id}" rows="3" placeholder="General notes — ID tips, behavior, anything…">${esc(noteVal)}</textarea>
      </div>

      <div class="sightings-section">
        <div class="section-label">
          <span>Sightings log</span>
          <span class="count">${sList.length}</span>
        </div>
        ${sList.length > 0 ? `
          <div class="sighting-list">
            ${sList.map(sight => renderSighting(s.id, sight)).join('')}
          </div>
        ` : ''}
        ${isAdding ? renderSightingForm(s.id) : `
          <button class="add-sighting-btn" data-action="start-sighting" data-id="${s.id}">
            ${ICONS.plus} Log a sighting
          </button>
        `}
      </div>

      <a class="wiki-link" href="https://en.wikipedia.org/wiki/${esc(s.wiki)}" target="_blank" rel="noopener noreferrer">
        ${ICONS.external} Read on Wikipedia
      </a>
    </div>
  `;
}

function statRow(icon, label, value) {
  return `
    <div class="stat-row">
      <div class="stat-icon">${icon}</div>
      <div class="stat-text">
        <div class="stat-label">${esc(label)}</div>
        <div class="stat-value">${esc(value)}</div>
      </div>
    </div>
  `;
}

function renderSighting(speciesId, sight) {
  return `
    <div class="sighting-row">
      <div class="sighting-content">
        <div class="sighting-row-top">
          <span class="sighting-date">${esc(formatDate(sight.date))}</span>
          ${sight.location ? `<span class="sighting-location">· ${esc(sight.location)}</span>` : ''}
        </div>
        ${sight.notes ? `<div class="sighting-notes">${esc(sight.notes)}</div>` : ''}
      </div>
      <button class="sighting-delete" data-action="delete-sighting" data-species="${speciesId}" data-sighting="${sight.id}">
        ${ICONS.trash}
      </button>
    </div>
  `;
}

function renderSightingForm(speciesId) {
  const today = new Date().toISOString().split('T')[0];
  return `
    <div class="sighting-form" data-form="${speciesId}">
      <div class="form-field">
        <label>Date</label>
        <input type="date" id="form-date-${speciesId}" value="${today}" />
      </div>
      <div class="form-field">
        <label>Location</label>
        <input type="text" id="form-location-${speciesId}" placeholder="e.g. FM 1717 near Sarita" />
      </div>
      <div class="form-field">
        <label>Notes</label>
        <textarea id="form-notes-${speciesId}" rows="2" placeholder="DOR/AOR, behavior, size, weather…"></textarea>
      </div>
      <div class="form-buttons">
        <button class="btn-cancel" data-action="cancel-sighting">Cancel</button>
        <button class="btn-save" data-action="save-sighting" data-id="${speciesId}">${ICONS.check} Save sighting</button>
      </div>
    </div>
  `;
}

function renderList() {
  const list = visibleSpecies();
  if (list.length === 0) {
    return `<div class="species-list"><div class="empty-state">No species match those filters.</div></div>`;
  }
  return `
    <div class="species-list">
      ${list.map(renderCard).join('')}
    </div>
  `;
}

function renderFooter() {
  return `
    <footer>
      <div class="footer-row">
        ${ICONS.compass}
        <span>Log finds to iNaturalist · Photos only on protected species</span>
      </div>
    </footer>
  `;
}

function render() {
  const app = document.getElementById('app');
  app.innerHTML = `
    <div class="grain">
      ${renderRegionToggle()}
      ${renderHeader()}
      ${renderSearch()}
      ${renderTabs()}
      ${renderFilters()}
      ${renderList()}
      ${renderFooter()}
    </div>
  `;
  attachEvents();
  prefetchImages();
}

// Update only what changed for smoother interaction on the search field
function softRender() {
  render();
}

// ─── Event delegation ───────────────────────────────────────────────
function attachEvents() {
  const app = document.getElementById('app');

  // Region tabs
  app.querySelectorAll('[data-region]').forEach(btn => {
    btn.addEventListener('click', () => {
      state.activeRegion = btn.dataset.region;
      state.expandedId = null;
      state.addingSighting = null;
      saveState();
      render();
    });
  });

  // Category tabs
  app.querySelectorAll('[data-tab]').forEach(btn => {
    btn.addEventListener('click', () => {
      state.activeTab = btn.dataset.tab;
      state.expandedId = null;
      state.addingSighting = null;
      render();
    });
  });

  // Filter pills
  app.querySelectorAll('[data-filter]').forEach(btn => {
    btn.addEventListener('click', () => {
      state.activeFilter = btn.dataset.filter;
      render();
    });
  });

  // Search input (no full re-render until enter/blur for smooth typing on iOS)
  const searchInput = document.getElementById('search-input');
  if (searchInput) {
    searchInput.addEventListener('input', e => {
      state.search = e.target.value;
      // Lightweight: just re-render the list
      const listContainer = document.querySelector('.species-list');
      if (listContainer) {
        listContainer.outerHTML = renderList();
        attachCardEvents();
      } else {
        // The list got replaced with empty state — full re-render
        const emptyEl = app.querySelector('.empty-state');
        if (emptyEl) emptyEl.parentElement.outerHTML = renderList();
        attachCardEvents();
      }
      // Update the search clear button
      const clearBtn = document.getElementById('search-clear');
      const wrap = document.querySelector('.search-wrap');
      if (state.search && !clearBtn) {
        wrap.insertAdjacentHTML('beforeend', `<button class="search-clear" id="search-clear">${ICONS.x}</button>`);
        document.getElementById('search-clear').addEventListener('click', () => {
          state.search = '';
          searchInput.value = '';
          render();
        });
      } else if (!state.search && clearBtn) {
        clearBtn.remove();
      }
    });
  }

  const searchClear = document.getElementById('search-clear');
  if (searchClear) {
    searchClear.addEventListener('click', () => {
      state.search = '';
      render();
    });
  }

  attachCardEvents();
}

function attachCardEvents() {
  const app = document.getElementById('app');

  // Toggle expand
  app.querySelectorAll('[data-action="toggle-expand"]').forEach(btn => {
    btn.addEventListener('click', () => {
      const id = btn.dataset.id;
      state.expandedId = state.expandedId === id ? null : id;
      state.addingSighting = null;
      render();
    });
  });

  // Found toggle
  app.querySelectorAll('[data-action="toggle-found"]').forEach(btn => {
    btn.addEventListener('click', e => {
      e.stopPropagation();
      const id = btn.dataset.id;
      state.found[id] = !state.found[id];
      saveState();
      render();
    });
  });

  // Note editing
  app.querySelectorAll('[data-action="update-note"]').forEach(ta => {
    ta.addEventListener('input', e => {
      const id = ta.dataset.id;
      state.notes[id] = e.target.value;
      saveState();
    });
  });

  // Start sighting
  app.querySelectorAll('[data-action="start-sighting"]').forEach(btn => {
    btn.addEventListener('click', e => {
      e.stopPropagation();
      state.addingSighting = btn.dataset.id;
      render();
    });
  });

  // Cancel sighting
  app.querySelectorAll('[data-action="cancel-sighting"]').forEach(btn => {
    btn.addEventListener('click', e => {
      e.stopPropagation();
      state.addingSighting = null;
      render();
    });
  });

  // Save sighting
  app.querySelectorAll('[data-action="save-sighting"]').forEach(btn => {
    btn.addEventListener('click', e => {
      e.stopPropagation();
      const id = btn.dataset.id;
      const date = document.getElementById(`form-date-${id}`).value;
      const location = document.getElementById(`form-location-${id}`).value.trim();
      const notes = document.getElementById(`form-notes-${id}`).value.trim();
      if (!date) return;
      const sighting = { id: Date.now(), date, location, notes };
      if (!state.sightings[id]) state.sightings[id] = [];
      state.sightings[id].push(sighting);
      state.addingSighting = null;
      saveState();
      render();
    });
  });

  // Delete sighting
  app.querySelectorAll('[data-action="delete-sighting"]').forEach(btn => {
    btn.addEventListener('click', e => {
      e.stopPropagation();
      const sp = btn.dataset.species;
      const sId = Number(btn.dataset.sighting);
      state.sightings[sp] = (state.sightings[sp] || []).filter(s => s.id !== sId);
      saveState();
      render();
    });
  });
}

function prefetchImages() {
  visibleSpecies().forEach(s => {
    if (state.imageCache[s.wiki] === undefined) fetchImage(s.wiki);
  });
}

// ─── Boot ───────────────────────────────────────────────────────────
loadState();
render();
