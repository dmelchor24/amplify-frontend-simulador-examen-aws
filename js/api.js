// ─── Configuración (URLs del backend) ──────────────────────────────────────────
// Publicado (Amplify): el build genera config.json con las variables de entorno.
// Local: se lee .env (requiere servidor HTTP; ver README).
async function loadEnv() {
  if (BEDROCK_API_URL && SAVE_API_URL) return;
  const clean = v => String(v || '').trim().replace(/^["']|["']$/g, '');
  let cfg = null;
  try {
    const res = await fetch('config.json', { cache: 'no-store' });
    const type = res.headers.get('content-type') || '';
    if (res.ok && type.includes('json')) cfg = await res.json();
  } catch {}
  if (!cfg) {
    let text;
    try {
      const res = await fetch('.env', { cache: 'no-store' });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      text = await res.text();
    } catch (e) {
      throw new Error(`No se pudo leer config.json ni .env (${e.message}). Revisa la configuración y sirve la app por HTTP.`);
    }
    const pick = name => (text.match(new RegExp(`^\\s*${name}\\s*=\\s*(\\S+)\\s*$`, 'm')) || [])[1];
    cfg = { BEDROCK_API_URL: pick('BEDROCK_API_URL'), SAVE_API_URL: pick('SAVE_API_URL') };
  }
  if (!clean(cfg.BEDROCK_API_URL)) throw new Error('Falta BEDROCK_API_URL en .env o config.json.');
  BEDROCK_API_URL = clean(cfg.BEDROCK_API_URL);
  // SAVE_API_URL es opcional: sin ella el quiz funciona y solo se omite el guardado.
  SAVE_API_URL = clean(cfg.SAVE_API_URL);
}

async function callBedrock(domainId, numQ, difficulty = DEFAULT_DIFFICULTY) {
  await loadEnv();
  const response = await fetch(BEDROCK_API_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ domainId, numQ, difficulty }),
  });

  if (!response.ok) {
    const err = await response.text();
    throw new Error(`API error ${response.status}: ${err}`);
  }

  // La Lambda devuelve { statusCode, headers, body } cuando se invoca via
  // Lambda Function URL. El campo `body` es un string JSON que hay que parsear.
  let data = await response.json();

  // Si `body` existe y es string, es un envelope de Lambda Function URL
  if (typeof data.body === 'string') {
    data = JSON.parse(data.body);
  }

  return data.output?.message?.content?.map(b => b.text || '').join('') || '';
}

// ─── Parseo y validación de la respuesta del modelo ──────────────────────────
// El modelo a veces añade texto antes/después del JSON, deja comas sobrantes
// o devuelve preguntas incompletas. Se extrae el objeto, se repara lo común y
// se descartan las preguntas que no tengan la estructura esperada.
// Quita del enunciado las opciones "A) ... B) ... C) ... D) ..." que el modelo a veces
// repite dentro del texto de la pregunta (ya se muestran aparte).
function stripInlineOptions(text) {
  const re = /(^|\s)\(?A[).]\s[\s\S]*?\s\(?B[).]\s[\s\S]*?\s\(?C[).]\s[\s\S]*?\s\(?D[).]\s[\s\S]*$/;
  const cleaned = text.replace(re, '').trim();
  // Si lo que queda no termina como una oración, el recorte fue demasiado agresivo: se conserva el original.
  return /[?.:!]$/.test(cleaned) ? cleaned : text;
}
function parseQuestions(raw) {
  let text = String(raw).replace(/```json|```/gi, '').trim();
  const start = text.indexOf('{');
  const end   = text.lastIndexOf('}');
  if (start === -1 || end <= start) throw new Error('La respuesta del modelo no contiene JSON.');
  text = text.slice(start, end + 1);
  let parsed;
  try {
    parsed = JSON.parse(text);
  } catch {
    parsed = JSON.parse(text.replace(/,\s*([}\]])/g, '$1'));   // comas sobrantes
  }
  const list = Array.isArray(parsed) ? parsed : parsed.questions;
  if (!Array.isArray(list)) throw new Error('El JSON no incluye la lista "questions".');
  const valid = [];
  for (const q of list) {
    const letters = ['A', 'B', 'C', 'D'];
    const answer  = String(q?.answer ?? '').trim().toUpperCase().charAt(0);
    const ok = q && typeof q.q === 'string' && q.q.trim()
      && q.opts && letters.every(l => typeof q.opts[l] === 'string' && q.opts[l].trim())
      && letters.includes(answer);
    if (ok) valid.push({ ...q, q: stripInlineOptions(q.q), answer });
  }
  if (valid.length === 0) throw new Error('Ninguna pregunta tiene el formato esperado.');
  return valid;
}
// Pide preguntas y reintenta si la respuesta no es utilizable.
// Si tras los intentos hay al menos una pregunta válida, se usan las que haya.
async function fetchQuestions(domainId, numQ, difficulty, attempts = 3) {
  let best = [];
  let lastError;
  for (let i = 1; i <= attempts; i++) {
    let raw;
    try {
      raw = await callBedrock(domainId, numQ, difficulty);
      const qs = parseQuestions(raw);
      if (qs.length > best.length) best = qs;
      if (best.length >= numQ) break;
      lastError = new Error(`Solo ${qs.length} de ${numQ} preguntas válidas.`);
    } catch (e) {
      if (/\.env|BEDROCK_API_URL/.test(e.message)) throw e;   // error de configuración: no reintentar
      lastError = e;
    }
    console.warn(`Intento ${i}/${attempts} (${domainId}):`, lastError?.message, raw ? { raw } : '');
  }
  if (best.length === 0) throw lastError || new Error('No se obtuvieron preguntas.');
  return best.slice(0, numQ);
}
// ─── Mixed domain (d5): fetch from all 4 domains in parallel ─────────────────
async function callBedrockMixed(numQ, difficulty) {
  const realDomains = ['d1', 'd2', 'd3', 'd4'];

  // Distribute questions as evenly as possible across 4 domains
  const base  = Math.floor(numQ / 4);
  const extra = numQ % 4;
  const perDomain = realDomains.map((_, i) => base + (i < extra ? 1 : 0));

  // Fetch all domains in parallel (skip domains that got 0 questions)
  const results = await Promise.all(
    realDomains.map((id, i) => {
      if (perDomain[i] === 0) return Promise.resolve([]);
      return fetchQuestions(id, perDomain[i], difficulty)
        // Tag each question with its origin domain
        .then(qs => qs.map(q => ({ ...q, domainId: id })));
    })
  );

  // Flatten and shuffle
  const all = results.flat();
  for (let i = all.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [all[i], all[j]] = [all[j], all[i]];
  }
  return all;
}

