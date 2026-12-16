(() => {
  const root = document.documentElement;
  const lever = document.getElementById('roast-dial');
  const fill = document.getElementById('dial-fill');
  const handle = document.getElementById('dial-handle');
  const ticksBox = document.getElementById('dial-ticks');
  const nameEl = document.getElementById('roast-name');
  const valEl = document.getElementById('roast-val');
  const descEl = document.getElementById('roast-desc');
  const themeMeta = document.querySelector('meta[name="theme-color"]');

  const INK = [31, 48, 38];

  const STOPS = [
    {
      t: 0,
      bg: '#DFE8CF',
      paper: '#EFF3E1',
      panel: '#1D4A34',
      line: '#B4C39B',
      accent: '#A6361B',
      muted: '#43563F',
      bean: '#7D8D4B',
      beanDeep: '#5E6F36'
    },
    {
      t: 0.38,
      bg: '#E8DFBC',
      paper: '#F4ECCF',
      panel: '#1E4430',
      line: '#BFAE82',
      accent: '#9E3A19',
      muted: '#54452C',
      bean: '#9C6B34',
      beanDeep: '#7A5226'
    },
    {
      t: 0.68,
      bg: '#ECCE97',
      paper: '#F6E2B4',
      panel: '#2C2019',
      line: '#BE9761',
      accent: '#963816',
      muted: '#5A4026',
      bean: '#6B4525',
      beanDeep: '#4E3018'
    },
    {
      t: 1,
      bg: '#E4B87E',
      paper: '#F1D5A2',
      panel: '#201511',
      line: '#B0824F',
      accent: '#8E3513',
      muted: '#583E22',
      bean: '#3D2311',
      beanDeep: '#281507'
    }
  ];

  const WATCHED = ['bg', 'paper', 'panel', 'line', 'accent', 'muted', 'bean', 'beanDeep'];

  const STAGES = [
    {
      limit: 34,
      name: 'Light',
      long: 'Light roast',
      desc: 'Flowers, citrus and white tea. Bright acidity first, sweetness right behind it.'
    },
    {
      limit: 67,
      name: 'Medium',
      long: 'Medium roast',
      desc: 'Caramel, milk chocolate and nuts. The roast we reach for most often on the bar.'
    },
    {
      limit: 101,
      name: 'Dark',
      long: 'Dark roast',
      desc: 'Dark chocolate, molasses and a little smoke. Handles milk well and needs no sugar.'
    }
  ];

  const hexToRgb = (hex) => [
    parseInt(hex.slice(1, 3), 16),
    parseInt(hex.slice(3, 5), 16),
    parseInt(hex.slice(5, 7), 16)
  ];

  const mixRgb = (a, b, k) => [
    a[0] + (b[0] - a[0]) * k,
    a[1] + (b[1] - a[1]) * k,
    a[2] + (b[2] - a[2]) * k
  ];

  const cssRgb = (rgb) =>
    `rgb(${Math.round(rgb[0])} ${Math.round(rgb[1])} ${Math.round(rgb[2])})`;

  const luminance = (rgb) => {
    const f = (v) => {
      const c = v / 255;
      return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
    };
    return 0.2126 * f(rgb[0]) + 0.7152 * f(rgb[1]) + 0.0722 * f(rgb[2]);
  };

  const contrastRatio = (a, b) => {
    const l1 = luminance(a);
    const l2 = luminance(b);
    return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
  };

  const readable = (preferred, bg, min = 4.5) => {
    let lo = 0;
    let hi = 1;
    let out = preferred;
    for (let i = 0; i < 14; i += 1) {
      const k = (lo + hi) / 2;
      const candidate = mixRgb(preferred, INK, k);
      if (contrastRatio(candidate, bg) >= min) {
        out = candidate;
        hi = k;
      } else {
        lo = k;
      }
    }
    return out;
  };

  const sample = (t) => {
    let i = 0;
    while (i < STOPS.length - 2 && t > STOPS[i + 1].t) i += 1;
    const a = STOPS[i];
    const b = STOPS[i + 1];
    const k = Math.min(1, Math.max(0, (t - a.t) / (b.t - a.t)));
    const out = {};
    WATCHED.forEach((key) => {
      out[key] = mixRgb(hexToRgb(a[key]), hexToRgb(b[key]), k);
    });
    return out;
  };

  const stageFor = (value) => STAGES.find((s) => value < s.limit);

  let current = 18;
  let dragging = false;
  let liveTimer = null;

  const announce = (stage) => {
    if (liveTimer) {
      clearTimeout(liveTimer);
    }
    liveTimer = setTimeout(() => {
      descEl.textContent = stage.desc;
      liveTimer = null;
    }, 450);
  };

  const apply = (raw) => {
    current = Math.min(100, Math.max(0, raw));
    const t = current / 100;
    const c = sample(t);

    root.style.setProperty('--bg', cssRgb(c.bg));
    root.style.setProperty('--paper', cssRgb(c.paper));
    root.style.setProperty('--panel', cssRgb(c.panel));
    root.style.setProperty('--line', cssRgb(c.line));
    root.style.setProperty('--bean', cssRgb(c.bean));
    root.style.setProperty('--bean-deep', cssRgb(c.beanDeep));
    root.style.setProperty('--accent', cssRgb(readable(c.accent, c.bg)));
    root.style.setProperty('--muted', cssRgb(readable(c.muted, c.bg)));

    if (themeMeta) themeMeta.setAttribute('content', cssRgb(c.bg));

    const stage = stageFor(current);
    nameEl.textContent = stage.name;
    valEl.textContent = `${Math.round(current)} / 100`;
    announce(stage);
    lever.setAttribute('aria-valuenow', String(Math.round(current)));
    lever.setAttribute('aria-valuetext', `${stage.long}, ${Math.round(current)} out of 100`);

    const pct = `${current}%`;
    handle.style.left = pct;
    fill.style.width = `calc(${pct} - ${current * 0.04}px)`;
  };

  const buildTicks = () => {
    const fragment = document.createDocumentFragment();
    for (let i = 0; i <= 20; i += 1) {
      const tick = document.createElement('span');
      tick.style.left = `${i * 5}%`;
      if (i % 5 === 0) tick.className = 'tick-major';
      fragment.appendChild(tick);
    }
    ticksBox.appendChild(fragment);
  };

  const valueFromClientX = (clientX) => {
    const rect = lever.getBoundingClientRect();
    if (rect.width === 0) return current;
    const ratio = (clientX - rect.left) / rect.width;
    return Math.min(1, Math.max(0, ratio)) * 100;
  };

  const endDrag = (event) => {
    if (!dragging) return;
    dragging = false;
    document.body.classList.remove('is-dragging');
    if (event && event.pointerId !== undefined && lever.hasPointerCapture &&
        lever.hasPointerCapture(event.pointerId)) {
      lever.releasePointerCapture(event.pointerId);
    }
  };

  lever.addEventListener('pointerdown', (event) => {
    if (event.button !== undefined && event.button !== 0) return;
    dragging = true;
    if (lever.setPointerCapture) {
      try { lever.setPointerCapture(event.pointerId); } catch (e) { /* pointer already released */ }
    }
    document.body.classList.add('is-dragging');
    apply(valueFromClientX(event.clientX));
    event.preventDefault();
  });

  lever.addEventListener('pointermove', (event) => {
    if (!dragging) return;
    apply(valueFromClientX(event.clientX));
  });

  lever.addEventListener('pointerup', endDrag);
  lever.addEventListener('pointercancel', endDrag);
  lever.addEventListener('lostpointercapture', () => {
    dragging = false;
    document.body.classList.remove('is-dragging');
  });

  lever.addEventListener('keydown', (event) => {
    const step = event.shiftKey ? 10 : 4;
    let next = current;
    switch (event.key) {
      case 'ArrowRight':
      case 'ArrowUp':
        next += step;
        break;
      case 'ArrowLeft':
      case 'ArrowDown':
        next -= step;
        break;
      case 'PageUp':
        next += 15;
        break;
      case 'PageDown':
        next -= 15;
        break;
      case 'Home':
        next = 0;
        break;
      case 'End':
        next = 100;
        break;
      default:
        return;
    }
    event.preventDefault();
    apply(next);
  });

  buildTicks();
  apply(current);
})();
