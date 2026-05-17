// Minimal Tweaks controller for the deck.
// Vanilla JS — no React needed.
// Persists via the host's __edit_mode_set_keys protocol.

(function () {
  const DEFAULTS = window.DECK_TWEAKS || {};

  const ACCENTS = {
    teal:   { c: '#14b8a6', soft: 'rgba(20, 184, 166, 0.12)', line: 'rgba(20, 184, 166, 0.35)' },
    indigo: { c: '#818cf8', soft: 'rgba(99, 102, 241, 0.14)', line: 'rgba(99, 102, 241, 0.4)' },
    amber:  { c: '#fbbf24', soft: 'rgba(245, 158, 11, 0.14)', line: 'rgba(245, 158, 11, 0.4)' },
    purple: { c: '#c084fc', soft: 'rgba(168, 85, 247, 0.12)', line: 'rgba(168, 85, 247, 0.36)' },
  };

  const state = {
    accent: DEFAULTS.accent || 'teal',
    showChrome: DEFAULTS.showChrome !== false,
    showNums: DEFAULTS.showNums !== false,
    density: DEFAULTS.density || 'comfortable',
    showRail: DEFAULTS.showRail !== false,
  };

  function apply() {
    const root = document.documentElement;
    const a = ACCENTS[state.accent] || ACCENTS.teal;
    root.style.setProperty('--accent', a.c);
    root.style.setProperty('--accent-soft', a.soft);
    root.style.setProperty('--accent-line', a.line);
    document.body.classList.toggle('no-ribbon', !state.showChrome);
    document.body.classList.toggle('no-nums', !state.showNums);
    document.body.classList.toggle('density-compact', state.density === 'compact');
    const stage = document.querySelector('deck-stage');
    if (stage) {
      if (state.showRail) stage.removeAttribute('no-rail');
      else stage.setAttribute('no-rail', '');
    }
  }

  function persist(edits) {
    Object.assign(state, edits);
    apply();
    window.parent.postMessage({ type: '__edit_mode_set_keys', edits }, '*');
    render();
  }

  // ─────────────── Panel UI ───────────────
  let panel = null;

  function buildPanel() {
    const el = document.createElement('div');
    el.id = 'deck-tweaks';
    el.innerHTML = `
      <style>
        #deck-tweaks {
          position: fixed; right: 20px; bottom: 20px; z-index: 2147483646;
          width: 280px;
          background: rgba(15, 22, 38, 0.94);
          backdrop-filter: blur(20px) saturate(160%);
          -webkit-backdrop-filter: blur(20px) saturate(160%);
          border: 1px solid rgba(148, 163, 184, 0.24);
          border-radius: 14px;
          color: #e8edf7;
          font: 12px/1.4 'Inter', -apple-system, system-ui, sans-serif;
          padding: 14px;
          box-shadow: 0 18px 48px rgba(0,0,0,0.5);
          display: none;
        }
        #deck-tweaks.open { display: block; }
        #deck-tweaks .hd {
          display: flex; align-items: center; justify-content: space-between;
          margin: -2px -2px 12px;
        }
        #deck-tweaks .ttl {
          font-size: 11px; font-weight: 600; letter-spacing: 0.14em;
          text-transform: uppercase; color: #94a3b8;
        }
        #deck-tweaks .x {
          background: transparent; border: none; color: #94a3b8;
          width: 22px; height: 22px; border-radius: 6px; cursor: pointer;
          font-size: 14px; line-height: 1;
        }
        #deck-tweaks .x:hover { background: rgba(148,163,184,0.12); color: #e8edf7; }
        #deck-tweaks .sect {
          font-size: 10px; font-weight: 600; letter-spacing: 0.14em;
          text-transform: uppercase; color: #64748b;
          margin: 12px 0 6px;
        }
        #deck-tweaks .sect:first-of-type { margin-top: 0; }
        #deck-tweaks .row { display: flex; flex-direction: column; gap: 6px; }
        #deck-tweaks .swatches {
          display: grid; grid-template-columns: repeat(4, 1fr); gap: 6px;
        }
        #deck-tweaks .swatch {
          appearance: none; border: 1px solid rgba(148,163,184,0.2);
          background: var(--sw-bg);
          height: 32px; border-radius: 8px;
          cursor: pointer; position: relative;
          transition: transform 0.1s, border-color 0.15s;
        }
        #deck-tweaks .swatch.active {
          border-color: rgba(232,237,247,0.9);
          box-shadow: 0 0 0 2px rgba(20,184,166,0.2);
        }
        #deck-tweaks .swatch:hover { transform: scale(1.05); }
        #deck-tweaks .seg {
          display: flex; padding: 2px;
          background: rgba(148,163,184,0.08);
          border-radius: 8px;
        }
        #deck-tweaks .seg button {
          flex: 1; border: none; background: transparent;
          color: #94a3b8; padding: 6px 8px; font: inherit; font-weight: 500;
          border-radius: 6px; cursor: pointer; transition: background 0.15s, color 0.15s;
        }
        #deck-tweaks .seg button.on {
          background: rgba(232,237,247,0.12);
          color: #e8edf7;
        }
        #deck-tweaks .toggle-row {
          display: flex; align-items: center; justify-content: space-between;
          padding: 4px 0;
        }
        #deck-tweaks .toggle {
          position: relative; width: 32px; height: 18px; border: none;
          border-radius: 999px; background: rgba(148,163,184,0.25);
          cursor: pointer; padding: 0; transition: background 0.15s;
        }
        #deck-tweaks .toggle.on { background: #14b8a6; }
        #deck-tweaks .toggle i {
          position: absolute; top: 2px; left: 2px;
          width: 14px; height: 14px; border-radius: 50%;
          background: #fff; box-shadow: 0 1px 3px rgba(0,0,0,0.3);
          transition: transform 0.15s;
        }
        #deck-tweaks .toggle.on i { transform: translateX(14px); }
        #deck-tweaks label.field { font-size: 11px; color: #94a3b8; font-weight: 500; }
      </style>
      <div class="hd">
        <span class="ttl">Tweaks</span>
        <button class="x" data-close>×</button>
      </div>
      <div class="row">
        <div class="sect">Accent color</div>
        <div class="swatches" data-swatches></div>
      </div>
      <div class="row">
        <div class="sect">Density</div>
        <div class="seg" data-density>
          <button data-density-val="comfortable">Comfortable</button>
          <button data-density-val="compact">Compact</button>
        </div>
      </div>
      <div class="row">
        <div class="sect">Chrome</div>
        <div class="toggle-row">
          <label class="field">Thumbnail rail</label>
          <button class="toggle" data-toggle="showRail"><i></i></button>
        </div>
        <div class="toggle-row">
          <label class="field">Module ribbon</label>
          <button class="toggle" data-toggle="showChrome"><i></i></button>
        </div>
        <div class="toggle-row">
          <label class="field">Slide numbers</label>
          <button class="toggle" data-toggle="showNums"><i></i></button>
        </div>
      </div>
    `;
    document.body.appendChild(el);

    // Build swatches
    const swEl = el.querySelector('[data-swatches]');
    Object.entries(ACCENTS).forEach(([name, a]) => {
      const b = document.createElement('button');
      b.className = 'swatch';
      b.style.setProperty('--sw-bg', a.c);
      b.dataset.accent = name;
      b.title = name;
      b.addEventListener('click', () => persist({ accent: name }));
      swEl.appendChild(b);
    });

    el.querySelectorAll('[data-density-val]').forEach(btn => {
      btn.addEventListener('click', () => persist({ density: btn.dataset.densityVal }));
    });

    el.querySelectorAll('[data-toggle]').forEach(btn => {
      btn.addEventListener('click', () => {
        const k = btn.dataset.toggle;
        persist({ [k]: !state[k] });
      });
    });

    el.querySelector('[data-close]').addEventListener('click', () => {
      el.classList.remove('open');
      window.parent.postMessage({ type: '__edit_mode_dismissed' }, '*');
    });

    return el;
  }

  function render() {
    if (!panel) return;
    panel.querySelectorAll('[data-accent]').forEach(b => {
      b.classList.toggle('active', b.dataset.accent === state.accent);
    });
    panel.querySelectorAll('[data-density-val]').forEach(b => {
      b.classList.toggle('on', b.dataset.densityVal === state.density);
    });
    panel.querySelectorAll('[data-toggle]').forEach(b => {
      b.classList.toggle('on', !!state[b.dataset.toggle]);
    });
  }

  // ─────────────── Host protocol ───────────────
  window.addEventListener('message', (e) => {
    const t = e.data && e.data.type;
    if (t === '__activate_edit_mode') {
      if (!panel) panel = buildPanel();
      panel.classList.add('open');
      render();
    } else if (t === '__deactivate_edit_mode') {
      if (panel) panel.classList.remove('open');
    }
  });

  // Apply defaults on load
  apply();

  // Tell the host the toggle is available
  window.parent.postMessage({ type: '__edit_mode_available' }, '*');
})();
