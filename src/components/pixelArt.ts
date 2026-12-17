import { CICLO } from '../data/ciclo';
import { EFEMERIDES, type Efemeride } from '../data/efemerides';

const GLYPHS: Record<string, string[]> = {
  A: ['01110', '10001', '10001', '11111', '10001', '10001', '10001'],
  B: ['11110', '10001', '10001', '11110', '10001', '10001', '11110'],
  C: ['01111', '10000', '10000', '10000', '10000', '10000', '01111'],
  D: ['11110', '10001', '10001', '10001', '10001', '10001', '11110'],
  E: ['11111', '10000', '10000', '11110', '10000', '10000', '11111'],
  F: ['11111', '10000', '10000', '11110', '10000', '10000', '10000'],
  G: ['01111', '10000', '10000', '10111', '10001', '10001', '01110'],
  H: ['10001', '10001', '10001', '11111', '10001', '10001', '10001'],
  I: ['11111', '00100', '00100', '00100', '00100', '00100', '11111'],
  J: ['00111', '00010', '00010', '00010', '10010', '10010', '01100'],
  K: ['10001', '10010', '10100', '11000', '10100', '10010', '10001'],
  L: ['10000', '10000', '10000', '10000', '10000', '10000', '11111'],
  M: ['10001', '11011', '10101', '10101', '10001', '10001', '10001'],
  N: ['10001', '11001', '10101', '10011', '10001', '10001', '10001'],
  O: ['01110', '10001', '10001', '10001', '10001', '10001', '01110'],
  P: ['11110', '10001', '10001', '11110', '10000', '10000', '10000'],
  Q: ['01110', '10001', '10001', '10001', '10101', '10010', '01101'],
  R: ['11110', '10001', '10001', '11110', '10100', '10010', '10001'],
  S: ['01111', '10000', '10000', '01110', '00001', '00001', '11110'],
  T: ['11111', '00100', '00100', '00100', '00100', '00100', '00100'],
  U: ['10001', '10001', '10001', '10001', '10001', '10001', '01110'],
  V: ['10001', '10001', '10001', '10001', '10001', '01010', '00100'],
  W: ['10001', '10001', '10001', '10101', '10101', '11011', '10001'],
  X: ['10001', '10001', '01010', '00100', '01010', '10001', '10001'],
  Y: ['10001', '10001', '01010', '00100', '00100', '00100', '00100'],
  Z: ['11111', '00001', '00010', '00100', '01000', '10000', '11111'],
  '0': ['01110', '10011', '10101', '10101', '11001', '10001', '01110'],
  '1': ['00100', '01100', '00100', '00100', '00100', '00100', '01110'],
  '2': ['01110', '10001', '00001', '00110', '01000', '10000', '11111'],
  '3': ['11110', '00001', '00001', '01110', '00001', '00001', '11110'],
  '4': ['00010', '00110', '01010', '10010', '11111', '00010', '00010'],
  '5': ['11111', '10000', '11110', '00001', '00001', '10001', '01110'],
  '6': ['01110', '10000', '10000', '11110', '10001', '10001', '01110'],
  '7': ['11111', '00001', '00010', '00100', '01000', '01000', '01000'],
  '8': ['01110', '10001', '10001', '01110', '10001', '10001', '01110'],
  '9': ['01110', '10001', '10001', '01111', '00001', '00001', '01110'],
  '/': ['00001', '00010', '00010', '00100', '01000', '01000', '10000'],
  '.': ['00000', '00000', '00000', '00000', '00000', '01100', '01100'],
  '-': ['00000', '00000', '00000', '11111', '00000', '00000', '00000'],
  ' ': ['0000', '0000', '0000', '0000', '0000', '0000', '0000'],
};

function normalizeGlyphText(str: string): string {
  return str
    .toUpperCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
}

