// ─── Toast ────────────────────────────────────────────────────────────────────
let toastTimer;
function showToast(msg) {
  const el = document.getElementById('toast');
  el.textContent = '✦ ' + msg;
  el.classList.remove('hidden');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.add('hidden'), 3000);
}

// ─── Confirm modal ────────────────────────────────────────────────────────────
// Reemplaza window.confirm. Devuelve una Promise<boolean>.
function showConfirm(message, { confirmText = 'Aceptar', cancelText = 'Cancelar', icon = '🚪' } = {}) {
  return new Promise(resolve => {
    const modal = document.getElementById('confirm-modal');
    const okBtn = document.getElementById('confirm-ok');
    const noBtn = document.getElementById('confirm-cancel');
    document.getElementById('confirm-message').textContent = message;
    document.getElementById('confirm-icon').textContent    = icon;
    okBtn.textContent = confirmText;
    noBtn.textContent = cancelText;
    const close = (result) => {
      modal.classList.add('hidden');
      okBtn.onclick = noBtn.onclick = modal.onclick = null;
      document.removeEventListener('keydown', onKey);
      resolve(result);
    };
    const onKey = (e) => { if (e.key === 'Escape') close(false); };
    okBtn.onclick  = () => close(true);
    noBtn.onclick  = () => close(false);
    modal.onclick  = (e) => { if (e.target === modal) close(false); };
    document.addEventListener('keydown', onKey);
    modal.classList.remove('hidden');
    noBtn.focus();
  });
}
// ─── Domain chips ─────────────────────────────────────────────────────────────
function renderDomainChips() {
  const row = document.getElementById('domain-row');
  row.innerHTML = '';
  DOMAINS.forEach(d => {
    const chip = document.createElement('div');
    chip.className = 'domain-chip' + (state.selectedDomain === d.id ? ' selected' : '');
    chip.setAttribute('role', 'button');
    chip.setAttribute('tabindex', '0');
    chip.innerHTML = `
      <span class="chip-img" style="background:${d.color}22;">${d.icon}</span>
      <span class="chip-label">${d.label}</span>`;
    chip.onclick = () => selectDomain(d.id);
    chip.onkeydown = (e) => { if (e.key === 'Enter' || e.key === ' ') selectDomain(d.id); };
    row.appendChild(chip);
  });
}

// ─── Progress tab ─────────────────────────────────────────────────────────────
// Las sesiones guardadas antes de existir los niveles no tienen `difficulty`: cuentan como "medium".
function sessionLevel(s) {
  return s.difficulty || DEFAULT_DIFFICULTY;
}
function setProgressFilter(id) {
  state.progressFilter = id;
  renderProgressTab();
}
function renderProgressFilter() {
  const box = document.getElementById('progress-filter');
  if (!box) return;
  const options = [{ id: 'all', label: 'Todos' }, ...DIFFICULTIES];
  box.innerHTML = '';
  options.forEach(o => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'diff-btn' + (state.progressFilter === o.id ? ' selected' : '');
    btn.setAttribute('aria-pressed', state.progressFilter === o.id ? 'true' : 'false');
    btn.textContent = o.label;
    btn.onclick = () => setProgressFilter(o.id);
    box.appendChild(btn);
  });
}