// ─── Quiz generation ──────────────────────────────────────────────────────────
async function generateQuiz() {
  if (!state.selectedDomain) return;
  const numQ = Math.max(MIN_QUESTIONS, Math.min(MAX_QUESTIONS, parseInt(document.getElementById('num-q').value) || 10));
  const btn  = document.getElementById('btn-quiz');
  const btn2 = document.getElementById('btn-new-quiz');

  if (btn)  { btn.disabled  = true; btn.innerHTML  = `<span class="spinner"></span>Generando ${numQ} preguntas...`; }
  if (btn2) { btn2.disabled = true; btn2.innerHTML = `<span class="spinner"></span>Generando...`; }

  state.quizDifficulty = state.difficulty;
  try {
    let questions;

    if (state.selectedDomain === 'd5') {
      questions = await callBedrockMixed(numQ, state.quizDifficulty);
    } else {
      questions = await fetchQuestions(state.selectedDomain, numQ, state.quizDifficulty);
    }

    if (!Array.isArray(questions) || questions.length === 0) {
      throw new Error('La API no devolvió preguntas.');
    }
    state.questions = questions;
    state.answers   = {};
    state.currentQ  = 0;
    startQuiz();
    showToast('¡Examen listo!');
  } catch (e) {
    showToast(/\.env|BEDROCK_API_URL/.test(e.message) ? e.message : 'Error generando preguntas. Intenta de nuevo.');
    console.error(e);
  } finally {
    if (btn)  { btn.disabled  = false; btn.innerHTML  = '🎯 Iniciar Examen'; }
    if (btn2) { btn2.disabled = false; btn2.innerHTML = '🔄 Nuevo Quiz'; }
  }
}

// ─── Persistencia en DynamoDB ─────────────────────────────────────────────────
// Sin login: cada navegador genera un UUID aleatorio que actúa como identificador privado.
// Quien conozca ese UUID puede leer ese progreso; no se muestra ni se envía en la URL.
function getUserId() {
  let id = localStorage.getItem(USER_ID_KEY);
  if (!id) {
    id = crypto.randomUUID();
    localStorage.setItem(USER_ID_KEY, id);
  }
  return id;
}
async function saveEnabled() {
  await loadEnv();
  return !!SAVE_API_URL && !SAVE_API_URL.includes('<url-id>');
}
// Guarda el resumen de la sesión y, si se pasan, las preguntas del examen.
async function saveExam(session, items = []) {
  if (!(await saveEnabled())) return false;
  const response = await fetch(SAVE_API_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ userId: getUserId(), session, items }),
  });
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  return true;
}
// Devuelve las sesiones guardadas en DynamoDB (o null si el guardado no está configurado).
async function fetchRemoteSessions() {
  if (!(await saveEnabled())) return null;
  const response = await fetch(SAVE_API_URL, { headers: { 'X-User-Id': getUserId() } });
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  const data = await response.json();
  return Array.isArray(data.sessions) ? data.sessions : [];
}
// Carga el progreso desde DynamoDB. Es la única fuente de datos: no se usa localStorage para el progreso.
let loadingProgress = false;
async function loadProgress() {
  if (loadingProgress) return;
  loadingProgress = true;
  const hadData = Object.keys(state.progress).length > 0;
  if (!hadData) { state.progressStatus = 'loading'; renderProgressTab(); }
  try {
    const remote = await fetchRemoteSessions();
    if (remote === null) {
      state.progressStatus = 'disabled';
    } else {
      const progress = {};
      remote.sort((a, b) => Date.parse(a.date) - Date.parse(b.date)).forEach(s => {
        const { domainId, ...rest } = s;
        (progress[domainId] ||= { sessions: [] }).sessions.push(rest);
      });
      state.progress = progress;
      state.progressStatus = 'ready';
    }
  } catch (e) {
    console.warn('No se pudo cargar el progreso:', e);
    state.progressStatus = 'error';
  } finally {
    loadingProgress = false;
    renderProgressTab();
  }
}
