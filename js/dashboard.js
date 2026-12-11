// ─── Dashboard de progreso ────────────────────────────────────────────────────
// Lee state.progress (cargado desde DynamoDB por loadProgress en api.js) y dibuja KPIs, tendencia y dominios.
// Filtros: nivel (state.progressFilter) y dominio (state.progressDomain).

const TREND_MAX_POINTS = 20;

function scoreClass(p) { return p >= PASS_SCORE ? 'good' : p >= 50 ? 'mid' : 'low'; }

function avgScore(arr) {
  return arr.length ? Math.round(arr.reduce((a, s) => a + s.score, 0) / arr.length) : 0;
}

function fmtDate(iso) {
  const d = new Date(iso);
  return isNaN(d) ? '' : d.toLocaleDateString('es', { day: 'numeric', month: 'short' });
}

// Todas las sesiones en orden cronológico, con su dominio.
function collectSessions() {
  const out = [];
  DOMAINS.forEach(d => {
    (state.progress[d.id]?.sessions || []).forEach(s => out.push({ ...s, domainId: d.id }));
  });
  return out.sort((a, b) => Date.parse(a.date) - Date.parse(b.date));
}

function toggleProgressDomain(id) {
  state.progressDomain = state.progressDomain === id ? null : id;
  renderProgressTab();
}

function practiceDomain(id) {
  document.querySelector('.nav-tab[data-tab="study"]').click();
  selectDomain(id);
}

// ─── Secciones ────────────────────────────────────────────────────────────────
function dashKpis(view) {
  const n    = view.length;
  const avg  = n ? avgScore(view) : null;
  const best = n ? Math.max(...view.map(s => s.score)) : null;

  // Tendencia: últimas k sesiones frente a las k anteriores.
  let delta = '';
  const k = Math.min(3, Math.floor(n / 2));
  if (k >= 1) {
    const diff = avgScore(view.slice(-k)) - avgScore(view.slice(-2 * k, -k));
    const cls  = diff > 0 ? 'up' : diff < 0 ? 'down' : '';
    const arrow = diff > 0 ? '▲' : diff < 0 ? '▼' : '=';
    delta = `<span class="kpi-delta ${cls}" title="Últimas ${k} sesiones frente a las ${k} anteriores">${arrow} ${Math.abs(diff)} pts</span>`;
  }

  const kpi = (label, value, extra = '', cls = '') =>
    `<div class="kpi"><div class="kpi-l">${label}</div><div class="kpi-n ${cls}">${value}</div>${extra}</div>`;

  return `<div class="kpi-grid">
    ${kpi('Promedio', avg === null ? '—' : avg + '%', delta, avg === null ? '' : scoreClass(avg))}
    ${kpi('Mejor', best === null ? '—' : best + '%')}
    ${kpi('Sesiones', n)}
  </div>`;
}

// Sin selección: dominio con menor promedio (entre los que tienen datos con el filtro de nivel).
function dashInsight(lvl) {
  // Con un dominio seleccionado, el aviso habla solo de ese dominio.
  const sel = state.progressDomain && DOMAINS.find(d => d.id === state.progressDomain);
  if (sel) {
    const ss = lvl.filter(s => s.domainId === sel.id);
    if (!ss.length) return '';
    const avg = avgScore(ss);
    if (avg >= PASS_SCORE) {
      return `<div class="insight ok">✅ ${sel.label} supera el ${PASS_SCORE}% de aprobación (Ø ${avg}%).</div>`;
    }
    return `<div class="insight">
      <span>🎯 <strong>${sel.label}</strong> está por debajo (Ø ${avg}%). Aprobar requiere ${PASS_SCORE}%.</span>
      <button type="button" class="btn btn-ghost btn-sm" onclick="practiceDomain('${sel.id}')">Practicar</button>
    </div>`;
  }
  const rows = DOMAINS.map(d => {
    const ss = lvl.filter(s => s.domainId === d.id);
    return ss.length ? { d, avg: avgScore(ss) } : null;
  }).filter(Boolean);
  if (!rows.length) return '';
  const weak = rows.reduce((m, r) => (r.avg < m.avg ? r : m));
  if (weak.avg >= PASS_SCORE) {
    return `<div class="insight ok">✅ Todos tus dominios con datos superan el ${PASS_SCORE}% de aprobación.</div>`;
  }
  return `<div class="insight">
    <span>🎯 Punto débil: <strong>${weak.d.label}</strong> (Ø ${weak.avg}%). Aprobar requiere ${PASS_SCORE}%.</span>
    <button type="button" class="btn btn-ghost btn-sm" onclick="practiceDomain('${weak.d.id}')">Practicar</button>
  </div>`;
}

