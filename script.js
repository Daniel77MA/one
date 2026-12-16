(() => {
  const root = document.documentElement;
  const dial = document.getElementById('roast-dial');
  const svg = dial.querySelector('svg');
  const ticksGroup = document.getElementById('dial-ticks');
  const progress = document.getElementById('dial-progress');
  const handle = document.getElementById('dial-handle');
  const nameEl = document.getElementById('roast-name');
  const valEl = document.getElementById('roast-val');
  const descEl = document.getElementById('roast-desc');
  const beanRotate = document.getElementById('bean-rotate');
  const themeMeta = document.querySelector('meta[name="theme-color"]');

  const NS = 'http://www.w3.org/2000/svg';
  const CX = 160;
  const CY = 160;
  const R = 122;
  const START = 135;
  const SWEEP = 270;
  const ARC = 750;
  const INK = [23, 19, 14];
  const PAPER = [244, 239, 230];

  const STOPS = [
    {
      t: 0,
      bg: '#f4efe6',
      surface: '#17130e',
      rule: '#d5cab7',
      accent: '#c8501b',
      bean: '#bd8c56',
      crease: '#8f6437',
      hi: '#e2c190'
    },
    {
      t: 0.12,
      bg: '#f4efe6',
      surface: '#17130e',
      rule: '#d5cab7',
      accent: '#c8501b',
      bean: '#c79660',
      crease: '#936a3b',
      hi: '#e5c696'
    },
    {
      t: 0.3,
      bg: '#e9d8bd',
      surface: '#17130e',
      rule: '#c9b593',
      accent: '#c8501b',
      bean: '#b57e47',
      crease: '#80552c',
      hi: '#d6a970'
    },
    {
      t: 0.45,
      bg: '#5f3a22',
      surface: '#1a140e',
      rule: '#6b503b',
      accent: '#d46024',
      bean: '#7a4623',
      crease: '#4a2811',
      hi: '#a3643a'
    },
    {
      t: 0.7,
      bg: '#2e2118',
      surface: '#1f1811',
      rule: '#493b2d',
      accent: '#de6c2e',
      bean: '#4b2c19',
      crease: '#27150b',
      hi: '#77492a'
    },
    {
      t: 1,
      bg: '#17130e',
      surface: '#241c14',
      rule: '#3a3026',
      accent: '#e2703a',
      bean: '#2e1c12',
      crease: '#150c07',
      hi: '#5a3a22'
    }
  ];

  const WATCHED = ['bg', 'surface', 'rule', 'accent', 'bean', 'crease', 'hi'];

  const STAGES = [
    {
      limit: 34,
      name: 'Jasny',
      long: 'Jasny wypał',
      desc: 'Kwiaty, cytrusy i biała herbata. Kwasowość jest tu pierwsza, słodycz zaraz za nią.'
    },
    {
      limit: 67,
      name: 'Średni',
      long: 'Średni wypał',
      desc: 'Karmel, mleczna czekolada i orzechy. Wypał, po który sięgamy najczęściej.'
    },
    {
      limit: 101,
      name: 'Ciemny',
      long: 'Ciemny wypał',
      desc: 'Gorzka czekolada, melasa i dym. Dobrze znosi mleko i nie potrzebuje cukru.'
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
    const hi = Math.max(l1, l2);
    const lo = Math.min(l1, l2);
    return (hi + 0.05) / (lo + 0.05);
  };

  const readable = (preferred, fg, bg, min = 4.5) => {
    let lo = 0;
    let hi = 1;
    let out = fg;
    for (let i = 0; i < 12; i += 1) {
      const k = (lo + hi) / 2;
      const candidate = mixRgb(preferred, fg, k);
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

  const apply = (raw) => {
    current = Math.min(100, Math.max(0, raw));
    const t = current / 100;
    const c = sample(t);
    const dark = luminance(c.bg) < 0.2;
    const fg = dark ? PAPER : INK;

    root.style.setProperty('--bg', cssRgb(c.bg));
    root.style.setProperty('--fg', cssRgb(fg));
    root.style.setProperty('--surface', cssRgb(c.surface));
    root.style.setProperty('--rule', cssRgb(c.rule));
    root.style.setProperty('--accent', cssRgb(c.accent));
    root.style.setProperty(
      '--accent-display',
      cssRgb(readable(c.accent, fg, c.bg, 3))
    );
    root.style.setProperty(
      '--muted',
      cssRgb(readable(mixRgb(fg, c.bg, 0.28), fg, c.bg, 4.5))
    );
    root.style.setProperty(
      '--accent-text',
      cssRgb(readable(mixRgb(c.accent, fg, dark ? 0.2 : 0.38), fg, c.bg, 4.6))
    );
    root.style.setProperty('--bean', cssRgb(c.bean));
    root.style.setProperty('--bean-crease', cssRgb(c.crease));
    root.style.setProperty('--bean-hi', cssRgb(c.hi));

    if (themeMeta) themeMeta.setAttribute('content', cssRgb(c.bg));

    const stage = stageFor(current);
    nameEl.textContent = stage.name;
    valEl.textContent = `${Math.round(current)} / 100`;
    descEl.textContent = stage.desc;
    dial.setAttribute('aria-valuenow', String(Math.round(current)));
    dial.setAttribute('aria-valuetext', `${stage.long}, ${Math.round(current)} z 100`);

    progress.style.strokeDashoffset = String(ARC * (1 - t));

    const angle = ((START + SWEEP * t) * Math.PI) / 180;
    const hx = CX + R * Math.cos(angle);
    const hy = CY + R * Math.sin(angle);
    handle.setAttribute('transform', `translate(${hx.toFixed(2)} ${hy.toFixed(2)})`);

    if (beanRotate) {
      beanRotate.setAttribute('transform', `rotate(${(t * 42 - 16).toFixed(1)} 80 100)`);
    }
  };

  const buildTicks = () => {
    const fragment = document.createDocumentFragment();
    for (let i = 0; i <= 30; i += 1) {
      const t = i / 30;
      const angle = ((START + SWEEP * t) * Math.PI) / 180;
      const major = i % 10 === 0;
      const r1 = 143;
      const r2 = major ? 156 : 150;
      const line = document.createElementNS(NS, 'line');
      line.setAttribute('x1', (CX + r1 * Math.cos(angle)).toFixed(2));
      line.setAttribute('y1', (CY + r1 * Math.sin(angle)).toFixed(2));
      line.setAttribute('x2', (CX + r2 * Math.cos(angle)).toFixed(2));
      line.setAttribute('y2', (CY + r2 * Math.sin(angle)).toFixed(2));
      line.setAttribute('class', major ? 'tick tick-major' : 'tick');
      fragment.appendChild(line);
    }
    ticksGroup.appendChild(fragment);
  };

  const pointerPoint = (event) => {
    const rect = svg.getBoundingClientRect();
    return {
      x: ((event.clientX - rect.left) / rect.width) * 320,
      y: ((event.clientY - rect.top) / rect.height) * 320
    };
  };

  const valueFromPoint = (point) => {
    const deg = (Math.atan2(point.y - CY, point.x - CX) * 180) / Math.PI;
    const rel = (deg - START + 360) % 360;
    if (rel <= SWEEP) return (rel / SWEEP) * 100;
    return rel < SWEEP + 45 ? 100 : 0;
  };

  const valueFromPointer = (event) => valueFromPoint(pointerPoint(event));

  const endDrag = (event) => {
    if (!dragging) return;
    dragging = false;
    document.body.classList.remove('is-dragging');
    if (event && dial.hasPointerCapture(event.pointerId)) {
      dial.releasePointerCapture(event.pointerId);
    }
  };

  dial.addEventListener('pointerdown', (event) => {
    if (event.button !== undefined && event.button !== 0) return;
    const point = pointerPoint(event);
    if (Math.hypot(point.x - CX, point.y - CY) < 36) return;
    dragging = true;
    dial.setPointerCapture(event.pointerId);
    document.body.classList.add('is-dragging');
    apply(valueFromPointer(event));
    event.preventDefault();
  });

  dial.addEventListener('pointermove', (event) => {
    if (dragging) apply(valueFromPointer(event));
  });

  dial.addEventListener('pointerup', endDrag);
  dial.addEventListener('pointercancel', endDrag);
  dial.addEventListener('lostpointercapture', () => {
    dragging = false;
    document.body.classList.remove('is-dragging');
  });

  dial.addEventListener('keydown', (event) => {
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
