// ─── Domain selection ─────────────────────────────────────────────────────────
function selectDomain(id) {
  state.selectedDomain = id;
  const d = DOMAINS.find(x => x.id === id);
  const titleEl = document.getElementById('domain-title');
  titleEl.innerHTML = `<span class="domain-title-img" style="background:${d.color}22;">${d.icon}</span><span>${d.title}</span>`;
  renderDomainChips();

  document.getElementById('quiz-config-section').classList.remove('hidden');
  document.getElementById('quiz-section').classList.add('hidden');
  document.getElementById('score-section').classList.add('hidden');
  document.getElementById('empty-state').classList.add('hidden');
}

// ─── Dificultad ───────────────────────────────────────────────────────────────
function difficultyLabel(id) {
  const d = DIFFICULTIES.find(x => x.id === id);
  return d ? d.label : 'Medio';
}
function selectDifficulty(id) {
  if (!DIFFICULTIES.some(d => d.id === id)) return;
  state.difficulty = id;
  document.querySelectorAll('#quiz-config-section .diff-btn').forEach(btn => {
    const on = btn.dataset.level === id;
    btn.classList.toggle('selected', on);
    btn.setAttribute('aria-pressed', on ? 'true' : 'false');
  });
}
// ─── Salir a la pantalla de dominios ──────────────────────────────────────────
function exitToDomains() {
  stopQuizTimer();
  state.selectedDomain = null;
  state.questions      = [];
  state.answers        = {};
  state.currentQ       = 0;
  state.questionTimes  = [];
  selectDifficulty(DEFAULT_DIFFICULTY);
  document.getElementById('domain-title').innerHTML = '';
  document.getElementById('quiz-config-section').classList.add('hidden');
  document.getElementById('quiz-section').classList.add('hidden');
  document.getElementById('score-section').classList.add('hidden');
  document.getElementById('empty-state').classList.remove('hidden');
  renderDomainChips();
}
// ─── Quiz flow ────────────────────────────────────────────────────────────────
function startQuiz() {
  document.getElementById('score-section').classList.add('hidden');
  document.getElementById('quiz-section').classList.remove('hidden');

  // Reset per-question times
  state.questionTimes = [];
  state.examSaved     = false;

  // Start countdown: 1 minute per question
  startQuizTimer(state.questions.length * 60);

  renderQuestion();
}

async function cancelQuiz() {
  const ok = await showConfirm('¿Cancelar el quiz en curso?', {
    confirmText: 'Sí, cancelar',
    cancelText:  'Seguir con el quiz',
  });
  if (!ok) return;
  exitToDomains();
  showToast('Quiz cancelado');
}

// ─── Countdown timer ──────────────────────────────────────────────────────────
function startQuizTimer(seconds) {
  stopQuizTimer();
  state.quizTotalTime = seconds;
  state.quizTimeLeft  = seconds;
  updateTimerDisplay();
  state.quizTimer = setInterval(() => {
    state.quizTimeLeft--;
    updateTimerDisplay();
    if (state.quizTimeLeft <= 0) {
      stopQuizTimer();
      showTimeUpModal();
    }
  }, 1000);
}

function stopQuizTimer() {
  if (state.quizTimer) {
    clearInterval(state.quizTimer);
    state.quizTimer = null;
  }
}

function updateTimerDisplay() {
  const el = document.getElementById('quiz-timer');
  if (!el) return;
  const m = Math.floor(state.quizTimeLeft / 60);
  const s = state.quizTimeLeft % 60;
  el.textContent = `${String(m).padStart(2,'0')}:${String(s).padStart(2,'0')}`;
  el.classList.toggle('timer-warning', state.quizTimeLeft <= 60);
}

// ─── Time-up modal ────────────────────────────────────────────────────────────
function showTimeUpModal() {
  document.getElementById('timeup-modal').classList.remove('hidden');
}

function renewTime() {
  document.getElementById('timeup-modal').classList.add('hidden');
  // Resume from current question, keep all answers already given
  state.questionStartTime = Date.now();
  startQuizTimer(state.quizTotalTime);
  showToast('⏱ Tiempo renovado');
}

function finishFromModal() {
  document.getElementById('timeup-modal').classList.add('hidden');
  showScore();
}

function renderQuestion() {
  const q     = state.questions[state.currentQ];
  const total = state.questions.length;

  // Start timing this question
  state.questionStartTime = Date.now();

  document.getElementById('q-counter').textContent = `Pregunta ${state.currentQ + 1} de ${total}`;
  document.getElementById('q-progress').style.width = `${(state.currentQ / total) * 100}%`;
  document.getElementById('q-text').textContent = q.q;
  document.getElementById('next-row').classList.add('hidden');

  const optionsEl = document.getElementById('q-options');
  optionsEl.innerHTML = '';
  ['A', 'B', 'C', 'D'].forEach(letter => {
    const div = document.createElement('div');
    div.className      = 'option';
    div.dataset.letter = letter;
    div.innerHTML      = `<span class="opt-letter">${letter}</span><span>${q.opts[letter]}</span>`;
    div.onclick        = () => selectOption(letter);
    optionsEl.appendChild(div);
  });
}

