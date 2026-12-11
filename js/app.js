// ─── Bootstrap ────────────────────────────────────────────────────────────────
function initApp() {
  loadProgress();

  // Reset visible sections to a clean initial state (covers bfcache restores)
  document.getElementById('quiz-config-section').classList.add('hidden');
  document.getElementById('quiz-section').classList.add('hidden');
  document.getElementById('score-section').classList.add('hidden');
  document.getElementById('empty-state').classList.add('hidden');   // oculto hasta que los chips estén listos
  document.getElementById('domain-title').innerHTML = '';
  if (state.quizTimer) { clearInterval(state.quizTimer); state.quizTimer = null; }
  state.selectedDomain = null;
  state.questions = [];
  state.answers = {};
  state.currentQ = 0;

  renderDomainChips();
  renderProgressTab();
  loadProgress();   // lee el progreso de DynamoDB

  // Mostrar el empty state solo después de que los chips ya están en el DOM
  // Evita el flash donde el texto aparece arriba antes del reflow
  document.getElementById('empty-state').classList.remove('hidden');
}

document.addEventListener('DOMContentLoaded', () => {
  initApp();

  // Re-init on bfcache restore (browser back/forward — DOMContentLoaded does not re-fire)
  window.addEventListener('pageshow', (e) => {
    if (e.persisted) initApp();
  });

  document.querySelectorAll('.nav-tab').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.nav-tab').forEach(b => b.classList.remove('active'));
      document.querySelectorAll('.tab-panel').forEach(p => p.classList.remove('active'));
      btn.classList.add('active');
      document.getElementById('tab-' + btn.dataset.tab).classList.add('active');
      if (btn.dataset.tab === 'progress') { renderProgressTab(); loadProgress(); }
    });
  });

  // ─── Clamp num-q input to [MIN_QUESTIONS, MAX_QUESTIONS] and strip leading zeros ──
  const numQInput = document.getElementById('num-q');
  numQInput.addEventListener('input', () => {
    const val = parseInt(numQInput.value, 10);
    if (isNaN(val)) return;
    const clamped = Math.min(MAX_QUESTIONS, Math.max(MIN_QUESTIONS, val));
    numQInput.value = clamped; // always write back to remove leading zeros
  });
});