export function layoutPixelLines(lines: string[]): {
  cols: number;
  rows: number;
  cells: { x: number; y: number }[];
} {
  const cells: { x: number; y: number }[] = [];
  const lineWidths: number[] = [];

  for (const raw of lines) {
    const clean = normalizeGlyphText(raw);
    let w = 0;
    for (let i = 0; i < clean.length; i++) {
      const g = GLYPHS[clean[i]] || GLYPHS[' '];
      w += g[0].length + (i < clean.length - 1 ? 1 : 0);
    }
    lineWidths.push(w);
  }

  const maxW = Math.max(1, ...lineWidths);
  const rowStride = 9;

  lines.forEach((raw, li) => {
    const clean = normalizeGlyphText(raw);
    const padX = Math.floor((maxW - lineWidths[li]) / 2);
    let cursorX = padX;
    const baseY = li * rowStride;
    for (let i = 0; i < clean.length; i++) {
      const g = GLYPHS[clean[i]] || GLYPHS[' '];
      for (let r = 0; r < g.length; r++) {
        for (let c = 0; c < g[r].length; c++) {
          if (g[r][c] === '1') {
            cells.push({ x: cursorX + c, y: baseY + r });
          }
        }
      }
      cursorX += g[0].length + 1;
    }
  });

  return {
    cols: maxW,
    rows: lines.length * 7 + Math.max(0, lines.length - 1) * 2,
    cells,
  };
}

const HERO_SLIDES = [
  {
    desktop: ['EFEMERIDES CGE'],
    mobile: ['EFEMERIDES', `CGE ${CICLO.anio}`],
    caption: `Calendario Escolar Oficial ${CICLO.anio} · Consejo General de Educación · Entre Ríos (clic para alternar)`,
  },
  {
    desktop: [`ENTRE RIOS ${CICLO.anio}`],
    mobile: ['ENTRE RIOS', String(CICLO.anio)],
    caption: `${EFEMERIDES.length} conmemoraciones, actos solemnes, clases alusivas y carteleras · Ciclo Lectivo ${CICLO.anio}`,
  },
  {
    desktop: ['RES. 2242/26'],
    mobile: ['RES.', '2242/26'],
    caption: 'Aprobado el 03 de diciembre de 2026 · Expediente Grabado Nº 3505178',
  },
];

const ACCENT_PALETTE = ['#1D64D8', '#D873B3', '#22986B', '#A98BF7', '#E5484D'];

