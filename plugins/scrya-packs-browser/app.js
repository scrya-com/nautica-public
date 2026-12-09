// Zero-Flutter Scrya Prompt & Pose Packs plugin for Nautica.
// Demonstrates MessageChannel JSON-RPC 2.0 integration, EN/JA/KO i18n,
// mouse click modifiers, native host context menu (with Add/Replace slots), and drag-out.

const SUPABASE_URL = 'https://sjhimebeoulzexcdcxln.supabase.co';
const SUPABASE_ANON =
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.' +
  'eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InNqaGltZWJlb3VsemV4Y2RjeGxuIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjIyMjA5MTcsImV4cCI6MjA3Nzc5NjkxN30.' +
  'jCwfCnLvQleILNMZuG4TBeHE57zZLx1djJVnnx2bv2g';

let hostPort = null;
let rpcSeq = 0;
const pending = new Map();
let locale = 'en';
let messages = {};
let packs = [];
let items = [];

function callHost(method, params = {}) {
  if (!hostPort) return Promise.resolve(null);
  const id = ++rpcSeq;
  return new Promise((resolve, reject) => {
    pending.set(id, { resolve, reject });
    hostPort.postMessage({ jsonrpc: '2.0', id, method, params });
  });
}

function connectHost() {
  window.addEventListener('message', (event) => {
    if (event.data?.type === 'nautica:init' && event.ports?.[0]) {
      hostPort = event.ports[0];
      hostPort.onmessage = (msg) => {
        const { id, result, error, method, params } = msg.data || {};
        if (id && pending.has(id)) {
          const h = pending.get(id);
          pending.delete(id);
          if (error) h.reject(new Error(error.message || 'RPC error'));
          else h.resolve(result);
        } else if (method === 'events.localeChanged' && params?.locale) {
          void applyLocale(params.locale);
        } else if (method === 'menu.invoked' && params?.menuId === 'search-similar-pose') {
          const input = document.getElementById('search-input');
          if (input && params?.target?.basename) {
            input.value = String(params.target.basename).replace(/\.[^.]+$/, '').replace(/[_-]+/g, ' ');
            void loadItems();
          }
        }
      };
      if (event.data.locale) void applyLocale(event.data.locale);
    }
  });
}

async function applyLocale(next) {
  const short = String(next || 'en').slice(0, 2);
  locale = ['en', 'ja', 'ko'].includes(short) ? short : 'en';
  document.documentElement.lang = locale;
  try {
    const res = await fetch(`_locales/${locale}/messages.json`);
    if (res.ok) messages = await res.json();
  } catch {
    messages = {};
  }
  const search = document.getElementById('search-input');
  const hint = document.getElementById('gesture-hint');
  if (search) search.placeholder = msg('searchPlaceholder', 'Search poses, lighting, camera…');
  if (hint) hint.textContent = msg('clickHint', 'Click: prompt · Shift+Click: append · Middle-click: reference');
}

function msg(key, fallback) {
  return messages[key] || fallback;
}

async function sbGet(pathAndQuery) {
  const res = await fetch(`${SUPABASE_URL}${pathAndQuery}`, {
    headers: { apikey: SUPABASE_ANON, Authorization: `Bearer ${SUPABASE_ANON}`, Accept: 'application/json' },
  });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.json();
}

async function loadPacks() {
  const select = document.getElementById('pack-select');
  packs = await sbGet(
    '/rest/v1/scrya_prompt_packs?select=id,name,prompt_type,item_count&archived_at=is.null&is_nsfw=eq.false&item_count=gt.0&order=name.asc&limit=200'
  );
  select.replaceChildren();
  const allOpt = document.createElement('option');
  allOpt.value = 'all';
  allOpt.textContent = msg('allPacks', 'All packs');
  select.appendChild(allOpt);
  for (const p of packs) {
    const opt = document.createElement('option');
    opt.value = p.id;
    opt.textContent = `${p.name} (${p.item_count})`;
    select.appendChild(opt);
  }
}

