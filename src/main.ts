import '../index.css';
import {
  DOCUMENTO_OFICIAL,
  FORMAS_CONMEMORACION,
  JORNADAS,
  NIVELES_CRONOGRAMA,
  RECESOS,
} from './data/cronograma';
import {
  EFEMERIDES,
  MONTHS_INFO,
  NIVEL_FILTER_OPTIONS,
  isDiaSinClases,
  matchesIsoDate,
  type Efemeride,
  type FormaCode,
} from './data/efemerides';
import { CICLO, RES_NUMERO, fechaLarga, isoCiclo } from './data/ciclo';
import {
  buildPosterSvg,
  formaPixelIconSvg,
  mountHeroPixelBanner,
} from './components/pixelArt';

interface AppState {
  motionOn: boolean;
  savedIds: Set<string>;
  calMonth: number;
  calDay: number;
  calForma: 'ALL' | FormaCode;
  expQuery: string;
  expMonth: number; // 0 = todos
  expForma: 'ALL' | FormaCode;
  expNivel: string;
  expOnlySaved: boolean;
  expExpandedId: string | null;
  cronogramaId: string;
  posterEfId: string;
  posterAccent: string;
  posterNote: string;
  cleanup: (() => void)[];
}

const STORAGE_SAVED_KEY = `cge${CICLO.anio}.agenda`;
const STORAGE_MOTION_KEY = `cge${CICLO.anio}.motion`;

function loadSavedIds(): Set<string> {
  try {
    const raw = localStorage.getItem(STORAGE_SAVED_KEY) ?? localStorage.getItem(`cge${CICLO.anio - 1}.agenda`);
    if (!raw) return new Set();
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? new Set(parsed.filter((x) => typeof x === 'string')) : new Set();
  } catch {
    return new Set();
  }
}

function saveIds(set: Set<string>): void {
  try {
    localStorage.setItem(STORAGE_SAVED_KEY, JSON.stringify(Array.from(set)));
  } catch {
    // ignore storage errors
  }
}

function loadMotionPref(): boolean {
  try {
    const raw = localStorage.getItem(STORAGE_MOTION_KEY);
    if (raw === 'off') return false;
    if (raw === 'on') return true;
  } catch {
    // ignore
  }
  return !window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
}

function esc(str: string): string {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function highlightText(text: string, query: string): string {
  const q = query.trim();
  if (!q) return esc(text);
  const idx = text.toLowerCase().indexOf(q.toLowerCase());
  if (idx === -1) return esc(text);
  return (
    esc(text.slice(0, idx)) +
    '<mark>' +
    esc(text.slice(idx, idx + q.length)) +
    '</mark>' +
    esc(text.slice(idx + q.length))
  );
}

function getTodayCiclo(): {
  month: number;
  day: number;
  iso: string;
  realTodayIso: string;
  isInCycle: boolean;
} {
  const now = new Date();
  const y = now.getFullYear();
  const m = now.getMonth() + 1;
  const d = now.getDate();
  const pad = (n: number) => String(n).padStart(2, '0');
  const realIso = `${y}-${pad(m)}-${pad(d)}`;
  if (y === CICLO.anio && m >= 2 && m <= 12) {
    return { month: m, day: d, iso: realIso, realTodayIso: realIso, isInCycle: true };
  }
  if (y < CICLO.anio || (y === CICLO.anio && m === 1)) {
    return {
      month: 2,
      day: 1,
      iso: isoCiclo('02-01'),
      realTodayIso: realIso,
      isInCycle: false,
    };
  }
  return {
    month: 12,
    day: 22,
    iso: isoCiclo('12-22'),
    realTodayIso: realIso,
    isInCycle: false,
  };
}

const todayRef = getTodayCiclo();

const state: AppState = {
  motionOn: loadMotionPref(),
  savedIds: loadSavedIds(),
  calMonth: todayRef.month,
  calDay: todayRef.day,
  calForma: 'ALL',
  expQuery: '',
  expMonth: 0,
  expForma: 'ALL',
  expNivel: 'Todos',
  expOnlySaved: false,
  expExpandedId: null,
  cronogramaId: 'general',
  posterEfId: 'may-25-revolucion',
  posterAccent: '#1D64D8',
  posterNote: `Biblioteca Escolar · Ciclo Lectivo ${CICLO.anio}`,
  cleanup: [],
};

// Preseleccionar efeméride de hoy para el generador de cartelera si existe
const todayEf = EFEMERIDES.find((ef) => matchesIsoDate(ef, todayRef.iso));
if (todayEf) {
  state.posterEfId = todayEf.id;
}

function syncMotionClass(): void {
  document.documentElement.classList.toggle('motion-on', state.motionOn);
}

let toastTimer = 0;
function showToast(msg: string): void {
  const el = document.getElementById('toast-banner');
  if (!el) return;
  el.textContent = msg;
  el.classList.add('is-visible');
  window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => {
    el.classList.remove('is-visible');
  }, 2600);
}

function showTip(rect: DOMRect, text: string): void {
  const tip = document.getElementById('tip');
  if (!tip) return;
  tip.textContent = text;
  tip.classList.add('is-visible');
  const tw = tip.offsetWidth;
  const th = tip.offsetHeight;
  const left = Math.min(window.innerWidth - tw - 12, Math.max(12, rect.left + rect.width / 2 - tw / 2));
  const top = rect.top - th - 8 > 8 ? rect.top - th - 8 : rect.bottom + 8;
  tip.style.left = `${left}px`;
  tip.style.top = `${top}px`;
}

function hideTip(): void {
  const tip = document.getElementById('tip');
  if (tip) tip.classList.remove('is-visible');
}

function formaLabelText(ef: Efemeride): string {
  if (ef.formas.length === 0) return ef.formaRaw || 'Sin forma especificada';
  return ef.formaRaw;
}

function formaSwatchHtml(formas: FormaCode[]): string {
  if (formas.length === 0) return '<span class="swatch swatch-hito" aria-hidden="true"></span>';
  return formas
    .map((f) => `<span class="swatch swatch-${f.toLowerCase()}" aria-hidden="true"></span>`)
    .join('');
}

function formatClipboardText(ef: Efemeride): string {
  return [
    `EFEMÉRIDE CGE ${CICLO.anio} · ${ef.dateLabel.toUpperCase()}`,
    `Título: ${ef.title}`,
    `Descripción: ${ef.description}`,
    `Forma / Nivel: ${formaLabelText(ef)} · ${ef.nivel}`,
    `Decreto / Resolución: ${ef.normativa}`,
    `Fuente: Calendario Escolar ${CICLO.anio} · Resolución Nº ${RES_NUMERO} CGE (Entre Ríos)`,
  ].join('\n');
}