function selectOption(letter) {
  if (state.answers[state.currentQ] !== undefined) return;

  // Record time taken for this question
  const elapsed = Math.round((Date.now() - state.questionStartTime) / 1000);
  state.questionTimes[state.currentQ] = elapsed;

  state.answers[state.currentQ] = letter;
  const q = state.questions[state.currentQ];

  document.querySelectorAll('.option').forEach(opt => {
    opt.classList.add('answered');
    const l = opt.dataset.letter;
    if (l === q.answer)                           opt.classList.add('correct');
    else if (l === letter && letter !== q.answer) opt.classList.add('wrong');
  });

  const nextBtn = document.getElementById('btn-next');
  nextBtn.textContent = state.currentQ === state.questions.length - 1 ? 'Ver Resultado →' : 'Siguiente →';
  document.getElementById('next-row').classList.remove('hidden');
}

function nextQuestion() {
  if (state.currentQ < state.questions.length - 1) {
    state.currentQ++;
    renderQuestion();
  } else {
    showScore();
  }
}

// ─── Score ────────────────────────────────────────────────────────────────────
function showScore() {
  stopQuizTimer();
  const correct = state.questions.filter((q, i) => state.answers[i] === q.answer).length;
  const total   = state.questions.length;
  const pct     = Math.round((correct / total) * 100);
  const domain  = DOMAINS.find(d => d.id === state.selectedDomain);

  document.getElementById('quiz-section').classList.add('hidden');
  document.getElementById('score-section').classList.remove('hidden');
  document.getElementById('score-pct').textContent    = pct + '%';
  document.getElementById('score-label').textContent  = `Resultado en ${domain.label} · ${difficultyLabel(state.quizDifficulty)}`;
  document.getElementById('score-correct').textContent = correct;
  document.getElementById('score-wrong').textContent   = total - correct;

  const session = {
    date: new Date().toISOString(),
    difficulty: state.quizDifficulty,
    score: pct,
    total,
    correct,
  };
  renderDomainChips();
  persistExam({ ...session, domainId: state.selectedDomain });
}

// ─── Datos compartidos por CSV y DynamoDB ─────────────────────────────────────
function questionDomainLabel(q) {
  const fallback = DOMAINS.find(d => d.id === state.selectedDomain);
  const d = (q.domainId && DOMAINS.find(x => x.id === q.domainId)) || fallback;
  return `${d.label} - ${d.title}`;
}
function correctAnswerText(q) {
  return `${q.answer}: ${q.opts[q.answer]}`;
}
function userAnswerText(q, i) {
  const a = state.answers[i];
  return a ? `${a}: ${q.opts[a]}` : 'Sin responder';
}
// ─── Guardado en DynamoDB (solo al terminar el examen, nunca al cancelar) ─────
async function persistExam(session) {
  if (state.examSaved) return;
  state.examSaved = true;
  const level = difficultyLabel(state.quizDifficulty);
  const items = state.questions.map((q, i) => ({
    dominio:            questionDomainLabel(q),
    nivel:              level,
    servicio:           q.service || 'N/A',
    pregunta:           q.q,
    respuesta_correcta: correctAnswerText(q),
    tu_respuesta:       userAnswerText(q, i),
    explicacion:        q.explanation,
  }));
  try {
    const saved = await saveExam(session, items);
    if (saved) { showToast('Examen guardado'); loadProgress(); }
  } catch (e) {
    state.examSaved = false;
    console.error('Error guardando el examen:', e);
    showToast('No se pudo guardar el examen');
  }
}
// ─── CSV Download ─────────────────────────────────────────────────────────────
function downloadCSV() {
  const domain  = DOMAINS.find(d => d.id === state.selectedDomain);
  const escape  = str => `"${String(str).replace(/"/g, '""')}"`;
  const fmtTime = secs => {
    if (!secs && secs !== 0) return 'N/A';
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return m > 0 ? `${m}m ${s}s` : `${s}s`;
  };
  const headers = ['N°', 'Dominio', 'Nivel', 'Servicio AWS', 'Pregunta', 'Opción A', 'Opción B', 'Opción C', 'Opción D', 'Respuesta Correcta', 'Tu Respuesta', 'Resultado', 'Tiempo', 'Explicación'];
  const rows    = state.questions.map((q, i) => {
    const userAns   = state.answers[i] || 'Sin responder';
    const isCorrect = userAns === q.answer;
    const domainLabel = questionDomainLabel(q);
    const service     = q.service || 'N/A';
    return [
      i + 1,
      domainLabel,
      difficultyLabel(state.quizDifficulty),
      service,
      q.q, q.opts.A, q.opts.B, q.opts.C, q.opts.D,
      correctAnswerText(q),
      userAnswerText(q, i),
      isCorrect ? '✔ Correcta' : '✘ Incorrecta',
      fmtTime(state.questionTimes[i]),
      q.explanation,
    ].map(escape).join(',');
  });

  const csv  = [headers.map(escape).join(','), ...rows].join('\n');
  const blob = new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8;' });
  const url  = URL.createObjectURL(blob);
  const a    = document.createElement('a');
  const date = new Date().toISOString().slice(0, 10);
  a.href     = url;
  a.download = `AWS_SAA_${domain.label.replace(' ', '')}_${difficultyLabel(state.quizDifficulty)}_${date}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}