export function mountHeroPixelBanner(
  canvas: HTMLCanvasElement,
  captionEl: HTMLElement | null,
  motionEnabled: () => boolean
): () => void {
  const ctx = canvas.getContext('2d');
  if (!ctx) return () => {};

  let slideIdx = 0;
  let cssW = 0;
  let cssH = 0;
  let dpr = 1;
  let rafId = 0;
  let holdTimer = 0;
  let resizeTimer = 0;
  let pointerX = -9999;
  let pointerY = -9999;
  let isMobile = window.innerWidth < 768;

  interface Particle {
    sx: number;
    sy: number;
    tx: number;
    ty: number;
    x: number;
    y: number;
    ox: number;
    oy: number;
    delay: number;
    color: string;
  }

  let particles: Particle[] = [];
  let layoutCols = 80;
  let layoutRows = 9;
  let animStart = performance.now();
  const MORPH_MS = 900;

  function sizeCanvas(): void {
    const rect = canvas.getBoundingClientRect();
    cssW = rect.width;
    cssH = rect.height;
    isMobile = window.innerWidth < 768;
    if (cssW <= 0 || cssH <= 0) return;
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(cssW * dpr);
    canvas.height = Math.round(cssH * dpr);
    ctx!.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function buildSlide(idx: number, instant: boolean): void {
    const slide = HERO_SLIDES[idx];
    const lines = isMobile ? slide.mobile : slide.desktop;
    const layout = layoutPixelLines(lines);
    layoutCols = layout.cols + 4;
    layoutRows = layout.rows + 2;

    if (captionEl) captionEl.textContent = slide.caption;

    const prev = particles;
    const next: Particle[] = [];
    const targetCells = layout.cells;

    for (let i = 0; i < targetCells.length; i++) {
      const tc = targetCells[i];
      const tx = tc.x + 2;
      const ty = tc.y + 1;
      const old = prev[i % Math.max(1, prev.length)];
      const sx = instant || !old ? tx : old.x;
      const sy = instant || !old ? ty : old.y;
      next.push({
        sx,
        sy,
        tx,
        ty,
        x: instant ? tx : sx,
        y: instant ? ty : sy,
        ox: 0,
        oy: 0,
        delay: (i % 13) * 18,
        color: '#0A0A0A',
      });
    }
    particles = next;
    animStart = performance.now();
  }

  function drawFrame(now: number): void {
    if (cssW <= 0 || cssH <= 0) return;
    ctx!.fillStyle = '#F3ACF0';
    ctx!.fillRect(0, 0, cssW, cssH);

    // Subtle background pixel grid lines
    const cell = Math.min(cssW / layoutCols, cssH / layoutRows);
    const ox = (cssW - layoutCols * cell) / 2;
    const oy = (cssH - layoutRows * cell) / 2;

    const elapsed = now - animStart;
    const motion = motionEnabled();

    for (let i = 0; i < particles.length; i++) {
      const p = particles[i];
      if (!motion) {
        p.x = p.tx;
        p.y = p.ty;
        p.ox = 0;
        p.oy = 0;
      } else {
        const tRaw = Math.max(0, Math.min(1, (elapsed - p.delay) / MORPH_MS));
        const ease = 1 - Math.pow(1 - tRaw, 3);
        p.x = p.sx + (p.tx - p.sx) * ease;
        p.y = p.sy + (p.ty - p.sy) * ease;

        // Interactive pointer ripple
        const px = ox + p.x * cell + cell / 2;
        const py = oy + p.y * cell + cell / 2;
        const dx = px - pointerX;
        const dy = py - pointerY;
        const dist = Math.hypot(dx, dy);
        if (dist < 64 && dist > 0.1) {
          const force = (1 - dist / 64) * 0.85;
          p.ox += ((dx / dist) * force - p.ox) * 0.25;
          p.oy += ((dy / dist) * force - p.oy) * 0.25;
          p.color = ACCENT_PALETTE[i % ACCENT_PALETTE.length];
        } else {
          p.ox *= 0.85;
          p.oy *= 0.85;
          p.color = '#0A0A0A';
        }
      }

      const rx = Math.round(ox + (p.x + p.ox) * cell);
      const ry = Math.round(oy + (p.y + p.oy) * cell);
      const rw = Math.max(2, Math.ceil(cell * 0.88));
      ctx!.fillStyle = p.color;
      ctx!.fillRect(rx, ry, rw, rw);
    }

    if (motion) {
      rafId = window.requestAnimationFrame(drawFrame);
    }
  }

  function scheduleCycle(): void {
    window.clearTimeout(holdTimer);
    if (!motionEnabled()) return;
    holdTimer = window.setTimeout(() => {
      slideIdx = (slideIdx + 1) % HERO_SLIDES.length;
      buildSlide(slideIdx, false);
      scheduleCycle();
    }, 5200);
  }

  const onClick = () => {
    slideIdx = (slideIdx + 1) % HERO_SLIDES.length;
    buildSlide(slideIdx, !motionEnabled());
    if (!motionEnabled()) {
      drawFrame(performance.now());
    } else {
      scheduleCycle();
    }
  };

  const onMove = (e: PointerEvent) => {
    const r = canvas.getBoundingClientRect();
    pointerX = e.clientX - r.left;
    pointerY = e.clientY - r.top;
  };

  const onLeave = () => {
    pointerX = -9999;
    pointerY = -9999;
  };

  canvas.addEventListener('click', onClick);
  canvas.addEventListener('pointermove', onMove, { passive: true });
  canvas.addEventListener('pointerleave', onLeave);

  const ro = new ResizeObserver(() => {
    window.clearTimeout(resizeTimer);
    resizeTimer = window.setTimeout(() => {
      const wasMobile = isMobile;
      sizeCanvas();
      if (wasMobile !== isMobile) {
        buildSlide(slideIdx, true);
      }
      drawFrame(performance.now());
    }, 120);
  });
  ro.observe(canvas);

  sizeCanvas();
  buildSlide(0, !motionEnabled());
  drawFrame(performance.now());
  scheduleCycle();

  return () => {
    window.cancelAnimationFrame(rafId);
    window.clearTimeout(holdTimer);
    window.clearTimeout(resizeTimer);
    ro.disconnect();
    canvas.removeEventListener('click', onClick);
    canvas.removeEventListener('pointermove', onMove);
    canvas.removeEventListener('pointerleave', onLeave);
  };
}

export function formaPixelIconSvg(code: 'F1' | 'F2' | 'F3'): string {
  const grids: Record<'F1' | 'F2' | 'F3', { color: string; bg: string; rows: string[] }> = {
    F1: {
      bg: '#1D64D8',
      color: '#FFFFFF',
      rows: [
        '01111110',
        '01000010',
        '01011010',
        '01111110',
        '01000000',
        '01000000',
        '01000000',
        '11100000',
      ],
    },
    F2: {
      bg: '#22986B',
      color: '#FFFFFF',
      rows: [
        '00000000',
        '01100110',
        '01111110',
        '01011010',
        '01011010',
        '01111110',
        '01100110',
        '00000000',
      ],
    },
    F3: {
      bg: '#A98BF7',
      color: '#0A0A0A',
      rows: [
        '11111111',
        '10000001',
        '10111101',
        '10100101',
        '10111101',
        '10000001',
        '10110101',
        '11111111',
      ],
    },
  };

  const g = grids[code];
  let rects = `<rect x="0" y="0" width="8" height="8" fill="${g.bg}"/>`;
  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 8; c++) {
      if (g.rows[r][c] === '1') {
        rects += `<rect x="${c}" y="${r}" width="1" height="1" fill="${g.color}"/>`;
      }
    }
  }
  return `<svg class="forma-pixel-badge" viewBox="0 0 8 8" shape-rendering="crispEdges" aria-hidden="true">${rects}</svg>`;
}

