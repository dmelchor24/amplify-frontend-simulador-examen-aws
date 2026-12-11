// ─── Theme toggle (claro / oscuro) ────────────────────────────────────────────
// Adaptación del módulo theme.js del sistema de diseño (versión sin ES modules).
// Persiste la preferencia en localStorage bajo la clave "color-theme".
const THEME_KEY = 'color-theme';

/** Aplica el tema añadiendo/quitando la clase `theme-light` en <html>. */
function applyTheme(theme) {
  if (theme === 'light') {
    document.documentElement.classList.add('theme-light');
  } else {
    document.documentElement.classList.remove('theme-light');
  }
}

/** Lee la preferencia guardada o usa la del sistema operativo como fallback. */
function _resolveTheme() {
  const saved = localStorage.getItem(THEME_KEY);
  if (saved === 'light' || saved === 'dark') return saved;
  return window.matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark';
}

/** Actualiza el SVG del botón y el aria-label según el tema activo. */
function _updateIcon(btn, currentTheme) {
  const label = currentTheme === 'light'
    ? 'Cambiar a modo oscuro'
    : 'Cambiar a modo claro';
  btn.setAttribute('aria-label', label);
  btn.setAttribute('title', label);
  btn.innerHTML = currentTheme === 'light' ? _sunIcon() : _moonIcon();
}

/** Sol — se muestra en modo claro (clic pasa a oscuro). */
function _sunIcon() {
  return `<svg aria-hidden="true" xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
    <circle cx="12" cy="12" r="5"/>
    <line x1="12" y1="1"  x2="12" y2="3"/>
    <line x1="12" y1="21" x2="12" y2="23"/>
    <line x1="4.22" y1="4.22"  x2="5.64" y2="5.64"/>
    <line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/>
    <line x1="1"  y1="12" x2="3"  y2="12"/>
    <line x1="21" y1="12" x2="23" y2="12"/>
    <line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/>
    <line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/>
  </svg>`;
}

/** Luna — se muestra en modo oscuro (clic pasa a claro). */
function _moonIcon() {
  return `<svg aria-hidden="true" xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
    <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/>
  </svg>`;
}

/**
 * Registra el listener en un botón toggle ya existente en el DOM.
 * Actualiza su icono (sol/luna) según el tema activo.
 */
function bindThemeToggle(btn) {
  if (!btn) return;
  _updateIcon(btn, _resolveTheme());
  btn.addEventListener('click', () => {
    const current = document.documentElement.classList.contains('theme-light')
      ? 'light' : 'dark';
    const next = current === 'light' ? 'dark' : 'light';
    applyTheme(next);
    localStorage.setItem(THEME_KEY, next);
    _updateIcon(btn, next);
  });
}

// Inicializar el toggle cuando el DOM esté listo
document.addEventListener('DOMContentLoaded', () => {
  bindThemeToggle(document.getElementById('themeToggle'));
});