function downloadCsv(rows: Efemeride[]): void {
  const header = ['Fecha', 'Título', 'Descripción', 'Forma', 'Nivel / Modalidad', 'Decreto / Resolución'];
  const q = (val: string) => `"${String(val).replace(/"/g, '""')}"`;
  const lines = [
    header.map(q).join(','),
    ...rows.map((r) =>
      [r.dateLabel, r.title, r.description, formaLabelText(r), r.nivel, r.normativa].map(q).join(',')
    ),
  ];
  const csv = '\uFEFF' + lines.join('\r\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `efemerides-cge-${CICLO.anio}-res-${RES_NUMERO}.csv`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

// ============================================================
// VISTA 1: INICIO (#/)
// ============================================================
function renderHome(main: HTMLElement): void {
  document.title = `Efemérides CGE ${CICLO.anio} — Calendario Escolar Oficial (Res. ${CICLO.resolucion})`;

  const totalEf = EFEMERIDES.length;
  const totalF1 = EFEMERIDES.filter((e) => e.formas.includes('F1')).length;
  const totalF2 = EFEMERIDES.filter((e) => e.formas.includes('F2')).length;
  const totalF3 = EFEMERIDES.filter((e) => e.formas.includes('F3')).length;

  const todayList = EFEMERIDES.filter((e) => matchesIsoDate(e, todayRef.iso));
  const upcomingList = EFEMERIDES.filter(
    (e) => e.isoStart && e.isoStart > todayRef.iso && e.kind === 'dia'
  ).slice(0, 4);

  const monthObj = MONTHS_INFO.find((m) => m.num === todayRef.month) || MONTHS_INFO[0];
  const focusHeading = todayRef.isInCycle
    ? `EN FOCO · ${todayRef.day} DE ${monthObj.name.toUpperCase()} ${CICLO.anio}`
    : `EN FOCO · INICIO DEL CICLO ${CICLO.anio}`;

  main.innerHTML = `
    <section class="hero-sec" data-surface="sodium">
      <div class="container">
        <div class="hero-meta-strip t-micro">
          <span>PROVINCIA DE ENTRE RÍOS · CONSEJO GENERAL DE EDUCACIÓN</span>
          <span>RESOLUCIÓN Nº ${CICLO.resolucion} CGE · ${CICLO.expediente.toUpperCase()}</span>
        </div>

        <figure class="hero-canvas-wrap">
          <canvas class="hero-canvas" id="hero-pixel-canvas" aria-label="Cartel pixelado interactivo Efemérides CGE ${CICLO.anio}"></canvas>
          <figcaption class="hero-canvas-bar">
            <span class="t-micro" id="hero-pixel-caption">Calendario Escolar Oficial ${CICLO.anio} · Consejo General de Educación · Entre Ríos</span>
            <button type="button" class="btn-text t-micro" id="motion-toggle-btn" aria-pressed="${state.motionOn}">
              Animación: ${state.motionOn ? 'Activa' : 'Reducida'}
            </button>
          </figcaption>
        </figure>

        <div class="hero-split">
          <div class="hero-intro-col">
            <div>
              <h1 class="t-h1">Calendario Oficial de Efemérides Escolares ${CICLO.anio}</h1>
              <p class="t-body" style="margin-top: 16px;">
                Archivo completo del Capítulo XI y cronogramas por nivel de la <strong>Resolución Nº ${RES_NUMERO} CGE</strong>.
                Consultá fechas patrias, conmemoraciones provinciales, formas de realización (F1, F2, F3),
                alcance por modalidad y normativa vigente.
              </p>
            </div>
            <div class="hero-actions">
              <a class="btn-primary" href="#/calendario">Abrir calendario mensual</a>
              <a class="btn-outline" href="#/explorador">Explorar las ${totalEf} efemérides</a>
              <a class="btn-text" href="#/cartelera">Diseñar placa de cartelera →</a>
            </div>
          </div>

          <aside class="spotlight-box" aria-label="Efemérides en foco">
            <div class="spotlight-head">
              <span class="t-micro">${focusHeading}</span>
              <a class="btn-text t-micro" href="#/calendario" id="goto-today-cal">Ver día →</a>
            </div>

            <div class="spotlight-list">
              ${
                todayList.length > 0
                  ? todayList
                      .map(
                        (ef) => `
                  <article class="spotlight-item">
                    <div class="t-micro">${esc(ef.dateLabel)}</div>
                    <h2 class="t-lead" style="margin-top: 4px; font-size: 1.15rem;">${esc(ef.title)}</h2>
                    <p class="t-small" style="margin-top: 6px; font-weight: 400;">${esc(ef.description)}</p>
                    <div class="spotlight-meta t-micro">
                      ${formaSwatchHtml(ef.formas)}
                      <span>${esc(formaLabelText(ef))}</span>
                      <span aria-hidden="true">·</span>
                      <span>${esc(ef.nivel)}</span>
                      <span aria-hidden="true">·</span>
                      <span>${esc(ef.normativa)}</span>
                    </div>
                  </article>
                `
                      )
                      .join('')
                  : `
                  <article class="spotlight-item">
                    <p class="t-small">No hay efeméride de día fijo registrada el ${todayRef.day} de ${monthObj.name.toLowerCase()}.</p>
                  </article>
                `
              }
            </div>

            <div style="border-top: 1px solid rgba(10,10,10,0.18); padding-top: 12px;">
              <div class="t-micro t-muted" style="margin-bottom: 8px;">PRÓXIMAS FECHAS DEL CALENDARIO</div>
              <ul style="display: flex; flex-direction: column; gap: 6px;">
                ${upcomingList
                  .map(
                    (ef) => `
                  <li style="display:flex; justify-content:space-between; gap:10px; font-size:0.84rem;">
                    <span style="font-weight:600;">${esc(ef.title)}</span>
                    <span class="t-micro" style="white-space:nowrap;">${esc(ef.dateLabel)}</span>
                  </li>
                `
                  )
                  .join('')}
              </ul>
            </div>
          </aside>
        </div>

        <div class="kpi-strip" aria-label="Resumen del Calendario Escolar ${CICLO.anio}">
          <div class="kpi-cell">
            <div class="kpi-val">${totalEf}</div>
            <div class="kpi-label t-small">Efemérides y fechas oficiales (Feb–Dic)</div>
          </div>
          <div class="kpi-cell">
            <div class="kpi-val">${totalF1}</div>
            <div class="kpi-label t-small">Actos solemnes · Forma 1</div>
          </div>
          <div class="kpi-cell">
            <div class="kpi-val">${totalF2}</div>
            <div class="kpi-label t-small">Clases alusivas · Forma 2</div>
          </div>
          <div class="kpi-cell">
            <div class="kpi-val">${totalF3}</div>
            <div class="kpi-label t-small">Carteleras e iniciativas · Forma 3</div>
          </div>
        </div>
      </div>
    </section>

    <section class="sec" data-surface="ink">
      <div class="container">
        <div style="display:flex; flex-wrap:wrap; justify-content:space-between; align-items:flex-end; gap:16px;">
          <div>
            <p class="t-micro t-sodium">CAPÍTULO XI · MODALIDADES DE CONMEMORACIÓN</p>
            <h2 class="t-h2 t-paper" style="margin-top: 8px;">Tres formas oficiales en cada escuela</h2>
          </div>
          <a class="btn-text t-sodium" href="#/explorador">Filtrar por forma en el explorador →</a>
        </div>

        <div class="formas-grid">
          ${FORMAS_CONMEMORACION.map(
            (f) => `
            <button type="button" class="forma-card" data-jump-forma="${f.code}">
              <div class="forma-card-top">
                <div>
                  <div class="t-micro t-sodium">${f.code} · RESOLUCIÓN ${CICLO.resolucion}</div>
                  <h3 class="t-lead t-paper" style="margin-top: 6px;">${esc(f.name)}</h3>
                </div>
                ${formaPixelIconSvg(f.code)}
              </div>
              <p class="t-small" style="font-weight:400; color: rgba(255,255,255,0.88);">${esc(f.detail)}</p>
              <div class="t-micro t-sodium">Ver todas las fechas ${f.code} →</div>
            </button>
          `
          ).join('')}
        </div>
      </div>
    </section>

    <section class="sec" data-surface="paper">
      <div class="container">
        <div style="display:flex; flex-wrap:wrap; justify-content:space-between; align-items:flex-end; gap:16px;">
          <div>
            <p class="t-micro">MAPA DEL CICLO LECTIVO ${CICLO.anio}</p>
            <h2 class="t-h2" style="margin-top: 8px;">Matriz anual de efemérides y recesos</h2>
            <p class="t-body" style="margin-top: 8px;">
              Cada celda representa un día entre febrero y diciembre de ${CICLO.anio}. Pasá el cursor para consultar la fecha o hacé clic para abrirla en el calendario.
            </p>
          </div>
        </div>

        <figure class="matrix-wrap">
          <div class="matrix-scroll" id="annual-matrix-wrap"></div>
          <figcaption class="matrix-legend t-micro">
            <span class="legend-item"><span class="swatch swatch-f1"></span>Forma 1 · Acto solemne</span>
            <span class="legend-item"><span class="swatch swatch-f2"></span>Forma 2 · Clase alusiva</span>
            <span class="legend-item"><span class="swatch swatch-f3"></span>Forma 3 · Cartelera</span>
            <span class="legend-item"><span class="swatch swatch-receso"></span>Receso escolar (Invierno / Maestro / Estudiante)</span>
            <span class="legend-item"><span class="swatch swatch-hito"></span>Efeméride sin forma o hito de calendario</span>
          </figcaption>
        </figure>
      </div>
    </section>

    <section class="sec" data-surface="warm">
      <div class="container">
        <div style="display:flex; flex-wrap:wrap; justify-content:space-between; align-items:flex-end; gap:16px;">
          <div>
            <p class="t-micro">ÍNDICE MENSUAL ${CICLO.anio}</p>
            <h2 class="t-h2" style="margin-top: 8px;">Recorré el año mes por mes</h2>
          </div>
          <a class="btn-text" href="#/cronograma">Ver cronograma por niveles y modalidades →</a>
        </div>

        <div class="months-grid">
          ${MONTHS_INFO.map((m) => {
            const items = EFEMERIDES.filter((e) => e.month === m.num);
            const f1Count = items.filter((e) => e.formas.includes('F1')).length;
            const isCurr = todayRef.isInCycle && m.num === todayRef.month;
            return `
              <button type="button" class="month-tile${isCurr ? ' is-current' : ''}" data-open-month="${m.num}">
                <div class="month-tile-top">
                  <span class="t-micro">${m.short} · ${CICLO.anio}</span>
                  <span class="t-micro">${items.length} registros${f1Count > 0 ? ` · ${f1Count} F1` : ''}</span>
                </div>
                <div>
                  <h3 class="t-h2" style="font-size: 1.5rem;">${m.name}</h3>
                  <p class="t-small" style="margin-top: 8px; font-weight: 400; opacity: 0.88;">${esc(m.subtitle)}</p>
                </div>
              </button>
            `;
          }).join('')}
        </div>
      </div>
    </section>
  `;

  // Wire Hero Pixel Banner
  const canvas = document.getElementById('hero-pixel-canvas') as HTMLCanvasElement | null;
  const caption = document.getElementById('hero-pixel-caption');
  if (canvas) {
    const stopBanner = mountHeroPixelBanner(canvas, caption, () => state.motionOn);
    state.cleanup.push(stopBanner);
  }

  document.getElementById('motion-toggle-btn')?.addEventListener('click', (e) => {
    state.motionOn = !state.motionOn;
    try {
      localStorage.setItem(STORAGE_MOTION_KEY, state.motionOn ? 'on' : 'off');
    } catch {
      // ignore
    }
    syncMotionClass();
    const btn = e.currentTarget as HTMLButtonElement;
    btn.setAttribute('aria-pressed', String(state.motionOn));
    btn.textContent = `Animación: ${state.motionOn ? 'Activa' : 'Reducida'}`;
    renderHome(main);
  });

  document.getElementById('goto-today-cal')?.addEventListener('click', (e) => {
    e.preventDefault();
    state.calMonth = todayRef.month;
    state.calDay = todayRef.day;
    window.location.hash = '#/calendario';
  });

  main.querySelectorAll<HTMLButtonElement>('[data-jump-forma]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.expForma = btn.dataset.jumpForma as FormaCode;
      state.expMonth = 0;
      window.location.hash = '#/explorador';
    });
  });

  main.querySelectorAll<HTMLButtonElement>('[data-open-month]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.calMonth = Number(btn.dataset.openMonth);
      state.calDay = 1;
      window.location.hash = '#/calendario';
    });
  });

  renderAnnualMatrix(document.getElementById('annual-matrix-wrap'));
}