export function buildPosterSvg(ef: Efemeride, accentHex: string, extraNote: string): string {
  const esc = (s: string) =>
    s
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');

  // Word-wrap title cleanly inside SVG
  const words = ef.title.split(/\s+/);
  const lines: string[] = [];
  let current = '';
  for (const w of words) {
    if ((current + ' ' + w).trim().length > 22) {
      if (current) lines.push(current);
      current = w;
    } else {
      current = (current + ' ' + w).trim();
    }
  }
  if (current) lines.push(current);

  const visibleLines = lines.slice(0, 6);
  const titleSvg = visibleLines
    .map(
      (ln, idx) =>
        `<text x="24" y="${152 + idx * 32}" font-family="Bricolage Grotesque, Plus Jakarta Sans, sans-serif" font-size="26" font-weight="700" fill="#0A0A0A">${esc(ln)}</text>`
    )
    .join('');

  // Wrap description
  const descWords = ef.description.split(/\s+/);
  const descLines: string[] = [];
  let dCur = '';
  for (const w of descWords) {
    if ((dCur + ' ' + w).trim().length > 44) {
      if (dCur) descLines.push(dCur);
      dCur = w;
    } else {
      dCur = (dCur + ' ' + w).trim();
    }
  }
  if (dCur) descLines.push(dCur);
  const descStartY = 152 + visibleLines.length * 32 + 22;
  const descSvg = descLines
    .slice(0, 5)
    .map(
      (ln, idx) =>
        `<text x="24" y="${descStartY + idx * 20}" font-family="Plus Jakarta Sans, sans-serif" font-size="13.5" font-weight="400" fill="#2A2A2A">${esc(ln)}</text>`
    )
    .join('');

  // Pixel border strip
  const stripColors = ['#0A0A0A', accentHex, '#F3ACF0', '#1D64D8', '#22986B', '#A98BF7'];
  let stripRects = '';
  for (let row = 0; row < 2; row++) {
    for (let col = 0; col < 16; col++) {
      const fill = stripColors[(col + row * 2) % stripColors.length];
      stripRects += `<rect x="${col * 25}" y="${512 + row * 18}" width="25" height="18" fill="${fill}"/>`;
    }
  }

  const formaText = ef.formaRaw || 'Conmemoración escolar';

  return `
    <rect x="0" y="0" width="400" height="560" fill="#FFFFFF"/>
    <rect x="0" y="0" width="400" height="56" fill="#0A0A0A"/>
    <text x="24" y="34" font-family="JetBrains Mono, monospace" font-size="13" font-weight="600" fill="#F3ACF0">CGE ENTRE RÍOS · RES. 2242/26</text>
    <rect x="24" y="76" width="352" height="34" fill="${accentHex}"/>
    <text x="34" y="98" font-family="JetBrains Mono, monospace" font-size="14" font-weight="700" fill="#FFFFFF">${esc(ef.dateLabel.toUpperCase())}</text>
    ${titleSvg}
    ${descSvg}
    <line x1="24" y1="414" x2="376" y2="414" stroke="#0A0A0A" stroke-width="1"/>
    <text x="24" y="436" font-family="JetBrains Mono, monospace" font-size="11.5" font-weight="600" fill="#0A0A0A">FORMA / NIVEL: ${esc(formaText)} · ${esc(ef.nivel.slice(0, 34))}</text>
    <text x="24" y="458" font-family="JetBrains Mono, monospace" font-size="11" font-weight="500" fill="#4A4A4A">NORMATIVA: ${esc(ef.normativa.slice(0, 48))}</text>
    ${extraNote ? `<text x="24" y="486" font-family="Plus Jakarta Sans, sans-serif" font-size="12" font-weight="600" fill="#1D64D8">${esc(extraNote.slice(0, 52))}</text>` : ''}
    ${stripRects}
  `;
}