async function loadItems() {
  const grid = document.getElementById('grid');
  const packId = document.getElementById('pack-select').value || 'all';
  const q = document.getElementById('search-input').value.trim();
  grid.replaceChildren(statusEl(msg('loading', 'Loading Scrya packs…')));

  const url = new URL(`${SUPABASE_URL}/rest/v1/scrya_prompt_items`);
  url.searchParams.set('select', 'id,pack_id,prompt_key,prompt_text,primary_thumbnail_url,thumbnail_url,is_nsfw');
  url.searchParams.set('is_nsfw', 'eq.false');
  url.searchParams.set('limit', '48');
  url.searchParams.set('order', 'sort_order.asc');
  if (packId !== 'all') url.searchParams.set('pack_id', `eq.${packId}`);
  const words = q.replace(/[,()*%\n\r"'\\]/g, '').split(/\s+/).filter(Boolean).slice(0, 4);
  if (words.length) {
    const clauses = words.map((w) => `or(prompt_key.ilike.*${w}*,prompt_text.ilike.*${w}*)`).join(',');
    url.searchParams.set('and', `(${clauses})`);
  }

  const res = await fetch(url.toString(), {
    headers: { apikey: SUPABASE_ANON, Authorization: `Bearer ${SUPABASE_ANON}`, Accept: 'application/json' },
  });
  items = res.ok ? await res.json() : [];
  renderGrid();
}

function statusEl(text) {
  const div = document.createElement('div');
  div.className = 'empty';
  div.textContent = text;
  return div;
}

function thumbOf(item) {
  return item.primary_thumbnail_url || item.thumbnail_url || '';
}

function labelOf(item) {
  if (item.prompt_key) return item.prompt_key.replace(/[_-]+/g, ' ');
  return String(item.prompt_text || '').slice(0, 42);
}

function renderGrid() {
  const grid = document.getElementById('grid');
  grid.replaceChildren();
  const visible = items.filter((it) => thumbOf(it));
  if (!visible.length) {
    grid.appendChild(statusEl(msg('empty', 'No matching pack items.')));
    return;
  }

  for (const item of visible) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'card';
    btn.draggable = true;
    btn.title = item.prompt_text || labelOf(item);

    const img = document.createElement('img');
    img.src = thumbOf(item);
    img.alt = labelOf(item);
    img.loading = 'lazy';

    const cap = document.createElement('div');
    cap.className = 'card-label';
    cap.textContent = labelOf(item);

    btn.append(img, cap);

    // Primary click: inject prompt (Shift+Click appends).
    btn.addEventListener('click', (e) => {
      const mode = e.shiftKey ? 'append' : 'replace';
      void callHost('prompt.apply', { text: item.prompt_text || '', mode });
    });

    // Middle-click: send straight to next open Reference slot.
    btn.addEventListener('auxclick', (e) => {
      if (e.button === 1) {
        e.preventDefault();
        void callHost('slots.assignUrl', { url: thumbOf(item), group: 'reference', op: 'add', label: labelOf(item) });
      }
    });

    // Right-click: delegate native host context menu (outside iframe bounds).
    btn.addEventListener('contextmenu', (e) => {
      e.preventDefault();
      void callHost('ui.showContextMenu', {
        x: e.clientX,
        y: e.clientY,
        media: { remoteUrl: thumbOf(item), prompt: item.prompt_text || '', label: labelOf(item) },
        items: [
          { id: 'plugin:use-prompt', label: msg('inject', 'Use prompt') },
          { id: 'plugin:append-prompt', label: msg('append', 'Append to prompt') },
          { id: 'plugin:copy-prompt', label: msg('copyPrompt', 'Copy prompt') },
        ],
      }).then((choice) => {
        if (!choice) return;
        if (choice.id === 'plugin:use-prompt') void callHost('prompt.apply', { text: item.prompt_text || '', mode: 'replace' });
        if (choice.id === 'plugin:append-prompt') void callHost('prompt.apply', { text: item.prompt_text || '', mode: 'append' });
        if (choice.id === 'plugin:copy-prompt') void navigator.clipboard?.writeText(item.prompt_text || '');
      });
    });

    // Drag-out onto Workflow slot tiles.
    btn.addEventListener('dragstart', (e) => {
      if (!e.dataTransfer) return;
      e.dataTransfer.setData(
        'text/x-nautica-plugin-media',
        JSON.stringify({ url: thumbOf(item), label: labelOf(item), prompt: item.prompt_text || '' })
      );
      e.dataTransfer.effectAllowed = 'copy';
    });

    grid.appendChild(btn);
  }
}

let timer = null;
document.getElementById('pack-select')?.addEventListener('change', () => void loadItems());
document.getElementById('search-input')?.addEventListener('input', () => {
  clearTimeout(timer);
  timer = setTimeout(() => void loadItems(), 220);
});

connectHost();
void applyLocale('en');
void loadPacks().then(() => loadItems());