function renderAnnualMatrix(container: HTMLElement | null): void {
  if (!container) return;

  const cellSize = 14;
  const gap = 3;
  const step = cellSize + gap;
  const labelW = 46;
  const vbW = labelW + 31 * step + 4;
  const vbH = MONTHS_INFO.length * step + 22;

  const pad = (n: number) => String(n).padStart(2, '0');
  let svgInner = '';

  // Day numbers header
  for (let d = 1; d <= 31; d++) {
    if (d === 1 || d % 5 === 0 || d === 31) {
      svgInner += `<text x="${labelW + (d - 1) * step + cellSize / 2}" y="11" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="9" fill="#4A4A4A">${d}</text>`;
    }
  }

  MONTHS_INFO.forEach((m, rowIdx) => {
    const y = 18 + rowIdx * step;
    svgInner += `<text x="0" y="${y + 10.5}" font-family="JetBrains Mono, monospace" font-size="10" font-weight="600" fill="#0A0A0A">${m.short}</text>`;

    for (let d = 1; d <= m.days; d++) {
      const isoStr = isoCiclo(`${pad(m.num)}-${pad(d)}`);
      const items = EFEMERIDES.filter((e) => matchesIsoDate(e, isoStr));
      const receso = isDiaSinClases(isoStr);

      let fill = '#F2EFEA';
      if (receso) fill = '#E5484D';
      else if (items.some((e) => e.formas.includes('F1'))) fill = '#1D64D8';
      else if (items.some((e) => e.formas.includes('F2'))) fill = '#22986B';
      else if (items.some((e) => e.formas.includes('F3'))) fill = '#A98BF7';
      else if (items.length > 0) fill = '#F3ACF0';

      const x = labelW + (d - 1) * step;
      const summary =
        items.length > 0
          ? `${d} ${m.name}: ${items.map((x) => x.title).slice(0, 2).join(' · ')}${items.length > 2 ? ` (+${items.length - 2})` : ''}`
          : receso
          ? `${d} ${m.name}: Receso escolar`
          : `${d} ${m.name}: Sin efeméride fija`;

      svgInner += `<rect class="matrix-cell" data-m="${m.num}" data-d="${d}" data-tip="${esc(summary)}" x="${x}" y="${y}" width="${cellSize}" height="${cellSize}" fill="${fill}" stroke="#0A0A0A" stroke-width="0.6"/>`;
    }
  });

  container.innerHTML = `<svg class="matrix-svg" viewBox="0 0 ${vbW} ${vbH}" shape-rendering="crispEdges" role="img" aria-label="Matriz anual de efemérides CGE ${CICLO.anio}">${svgInner}</svg>`;

  const svg = container.querySelector('svg');
  if (!svg) return;

  svg.addEventListener('pointermove', (e) => {
    const rect = (e.target as Element).closest('rect[data-tip]') as SVGRectElement | null;
    if (!rect) {
      hideTip();
      return;
    }
    showTip(rect.getBoundingClientRect(), rect.dataset.tip || '');
  });
  svg.addEventListener('pointerleave', hideTip);
  svg.addEventListener('click', (e) => {
    const rect = (e.target as Element).closest('rect[data-m]') as SVGRectElement | null;
    if (!rect) return;
    hideTip();
    state.calMonth = Number(rect.dataset.m);
    state.calDay = Number(rect.dataset.d);
    window.location.hash = '#/calendario';
  });
}