function dashTrend(view) {
  const pts = view.slice(-TREND_MAX_POINTS);
  const dom = state.progressDomain && DOMAINS.find(d => d.id === state.progressDomain);
  const title = `<div class="dash-h">Tendencia${dom ? ` <span class="dash-h-sub">${dom.label}</span>` : ''}</div>`;
  if (!pts.length) return `<section class="dash-sec">${title}<div class="dash-empty">Sin sesiones con estos filtros</div></section>`;

  const W = 640, H = 200, L = 34, R = 14, T = 14, B = 24;
  const iw = W - L - R, ih = H - T - B;
  const x = i => pts.length === 1 ? L + iw / 2 : L + (i * iw) / (pts.length - 1);
  const y = v => T + ih * (1 - v / 100);

  const grid = [0, 50, 100].map(v =>
    `<line x1="${L}" x2="${W - R}" y1="${y(v)}" y2="${y(v)}" class="tr-grid"/>
     <text x="${L - 6}" y="${y(v) + 4}" class="tr-axis" text-anchor="end">${v}</text>`).join('');
  const pass = `<line x1="${L}" x2="${W - R}" y1="${y(PASS_SCORE)}" y2="${y(PASS_SCORE)}" class="tr-pass"/>
     <text x="${W - R}" y="${y(PASS_SCORE) - 5}" class="tr-axis" text-anchor="end">Aprobado ${PASS_SCORE}%</text>`;
  const line = pts.length > 1
    ? `<polyline class="tr-line" points="${pts.map((s, i) => `${x(i)},${y(s.score)}`).join(' ')}"/>` : '';
  const dots = pts.map((s, i) => {
    const d = DOMAINS.find(q => q.id === s.domainId);
    return `<circle class="tr-pt" tabindex="0" data-i="${i}" cx="${x(i)}" cy="${y(s.score)}" r="6" fill="${d.color}"
      aria-label="${d.label}, ${s.score}%"/>`;
  }).join('');

  return `<section class="dash-sec">${title}
    <div class="trend-wrap" id="trend-wrap">
      <svg viewBox="0 0 ${W} ${H}" class="trend-svg" role="img" aria-label="Puntaje por sesión">${grid}${pass}${line}${dots}</svg>
      <div class="trend-tip hidden" id="trend-tip"></div>
    </div></section>`;
}

function dashDomains(lvl) {
  const rows = DOMAINS.map(d => {
    const ss = lvl.filter(s => s.domainId === d.id);
    const sel = state.progressDomain === d.id;
    const head = `<div class="dp-info"><div class="dp-name">${d.label}</div><div class="dp-subtitle">${d.title}</div></div>`;
    if (!ss.length) {
      return `<button type="button" class="dash-domain${sel ? ' selected' : ''}" data-id="${d.id}" aria-pressed="${sel}">
        ${head}<div class="dp-nodata">sin datos</div></button>`;
    }
    const avg = avgScore(ss), best = Math.max(...ss.map(s => s.score));
    return `<button type="button" class="dash-domain${sel ? ' selected' : ''}" data-id="${d.id}" aria-pressed="${sel}">
      ${head}
      <div class="dp-bar" title="${ss.length} sesiones · mejor ${best}%">
        <div class="dp-fill lv-${scoreClass(avg)}" style="width:${avg}%"></div>
      </div>
      <div class="dp-pct">${avg}%</div>
    </button>`;
  }).join('');
  return `<section class="dash-sec">
    <div class="dash-h">Por dominio <span class="dash-h-sub">promedio</span></div>${rows}</section>`;
}

// ─── Render principal ─────────────────────────────────────────────────────────
function renderProgressTab() {
  const box    = document.getElementById('progress-list');
  const filter = document.getElementById('progress-filter');
  const all    = collectSessions();

  if (!all.length) {
    const msg = {
      loading:  ['⏳', 'Cargando tu progreso…', ''],
      error:    ['⚠️', 'No se pudo cargar tu progreso', 'El servidor no respondió como se esperaba. Inténtalo de nuevo'],
      disabled: ['⚙️', 'El guardado no está configurado', 'Define SAVE_API_URL en .env para ver tu progreso'],
    }[state.progressStatus] || ['🌱', 'Aún no hay sesiones', 'Completa tu primer quiz para ver tu progreso'];
    const retry = state.progressStatus === 'error'
      ? '<button type="button" class="btn btn-ghost btn-sm" style="margin-top:12px" onclick="loadProgress()">Reintentar</button>' : '';
    box.innerHTML = `
      <div class="empty" style="padding:30px 0">
        <div class="empty-icon">${msg[0]}</div>
        <div class="empty-text">${msg[1]}</div>
        <div class="empty-sub">${msg[2]}</div>${retry}
      </div>`;
    filter.classList.add('hidden');
    return;
  }

  filter.classList.remove('hidden');
  renderProgressFilter();

  const lvl  = all.filter(s => state.progressFilter === 'all' || sessionLevel(s) === state.progressFilter);
  if (!lvl.length) {
    box.innerHTML = '<div class="dash-empty">No hay sesiones en este nivel todavía</div>';
    return;
  }
  const view = state.progressDomain ? lvl.filter(s => s.domainId === state.progressDomain) : lvl;

  box.innerHTML = dashKpis(view) + dashInsight(lvl) + dashTrend(view) + dashDomains(lvl);

  box.querySelectorAll('.dash-domain').forEach(b => { b.onclick = () => toggleProgressDomain(b.dataset.id); });
  wireTrendTooltip(view.slice(-TREND_MAX_POINTS));
}

function wireTrendTooltip(pts) {
  const wrap = document.getElementById('trend-wrap');
  const tip  = document.getElementById('trend-tip');
  if (!wrap || !tip) return;
  const show = (c) => {
    const s = pts[+c.dataset.i];
    const d = DOMAINS.find(q => q.id === s.domainId);
    tip.innerHTML = `<strong>${s.score}%</strong> · ${d.label}<br><small>${difficultyLabel(sessionLevel(s))} · ${fmtDate(s.date)} · ${s.correct ?? '?'}/${s.total ?? '?'}</small>`;
    const r  = c.getBoundingClientRect(), w = wrap.getBoundingClientRect();
    const px = Math.min(Math.max(r.left - w.left + r.width / 2, 70), w.width - 70);
    tip.style.left = px + 'px';
    tip.style.top  = (r.top - w.top) + 'px';
    tip.classList.remove('hidden');
  };
  const hide = () => tip.classList.add('hidden');
  wrap.querySelectorAll('.tr-pt').forEach(c => {
    c.onmouseenter = c.onfocus = () => show(c);
    c.onmouseleave = c.onblur  = hide;
  });
}