// ============================================================
// VISTA 2: CALENDARIO MENSUAL (#/calendario)
// ============================================================
function renderCalendario(main: HTMLElement): void {
  document.title = `Calendario Mensual ${CICLO.anio} — Efemérides CGE`;
  const mInfo = MONTHS_INFO.find((m) => m.num === state.calMonth) || MONTHS_INFO[0];
  if (state.calDay > mInfo.days) state.calDay = mInfo.days;

  const pad = (n: number) => String(n).padStart(2, '0');
  const selectedIso = isoCiclo(`${pad(mInfo.num)}-${pad(state.calDay)}`);

  const monthItems = EFEMERIDES.filter((e) => {
    if (e.month !== mInfo.num && e.endMonth !== mInfo.num) return false;
    if (state.calForma !== 'ALL' && !e.formas.includes(state.calForma)) return false;
    return true;
  });

  const campaigns = monthItems.filter((e) => e.kind === 'mes' || (e.kind === 'semana' && !e.isoStart));
  const selectedDayItems = monthItems.filter((e) => matchesIsoDate(e, selectedIso));

  const weekdays = ['LUN', 'MAR', 'MIÉ', 'JUE', 'VIE', 'SÁB', 'DOM'];
  let dayCellsHtml = '';

  for (let i = 0; i < mInfo.firstWeekday; i++) {
    dayCellsHtml += `<div class="cal-day is-empty" aria-hidden="true"></div>`;
  }

  for (let d = 1; d <= mInfo.days; d++) {
    const isoStr = isoCiclo(`${pad(mInfo.num)}-${pad(d)}`);
    const dayOfWeek = (mInfo.firstWeekday + d - 1) % 7;
    const isWeekend = dayOfWeek >= 5;
    const receso = isDiaSinClases(isoStr);
    const isSelected = d === state.calDay;
    const isToday = isoStr === todayRef.realTodayIso;

    const dayEfs = monthItems.filter((e) => matchesIsoDate(e, isoStr));
    const firstTitle = dayEfs[0]?.title || (receso ? 'Receso escolar' : '');

    const bars = dayEfs
      .slice(0, 4)
      .map((e) => {
        const f = e.formas[0] || 'none';
        return `<span class="cal-bar cal-bar-${f}"></span>`;
      })
      .join('');

    const cls = [
      'cal-day',
      isWeekend ? 'is-weekend' : '',
      receso ? 'is-receso' : '',
      isSelected ? 'is-selected' : '',
      isToday ? 'is-today' : '',
    ]
      .filter(Boolean)
      .join(' ');

    dayCellsHtml += `
      <button type="button" class="${cls}" data-select-day="${d}" aria-label="${d} de ${mInfo.name}, ${dayEfs.length} efemérides">
        <div class="cal-day-top">
          <span class="cal-day-num">${pad(d)}</span>
          ${dayEfs.length > 0 ? `<span class="t-micro">${dayEfs.length}</span>` : ''}
        </div>
        <div class="cal-day-markers">
          ${firstTitle ? `<div class="cal-day-title">${esc(firstTitle)}</div>` : ''}
          ${bars ? `<div class="cal-day-bars">${bars}</div>` : ''}
        </div>
      </button>
    `;
  }

  const totalCells = mInfo.firstWeekday + mInfo.days;
  const trailing = (7 - (totalCells % 7)) % 7;
  for (let i = 0; i < trailing; i++) {
    dayCellsHtml += `<div class="cal-day is-empty" aria-hidden="true"></div>`;
  }

  const isSelectedReceso = isDiaSinClases(selectedIso);

  main.innerHTML = `
    <section class="sub-sec" data-surface="sodium">
      <div class="container">
        <p class="t-micro">CALENDARIO MENSUAL · CICLO LECTIVO ${CICLO.anio}</p>
        <h1 class="t-h1" style="margin-top: 6px;">Efemérides por mes y día</h1>

        <div class="cal-toolbar">
          <div>
            <div class="t-micro t-muted" style="margin-bottom: 6px;">MES DEL CICLO LECTIVO (FEB–DIC ${CICLO.anio})</div>
            <div class="cal-month-strip">
              ${MONTHS_INFO.map(
                (m) => `
                <button type="button" class="filter-btn" data-cal-month="${m.num}" aria-pressed="${m.num === mInfo.num}">
                  ${m.short}
                </button>
              `
              ).join('')}
            </div>
          </div>

          <div style="display:flex; flex-wrap:wrap; justify-content:space-between; align-items:center; gap:12px;">
            <div class="filter-bar" role="group" aria-label="Filtrar por forma">
              <button type="button" class="filter-btn" data-cal-forma="ALL" aria-pressed="${state.calForma === 'ALL'}">Todas las formas</button>
              <button type="button" class="filter-btn" data-cal-forma="F1" data-forma="F1" aria-pressed="${state.calForma === 'F1'}">F1 · Acto solemne</button>
              <button type="button" class="filter-btn" data-cal-forma="F2" data-forma="F2" aria-pressed="${state.calForma === 'F2'}">F2 · Clase alusiva</button>
              <button type="button" class="filter-btn" data-cal-forma="F3" data-forma="F3" aria-pressed="${state.calForma === 'F3'}">F3 · Cartelera</button>
            </div>
            <button type="button" class="btn-text t-micro" id="cal-jump-today">${
              todayRef.isInCycle ? `Ir a hoy (${todayRef.day}/${todayRef.month})` : 'Ir al inicio de clases (01/03)'
            }</button>
          </div>
        </div>

        <div class="cal-layout">
          <div>
            <div class="cal-grid-wrap">
              <div class="cal-head-bar">
                <button type="button" class="btn-outline" style="min-height:34px; padding:4px 10px;" id="cal-prev-month" ${mInfo.num <= 2 ? 'disabled' : ''}>← Ant.</button>
                <div style="text-align:center;">
                  <div class="font-display" style="font-size:1.35rem; font-weight:700;">${mInfo.name} ${CICLO.anio}</div>
                  <div class="t-micro">${monthItems.length} conmemoraciones en el mes</div>
                </div>
                <button type="button" class="btn-outline" style="min-height:34px; padding:4px 10px;" id="cal-next-month" ${mInfo.num >= 12 ? 'disabled' : ''}>Sig. →</button>
              </div>
              <div class="cal-weekdays t-micro">
                ${weekdays.map((w) => `<div class="cal-weekday">${w}</div>`).join('')}
              </div>
              <div class="cal-days">
                ${dayCellsHtml}
              </div>
            </div>

            ${
              campaigns.length > 0
                ? `
              <div class="month-campaigns">
                <div class="t-micro" style="margin-bottom: 6px;">INICIATIVAS DE MES COMPLETO / SEMANA EN ${mInfo.name.toUpperCase()}</div>
                ${campaigns
                  .map(
                    (c) => `
                  <div class="campaign-row">
                    <div style="font-weight:700;">${esc(c.title)}</div>
                    <div class="t-small" style="font-weight:400;">${esc(c.description)}</div>
                    <div class="ef-meta-line t-micro">
                      ${formaSwatchHtml(c.formas)}
                      <span>${esc(c.dateLabel)}</span>
                      <span>·</span>
                      <span>${esc(formaLabelText(c))}</span>
                      <span>·</span>
                      <span>${esc(c.nivel)}</span>
                      <span>·</span>
                      <span>${esc(c.normativa)}</span>
                    </div>
                  </div>
                `
                  )
                  .join('')}
              </div>
            `
                : ''
            }
          </div>

          <aside class="detail-panel" aria-live="polite">
            <div class="detail-panel-head">
              <div>
                <div class="t-micro">${selectedIso} · ${mInfo.name.toUpperCase()}</div>
                <h2 class="t-h2" style="margin-top:4px; font-size:1.65rem;">${state.calDay} de ${mInfo.name}</h2>
              </div>
              ${isSelectedReceso ? `<span class="t-micro" style="background:var(--coral); color:#fff; padding:4px 8px;">RECESO ESCOLAR</span>` : ''}
            </div>

            ${
              selectedDayItems.length > 0
                ? selectedDayItems
                    .map((ef) => {
                      const isSaved = state.savedIds.has(ef.id);
                      return `
                    <article class="efemeride-card">
                      <div class="ef-meta-line t-micro">
                        ${formaSwatchHtml(ef.formas)}
                        <span>${esc(ef.dateLabel)}</span>
                        <span>·</span>
                        <span>${esc(formaLabelText(ef))}</span>
                      </div>
                      <h3 class="t-lead" style="margin-top:6px; font-size:1.2rem;">${esc(ef.title)}</h3>
                      <p class="t-small" style="margin-top:8px; font-weight:400;">${esc(ef.description)}</p>
                      <dl style="margin-top:10px; display:grid; gap:6px; font-size:0.84rem;">
                        <div>
                          <span class="t-micro t-muted">NIVEL / MODALIDAD: </span>
                          <span>${esc(ef.nivel)}</span>
                        </div>
                        <div>
                          <span class="t-micro t-muted">DECRETO / RESOLUCIÓN: </span>
                          <span style="font-weight:600;">${esc(ef.normativa)}</span>
                        </div>
                      </dl>
                      <div class="ef-actions">
                        <button type="button" class="filter-btn" data-toggle-save="${ef.id}" aria-pressed="${isSaved}">
                          ${isSaved ? 'En mi agenda ✓' : '+ Agendar'}
                        </button>
                        <button type="button" class="btn-text t-micro" data-copy-ef="${ef.id}">Copiar ficha</button>
                        <button type="button" class="btn-text t-micro" data-poster-ef="${ef.id}">Crear placa →</button>
                      </div>
                    </article>
                  `;
                    })
                    .join('')
                : `
                <div style="padding-block: 24px;">
                  <p class="t-body">No hay efeméride de fecha fija para el ${state.calDay} de ${mInfo.name.toLowerCase()}.</p>
                  <p class="t-small t-muted" style="margin-top:8px; font-weight:400;">
                    Revisá las iniciativas mensuales del bloque izquierdo o seleccioná otro día con barra de color en la grilla.
                  </p>
                </div>
              `
            }

            <div style="margin-top:16px; padding-top:12px; border-top:1px solid rgba(10,10,10,0.16); display:flex; justify-content:space-between; align-items:center;">
              <span class="t-micro t-muted">Agenda guardada: ${state.savedIds.size}</span>
              <button type="button" class="btn-text t-micro" id="print-day-btn">Imprimir ficha</button>
            </div>
          </aside>
        </div>
      </div>
    </section>
  `;

  main.querySelectorAll<HTMLButtonElement>('[data-cal-month]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.calMonth = Number(btn.dataset.calMonth);
      state.calDay = 1;
      renderCalendario(main);
    });
  });

  main.querySelectorAll<HTMLButtonElement>('[data-cal-forma]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.calForma = btn.dataset.calForma as 'ALL' | FormaCode;
      renderCalendario(main);
    });
  });

  main.querySelectorAll<HTMLButtonElement>('[data-select-day]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.calDay = Number(btn.dataset.selectDay);
      renderCalendario(main);
    });
  });

  document.getElementById('cal-prev-month')?.addEventListener('click', () => {
    if (state.calMonth > 2) {
      state.calMonth--;
      state.calDay = 1;
      renderCalendario(main);
    }
  });

  document.getElementById('cal-next-month')?.addEventListener('click', () => {
    if (state.calMonth < 12) {
      state.calMonth++;
      state.calDay = 1;
      renderCalendario(main);
    }
  });

  document.getElementById('cal-jump-today')?.addEventListener('click', () => {
    state.calMonth = todayRef.isInCycle ? todayRef.month : 3;
    state.calDay = todayRef.isInCycle ? todayRef.day : 1;
    renderCalendario(main);
  });

  document.getElementById('print-day-btn')?.addEventListener('click', () => window.print());

  wireEfActions(main, () => renderCalendario(main));
}

// ============================================================
// VISTA 3: EXPLORADOR COMPLETO (#/explorador)
// ============================================================
function getFilteredEfemerides(): Efemeride[] {
  const q = state.expQuery.trim().toLowerCase();
  return EFEMERIDES.filter((e) => {
    if (state.expMonth !== 0 && e.month !== state.expMonth) return false;
    if (state.expForma !== 'ALL' && !e.formas.includes(state.expForma)) return false;
    if (state.expNivel !== 'Todos' && !e.nivelTags.includes(state.expNivel)) return false;
    if (state.expOnlySaved && !state.savedIds.has(e.id)) return false;
    if (q) {
      const hay = `${e.dateLabel} ${e.title} ${e.description} ${e.nivel} ${e.normativa} ${e.formaRaw}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });
}

function renderExplorador(main: HTMLElement): void {
  document.title = `Explorador de Efemérides ${CICLO.anio} — Res. ${CICLO.resolucion} CGE`;
  const filtered = getFilteredEfemerides();

  main.innerHTML = `
    <section class="sub-sec" data-surface="paper">
      <div class="container">
        <div style="display:flex; flex-wrap:wrap; justify-content:space-between; align-items:flex-end; gap:16px;">
          <div>
            <p class="t-micro">CAPÍTULO XI · ÍNDICE COMPLETO DE CONMEMORACIONES</p>
            <h1 class="t-h1" style="margin-top:6px;">Explorador de Efemérides CGE</h1>
          </div>
          <div style="display:flex; gap:10px; flex-wrap:wrap;">
            <button type="button" class="btn-outline" id="export-csv-btn">Exportar vista (.CSV)</button>
          </div>
        </div>

        <div class="explorer-controls">
          <div class="search-row">
            <div class="field-group">
              <label for="exp-search" class="t-micro">BUSCAR POR TÍTULO, DESCRIPCIÓN O NORMATIVA</label>
              <input id="exp-search" type="search" class="text-input" placeholder="Ej: Malvinas, Urquiza, Ley 26.150, ESI, Chamamé..." value="${esc(state.expQuery)}" />
            </div>

            <div class="field-group">
              <label for="exp-month-sel" class="t-micro">MES</label>
              <select id="exp-month-sel" class="select-input">
                <option value="0"${state.expMonth === 0 ? ' selected' : ''}>Todos los meses (Feb–Dic)</option>
                ${MONTHS_INFO.map((m) => `<option value="${m.num}"${state.expMonth === m.num ? ' selected' : ''}>${m.name}</option>`).join('')}
              </select>
            </div>

            <div class="field-group">
              <label for="exp-nivel-sel" class="t-micro">NIVEL / MODALIDAD</label>
              <select id="exp-nivel-sel" class="select-input">
                ${NIVEL_FILTER_OPTIONS.map((n) => `<option value="${esc(n)}"${state.expNivel === n ? ' selected' : ''}>${esc(n)}</option>`).join('')}
              </select>
            </div>

            <button type="button" class="filter-btn" id="exp-reset-btn" style="height:42px;">Limpiar filtros</button>
          </div>

          <div style="display:flex; flex-wrap:wrap; justify-content:space-between; align-items:center; gap:12px;">
            <div class="filter-bar" role="group" aria-label="Filtrar por forma">
              <button type="button" class="filter-btn" data-exp-forma="ALL" aria-pressed="${state.expForma === 'ALL'}">Todas</button>
              <button type="button" class="filter-btn" data-exp-forma="F1" data-forma="F1" aria-pressed="${state.expForma === 'F1'}">F1 · Acto solemne</button>
              <button type="button" class="filter-btn" data-exp-forma="F2" data-forma="F2" aria-pressed="${state.expForma === 'F2'}">F2 · Clase alusiva</button>
              <button type="button" class="filter-btn" data-exp-forma="F3" data-forma="F3" aria-pressed="${state.expForma === 'F3'}">F3 · Cartelera</button>
              <button type="button" class="filter-btn" id="exp-saved-toggle" aria-pressed="${state.expOnlySaved}">
                Mi Agenda (${state.savedIds.size})
              </button>
            </div>
            <div class="t-micro" aria-live="polite">${filtered.length} de ${EFEMERIDES.length} efemérides</div>
          </div>
        </div>

        <div id="explorer-table-wrap"></div>
      </div>
    </section>
  `;

  renderExplorerTable(filtered);

  const searchInput = document.getElementById('exp-search') as HTMLInputElement;
  searchInput?.addEventListener('input', () => {
    state.expQuery = searchInput.value;
    renderExplorerTable(getFilteredEfemerides());
  });

  const monthSel = document.getElementById('exp-month-sel') as HTMLSelectElement;
  monthSel?.addEventListener('change', () => {
    state.expMonth = Number(monthSel.value);
    renderExplorador(main);
  });

  const nivelSel = document.getElementById('exp-nivel-sel') as HTMLSelectElement;
  nivelSel?.addEventListener('change', () => {
    state.expNivel = nivelSel.value;
    renderExplorador(main);
  });

  main.querySelectorAll<HTMLButtonElement>('[data-exp-forma]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.expForma = btn.dataset.expForma as 'ALL' | FormaCode;
      renderExplorador(main);
    });
  });

  document.getElementById('exp-saved-toggle')?.addEventListener('click', () => {
    state.expOnlySaved = !state.expOnlySaved;
    renderExplorador(main);
  });

  document.getElementById('exp-reset-btn')?.addEventListener('click', () => {
    state.expQuery = '';
    state.expMonth = 0;
    state.expForma = 'ALL';
    state.expNivel = 'Todos';
    state.expOnlySaved = false;
    state.expExpandedId = null;
    renderExplorador(main);
  });

  document.getElementById('export-csv-btn')?.addEventListener('click', () => {
    const currentRows = getFilteredEfemerides();
    downloadCsv(currentRows);
    showToast(`CSV exportado con ${currentRows.length} efemérides.`);
  });
}

function renderExplorerTable(rows: Efemeride[]): void {
  const wrap = document.getElementById('explorer-table-wrap');
  if (!wrap) return;

  if (rows.length === 0) {
    wrap.innerHTML = `
      <div style="border:2px solid var(--ink); padding:40px 24px; margin-top:24px; background:var(--paper-warm);">
        <h2 class="t-lead">Sin resultados con estos filtros</h2>
        <p class="t-small" style="margin-top:8px; font-weight:400;">Probá ampliando el mes, la forma de conmemoración o el término de búsqueda.</p>
      </div>
    `;
    return;
  }

  const tbodyHtml = rows
    .map((ef) => {
      const expanded = state.expExpandedId === ef.id;
      const saved = state.savedIds.has(ef.id);
      return `
      <tr class="ef-row" data-ef-row="${ef.id}" tabindex="0" aria-expanded="${expanded}">
        <td data-label="Fecha" class="t-micro" style="white-space:nowrap;">${highlightText(ef.dateLabel, state.expQuery)}</td>
        <td data-label="Título y descripción">
          <div style="font-weight:700;">${highlightText(ef.title, state.expQuery)}</div>
          <div class="t-small t-muted" style="font-weight:400; margin-top:3px;">${highlightText(ef.description, state.expQuery)}</div>
        </td>
        <td data-label="Forma / Nivel">
          <div style="display:flex; align-items:center; gap:6px; font-weight:600;" class="t-micro">
            ${formaSwatchHtml(ef.formas)}
            <span>${esc(formaLabelText(ef))}</span>
          </div>
          <div class="t-small t-muted" style="font-weight:400; margin-top:3px;">${esc(ef.nivel)}</div>
        </td>
        <td data-label="Decreto / Resolución" class="t-micro">${highlightText(ef.normativa, state.expQuery)}</td>
        <td data-label="Agenda" style="white-space:nowrap;">
          <button type="button" class="filter-btn" data-toggle-save="${ef.id}" aria-pressed="${saved}" style="min-height:32px; padding:4px 10px;">
            ${saved ? '✓ Guardada' : '+ Agendar'}
          </button>
        </td>
      </tr>
      ${
        expanded
          ? `
        <tr class="ef-expand-row">
          <td colspan="5">
            <dl class="ef-detail-dl">
              <div>
                <dt>FECHA Y ALCANCE</dt>
                <dd>${esc(ef.dateLabel)} · ${esc(ef.nivel)}</dd>
              </div>
              <div>
                <dt>FORMA DE CONMEMORACIÓN</dt>
                <dd>${esc(formaLabelText(ef))}</dd>
              </div>
              <div>
                <dt>DECRETO / RESOLUCIÓN / LEY</dt>
                <dd>${esc(ef.normativa)}</dd>
              </div>
            </dl>
            <div class="ef-actions" style="margin-top:14px;">
              <button type="button" class="btn-text t-micro" data-copy-ef="${ef.id}">Copiar ficha completa</button>
              <button type="button" class="btn-text t-micro" data-poster-ef="${ef.id}">Diseñar placa de cartelera →</button>
              ${
                ef.isoStart
                  ? `<button type="button" class="btn-text t-micro" data-open-iso="${ef.isoStart}">Ver en calendario mensual →</button>`
                  : ''
              }
            </div>
          </td>
        </tr>
      `
          : ''
      }
    `;
    })
    .join('');

  wrap.innerHTML = `
    <table class="data-table responsive-table">
      <thead>
        <tr>
          <th>Fecha</th>
          <th>Efeméride y descripción</th>
          <th>Forma / Nivel</th>
          <th>Decreto / Resolución</th>
          <th>Acción</th>
        </tr>
      </thead>
      <tbody>${tbodyHtml}</tbody>
    </table>
  `;

  wrap.querySelectorAll<HTMLTableRowElement>('[data-ef-row]').forEach((tr) => {
    const toggle = (e: Event) => {
      if ((e.target as HTMLElement).closest('button')) return;
      const id = tr.dataset.efRow || null;
      state.expExpandedId = state.expExpandedId === id ? null : id;
      renderExplorerTable(getFilteredEfemerides());
    };
    tr.addEventListener('click', toggle);
    tr.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        toggle(e);
      }
    });
  });

  wireEfActions(wrap, () => renderExplorerTable(getFilteredEfemerides()));
}

// ============================================================
// VISTA 4: CRONOGRAMA POR NIVELES (#/cronograma)
// ============================================================
function renderCronograma(main: HTMLElement): void {
  document.title = `Cronograma por Niveles y Modalidades ${CICLO.anio} — Res. ${CICLO.resolucion} CGE`;
  const active = NIVELES_CRONOGRAMA.find((n) => n.id === state.cronogramaId) || NIVELES_CRONOGRAMA[0];

  main.innerHTML = `
    <section class="sub-sec" data-surface="warm">
      <div class="container">
        <p class="t-micro">CAPÍTULOS I AL X · ORGANIZACIÓN DEL CICLO LECTIVO ${CICLO.anio}</p>
        <h1 class="t-h1" style="margin-top:6px;">Cronograma por Niveles y Modalidades</h1>

        <div class="cronograma-layout">
          <nav class="nivel-menu" aria-label="Niveles y modalidades">
            ${NIVELES_CRONOGRAMA.map(
              (n) => `
              <button type="button" class="nivel-btn" data-nivel-id="${n.id}" aria-pressed="${n.id === active.id}">
                <span>${esc(n.nombre)}</span>
                <span class="t-micro">${esc(n.capitulo)}</span>
              </button>
            `
            ).join('')}
          </nav>

          <div>
            <article class="nivel-card">
              <div class="t-micro t-muted">${esc(active.capitulo)} · RESOLUCIÓN Nº ${CICLO.resolucion} CGE</div>
              <h2 class="t-h2" style="margin-top:4px;">${esc(active.nombre)}</h2>
              <p class="t-body" style="margin-top:10px;">${esc(active.resumen)}</p>

              <div class="periodos-grid">
                ${active.periodos
                  .map(
                    (p) => `
                  <div class="periodo-box">
                    <div class="t-micro t-muted">${esc(p.label)}</div>
                    <div style="font-weight:700; margin-top:4px;" class="tnum">${esc(p.rango)}</div>
                  </div>
                `
                  )
                  .join('')}
              </div>

              <div class="hitos-list">
                <div class="t-micro" style="padding-top:12px; margin-bottom:6px;">HITOS Y FECHAS ESPECÍFICAS ${CICLO.anio}</div>
                ${active.hitos
                  .map(
                    (h) => `
                  <div class="hito-row">
                    <div class="t-micro" style="font-weight:700;">${esc(h.fecha)}</div>
                    <div>
                      <div>${esc(h.actividad)}</div>
                      ${h.normativa ? `<div class="t-micro t-muted" style="margin-top:2px;">Normativa: ${esc(h.normativa)}</div>` : ''}
                    </div>
                  </div>
                `
                  )
                  .join('')}
              </div>
            </article>
          </div>
        </div>
      </div>
    </section>

    <section class="sec" data-surface="paper">
      <div class="container">
        <div class="grid-12" style="row-gap:32px;">
          <div class="col-span-6">
            <p class="t-micro">CAPÍTULO I · JORNADAS DE EDUCACIÓN ${CICLO.anio}</p>
            <h2 class="t-h2" style="margin-top:6px;">Jornadas Regionales, Institucionales y de Áreas</h2>
            <div class="hitos-list" style="margin-top:16px;">
              ${JORNADAS.map(
                (j) => `
                <div class="hito-row">
                  <div class="t-micro" style="font-weight:700;">${esc(j.fecha)}</div>
                  <div class="t-small" style="font-weight:400;">${esc(j.actividad)}</div>
                </div>
              `
              ).join('')}
            </div>
          </div>

          <div class="col-span-6">
            <p class="t-micro">ART. 3 · RECESOS ESCOLARES Y ASUETOS</p>
            <h2 class="t-h2" style="margin-top:6px;">Recesos Escolares ${CICLO.anio}</h2>
            <div class="hitos-list" style="margin-top:16px;">
              ${RECESOS.map(
                (r) => `
                <div class="hito-row">
                  <div class="t-micro" style="font-weight:700;">${esc(r.rango)}</div>
                  <div>
                    <div style="font-weight:700;">${esc(r.nombre)}</div>
                    <div class="t-small t-muted" style="font-weight:400;">${esc(r.nota)}</div>
                  </div>
                </div>
              `
              ).join('')}
            </div>
          </div>
        </div>
      </div>
    </section>
  `;

  main.querySelectorAll<HTMLButtonElement>('[data-nivel-id]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.cronogramaId = btn.dataset.nivelId || 'general';
      renderCronograma(main);
    });
  });
}

// ============================================================
// VISTA 5: DISEÑADOR DE CARTELERA (#/cartelera)
// ============================================================
function renderCartelera(main: HTMLElement): void {
  document.title = `Diseñador de Cartelera CGE ${CICLO.anio} — Res. ${CICLO.resolucion}`;
  const ef = EFEMERIDES.find((e) => e.id === state.posterEfId) || EFEMERIDES[0];

  const accents = [
    { label: 'Azul Acto (F1)', hex: '#1D64D8' },
    { label: 'Verde Aula (F2)', hex: '#22986B' },
    { label: 'Lavanda (F3)', hex: '#7C5CE6' },
    { label: 'Coral CGE', hex: '#E5484D' },
    { label: 'Rosa Sodio', hex: '#C4459B' },
  ];

  main.innerHTML = `
    <section class="sub-sec" data-surface="ink">
      <div class="container">
        <p class="t-micro t-sodium">FORMA 3 · RECURSO PARA CARTELERAS Y PANTALLAS ESCOLARES</p>
        <h1 class="t-h1 t-paper" style="margin-top:6px;">Generador de Placa de Efeméride</h1>
        <p class="t-body" style="margin-top:10px; color:rgba(255,255,255,0.86);">
          Elegí cualquier conmemoración oficial de la Resolución Nº ${CICLO.resolucion} CGE, personalizá el pie institucional de tu escuela o biblioteca y descargala en SVG vectorial lista para imprimir o compartir.
        </p>

        <div class="cartelera-layout">
          <div style="display:flex; flex-direction:column; gap:20px;">
            <div class="field-group">
              <label for="poster-ef-select" class="t-micro t-sodium">1. SELECCIONAR EFEMÉRIDE</label>
              <select id="poster-ef-select" class="select-input">
                ${EFEMERIDES.map(
                  (item) =>
                    `<option value="${item.id}"${item.id === ef.id ? ' selected' : ''}>${esc(item.dateLabel)} — ${esc(item.title)}</option>`
                ).join('')}
              </select>
            </div>

            <div>
              <div class="t-micro t-sodium" style="margin-bottom:8px;">2. COLOR DE BANDA PRINCIPAL</div>
              <div class="filter-bar">
                ${accents
                  .map(
                    (a) => `
                  <button type="button" class="filter-btn" data-poster-accent="${a.hex}" aria-pressed="${state.posterAccent === a.hex}" style="border-color: var(--sodium); color: ${state.posterAccent === a.hex ? '#0A0A0A' : '#FFFFFF'}; background: ${state.posterAccent === a.hex ? 'var(--sodium)' : 'transparent'};">
                    <span class="swatch" style="background:${a.hex};"></span>
                    ${esc(a.label)}
                  </button>
                `
                  )
                  .join('')}
              </div>
            </div>

            <div class="field-group">
              <label for="poster-note-input" class="t-micro t-sodium">3. PIE INSTITUCIONAL / ESCUELA / BIBLIOTECA</label>
              <input id="poster-note-input" type="text" maxlength="52" class="text-input" value="${esc(state.posterNote)}" placeholder="Ej: Biblioteca Escolar Mariano Moreno · Turno Mañana" />
            </div>

            <div style="display:flex; flex-wrap:wrap; gap:12px;">
              <button type="button" class="btn-primary" id="poster-download-btn">Descargar placa (.SVG)</button>
              <button type="button" class="btn-outline" style="color:var(--sodium); border-color:var(--sodium);" id="poster-copy-btn">Copiar texto de ficha</button>
            </div>

            <div style="border-top:1px solid rgba(243,172,240,0.3); padding-top:16px;">
              <div class="t-micro t-sodium">DATOS COMPLETOS DE LA EFEMÉRIDE</div>
              <div style="margin-top:8px; color:rgba(255,255,255,0.9); display:grid; gap:6px;" class="t-small">
                <div><strong>Fecha:</strong> ${esc(ef.dateLabel)}</div>
                <div><strong>Forma / Nivel:</strong> ${esc(formaLabelText(ef))} · ${esc(ef.nivel)}</div>
                <div><strong>Decreto / Resolución:</strong> ${esc(ef.normativa)}</div>
              </div>
            </div>
          </div>

          <div>
            <div class="t-micro t-sodium" style="margin-bottom:8px;">VISTA PREVIA DE CARTELERA</div>
            <svg id="poster-preview-svg" class="poster-preview-svg" viewBox="0 0 400 560" role="img" aria-label="Vista previa de placa escolar"></svg>
          </div>
        </div>
      </div>
    </section>
  `;

  const updateSvg = () => {
    const currentEf = EFEMERIDES.find((e) => e.id === state.posterEfId) || EFEMERIDES[0];
    const svg = document.getElementById('poster-preview-svg');
    if (svg) svg.innerHTML = buildPosterSvg(currentEf, state.posterAccent, state.posterNote);
  };

  updateSvg();

  const sel = document.getElementById('poster-ef-select') as HTMLSelectElement;
  sel?.addEventListener('change', () => {
    state.posterEfId = sel.value;
    renderCartelera(main);
  });

  main.querySelectorAll<HTMLButtonElement>('[data-poster-accent]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.posterAccent = btn.dataset.posterAccent || '#1D64D8';
      renderCartelera(main);
    });
  });

  const noteInput = document.getElementById('poster-note-input') as HTMLInputElement;
  noteInput?.addEventListener('input', () => {
    state.posterNote = noteInput.value;
    updateSvg();
  });

  document.getElementById('poster-download-btn')?.addEventListener('click', () => {
    const svg = document.getElementById('poster-preview-svg');
    if (!svg) return;
    const clone = svg.cloneNode(true) as SVGElement;
    clone.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
    clone.setAttribute('width', '800');
    clone.setAttribute('height', '1120');
    const xml = `<?xml version="1.0" encoding="UTF-8"?>\n` + new XMLSerializer().serializeToString(clone);
    const blob = new Blob([xml], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `cartelera-cge-${state.posterEfId}.svg`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    showToast('Placa descargada en SVG.');
  });

  document.getElementById('poster-copy-btn')?.addEventListener('click', async () => {
    const currentEf = EFEMERIDES.find((e) => e.id === state.posterEfId) || EFEMERIDES[0];
    try {
      await navigator.clipboard.writeText(formatClipboardText(currentEf));
      showToast('Ficha copiada al portapapeles.');
    } catch {
      showToast('No se pudo copiar automáticamente.');
    }
  });
}

// ============================================================
// HELPERS & ROUTER
// ============================================================
function wireEfActions(container: HTMLElement, onRefresh: () => void): void {
  container.querySelectorAll<HTMLButtonElement>('[data-toggle-save]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.dataset.toggleSave;
      if (!id) return;
      if (state.savedIds.has(id)) {
        state.savedIds.delete(id);
        showToast('Quitada de Mi Agenda.');
      } else {
        state.savedIds.add(id);
        showToast('Guardada en Mi Agenda escolar.');
      }
      saveIds(state.savedIds);
      onRefresh();
    });
  });

  container.querySelectorAll<HTMLButtonElement>('[data-copy-ef]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const ef = EFEMERIDES.find((e) => e.id === btn.dataset.copyEf);
      if (!ef) return;
      try {
        await navigator.clipboard.writeText(formatClipboardText(ef));
        showToast('Ficha copiada para cartelera o acta.');
      } catch {
        showToast('No se pudo acceder al portapapeles.');
      }
    });
  });

  container.querySelectorAll<HTMLButtonElement>('[data-poster-ef]').forEach((btn) => {
    btn.addEventListener('click', () => {
      if (btn.dataset.posterEf) {
        state.posterEfId = btn.dataset.posterEf;
        window.location.hash = '#/cartelera';
      }
    });
  });

  container.querySelectorAll<HTMLButtonElement>('[data-open-iso]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const iso = btn.dataset.openIso || '';
      const parts = iso.split('-');
      if (parts.length === 3) {
        state.calMonth = Number(parts[1]);
        state.calDay = Number(parts[2]);
        window.location.hash = '#/calendario';
      }
    });
  });
}

function updateChrome(routeKey: string): void {
  const header = document.getElementById('site-header');
  const surface = routeKey === 'cartelera' ? 'ink' : routeKey === 'explorador' ? 'paper' : 'sodium';
  if (header) header.setAttribute('data-surface', surface);

  const mapHref: Record<string, string> = {
    home: '#/',
    calendario: '#/calendario',
    explorador: '#/explorador',
    cronograma: '#/cronograma',
    cartelera: '#/cartelera',
  };
  const currentHref = mapHref[routeKey] || '#/';

  document.querySelectorAll<HTMLAnchorElement>('#header-nav a, #menu-nav a').forEach((a) => {
    if (a.getAttribute('href') === currentHref) a.setAttribute('aria-current', 'page');
    else a.removeAttribute('aria-current');
  });
}

function parseHash(): string {
  const clean = (window.location.hash || '#/').replace(/^#\/?/, '').split('/')[0];
  if (clean === 'calendario' || clean === 'explorador' || clean === 'cronograma' || clean === 'cartelera') {
    return clean;
  }
  return 'home';
}

function mountRoute(): void {
  while (state.cleanup.length > 0) {
    const fn = state.cleanup.pop();
    try {
      fn?.();
    } catch {
      // ignore
    }
  }
  hideTip();

  const main = document.getElementById('main');
  if (!main) return;
  const routeKey = parseHash();

  if (routeKey === 'calendario') renderCalendario(main);
  else if (routeKey === 'explorador') renderExplorador(main);
  else if (routeKey === 'cronograma') renderCronograma(main);
  else if (routeKey === 'cartelera') renderCartelera(main);
  else renderHome(main);

  updateChrome(routeKey);
  window.scrollTo(0, 0);
}

function initChrome(): void {
  const menuOverlay = document.getElementById('menu-overlay');
  const openBtn = document.getElementById('menu-open-btn');
  const closeBtn = document.getElementById('menu-close-btn');

  const closeMenu = () => {
    menuOverlay?.classList.remove('is-open');
    document.documentElement.classList.remove('menu-open');
    openBtn?.setAttribute('aria-expanded', 'false');
  };

  openBtn?.addEventListener('click', () => {
    menuOverlay?.classList.add('is-open');
    document.documentElement.classList.add('menu-open');
    openBtn.setAttribute('aria-expanded', 'true');
  });

  closeBtn?.addEventListener('click', closeMenu);
  menuOverlay?.querySelectorAll('a').forEach((a) => a.addEventListener('click', closeMenu));

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && menuOverlay?.classList.contains('is-open')) {
      closeMenu();
    }
  });

  // Footer institucional
  const footer = document.getElementById('site-footer');
  if (footer) {
    footer.innerHTML = `
      <div class="container">
        <div class="footer-grid">
          <div>
            <div class="brand-wordmark" style="color:var(--sodium);">Efemérides CGE ${CICLO.anio}</div>
            <p class="t-small" style="margin-top:10px; color:rgba(255,255,255,0.82); font-weight:400;">
              ${esc(DOCUMENTO_OFICIAL.organismo)}<br/>
              ${esc(DOCUMENTO_OFICIAL.resolucion)} (${esc(DOCUMENTO_OFICIAL.fechaEmision)}) · ${esc(DOCUMENTO_OFICIAL.expediente)}
            </p>
          </div>
          <div>
            <div class="t-micro t-sodium" style="margin-bottom:8px;">SECCIONES</div>
            <ul style="display:flex; flex-direction:column; gap:6px;" class="t-small">
              <li><a class="btn-text" href="#/">Inicio</a></li>
              <li><a class="btn-text" href="#/calendario">Calendario mensual</a></li>
              <li><a class="btn-text" href="#/explorador">Explorador completo</a></li>
              <li><a class="btn-text" href="#/cronograma">Niveles y modalidades</a></li>
              <li><a class="btn-text" href="#/cartelera">Diseñador de cartelera</a></li>
            </ul>
          </div>
          <div>
            <div class="t-micro t-sodium" style="margin-bottom:8px;">DOCUMENTACIÓN OFICIAL</div>
            <p class="t-small" style="color:rgba(255,255,255,0.78); font-weight:400;">
              ${esc(DOCUMENTO_OFICIAL.marcoLegal)}
            </p>
            <div style="margin-top:12px;">
              <a class="btn-text t-sodium t-micro" href="${DOCUMENTO_OFICIAL.pdfPath}" target="_blank" rel="noopener">Abrir PDF oficial (Res. ${RES_NUMERO} CGE) ↗</a>
            </div>
          </div>
        </div>
        <div class="footer-bottom t-micro">
          <span>Ciclo Lectivo ${CICLO.anio} · ${fechaLarga(CICLO.inicioClases)} al ${fechaLarga(CICLO.finClases)}</span>
          <span>Datos oficiales extraídos del Anexo de la Res. Nº ${CICLO.resolucion} CGE</span>
        </div>
      </div>
    `;
  }
}

document.addEventListener('DOMContentLoaded', () => {
  syncMotionClass();
  initChrome();
  mountRoute();
  window.addEventListener('hashchange', mountRoute);
});
