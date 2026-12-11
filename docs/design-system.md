# Design System — Plantilla Maestra

Extracto completo del sistema de diseño del proyecto para reutilizar en otros sitios web.

---

## Tabla de contenidos

1. [Paleta de colores](#1-paleta-de-colores)
2. [Fuentes (Google Fonts)](#2-fuentes-google-fonts)
3. [Toggle de tema claro/oscuro](#3-toggle-de-tema-clarooscuro)
4. [Estructura base del HTML](#4-estructura-base-del-html)
5. [Pantalla de login](#5-pantalla-de-login)
6. [Layout del dashboard](#6-layout-del-dashboard)
7. [Sidebar colapsable y responsive](#7-sidebar-colapsable-y-responsive)
8. [Indicador de conectividad y modal offline](#8-indicador-de-conectividad-y-modal-offline)
9. [Panel de chat](#9-panel-de-chat)
10. [Helpers de UI y utilidades](#10-helpers-de-ui-y-utilidades)
11. [Generación de QR](#11-generación-de-qr)
12. [Accesibilidad](#12-accesibilidad)
13. [Animaciones](#13-animaciones)
14. [Guía rápida de uso](#14-guía-rápida-de-uso)

---

## 1. Paleta de colores
El sistema usa variables CSS con dos temas: **oscuro** (default) y **claro**. El cambio se hace añadiendo la clase `theme-light` al elemento `<html>`. La paleta base es **Mossy Hollow** (cuatro tonos de verde musgo).
### Variables CSS
```css
:root {
  /* ---- Modo oscuro (default) ---- */
  --bg: #3D4127;
  --card: #484D2E;
  --card-border: #636B2F;
  --text: #F6F8E6;
  --text-muted: #BAC095;
  --accent: #D4DE95;
  --accent-dim: #636B2F;
  --error: #D9695A;
  --track: #636B2F;
  --input-bg: #33361F;
  --input-placeholder: #8F9668;
  --font-display: 'Space Grotesk', sans-serif;
  --font-body: 'Inter', sans-serif;
  --font-mono: 'IBM Plex Mono', monospace;
}
/* ---- Modo claro ---- */
html.theme-light {
  --bg: #ECEFD3;
  --card: #F8FAEC;
  --card-border: #BAC095;
  --text: #3D4127;
  --text-muted: #565D29;
  --accent: #636B2F;
  --accent-dim: #BAC095;
  --error: #C0392B;
  --track: #BAC095;
  --input-bg: #ECEFD3;
  --input-placeholder: #7E8658;
}
```
### Paleta base (Mossy Hollow)
| Token de paleta | `#`       | Uso en oscuro                              | Uso en claro                              |
|-----------------|-----------|--------------------------------------------|-------------------------------------------|
| Musgo 900       | `#3D4127` | Fondo, texto sobre acento                  | Texto principal, hover del acento         |
| Musgo 700       | `#636B2F` | Bordes, track, superficie anidada          | Acento, botones                           |
| Musgo 300       | `#BAC095` | Texto secundario                           | Bordes, track, acento suave               |
| Musgo 100       | `#D4DE95` | Acento                                     | Resalte suave (opcional)                  |
Derivados (fuera de la paleta, para contraste):
- `#484D2E` tarjeta oscura, `#33361F` input oscuro, `#8F9668` placeholder oscuro.
- `#F6F8E6` texto principal oscuro, `#F8FAEC` tarjeta clara y texto sobre acento claro, `#ECEFD3` fondo claro.
- `#565D29` texto secundario claro, `#7E8658` placeholder claro.
### Tabla de colores
| Variable        | Oscuro `#`  | Claro `#`   | Uso                                    |
|-----------------|-------------|-------------|----------------------------------------|
| `--bg`          | `#3D4127`   | `#ECEFD3`   | Fondo de página                        |
| `--card`        | `#484D2E`   | `#F8FAEC`   | Tarjetas y paneles                     |
| `--card-border` | `#636B2F`   | `#BAC095`   | Bordes de tarjeta                      |
| `--text`        | `#F6F8E6`   | `#3D4127`   | Texto principal                        |
| `--text-muted`  | `#BAC095`   | `#565D29`   | Texto secundario                       |
| `--accent`      | `#D4DE95`   | `#636B2F`   | Botones, enlaces, foco                 |
| `--accent-dim`  | `#636B2F`   | `#BAC095`   | Acento atenuado                        |
| `--error`       | `#D9695A`   | `#C0392B`   | Errores                                |
| `--track`       | `#636B2F`   | `#BAC095`   | Pistas de barras de progreso           |
| `--input-bg`    | `#33361F`   | `#ECEFD3`   | Fondo de inputs                        |
| `--input-placeholder` | `#8F9668` | `#7E8658` | Placeholder                          |
---

## 2. Fuentes (Google Fonts)

### Importación en HTML

```html
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@500;600&family=Inter:wght@400;500;600&family=IBM+Plex+Mono:wght@500&display=swap" rel="stylesheet">
```

### Asignación

| Variable CSS       | Fuente            | Pesos cargados      | Uso                                  |
|--------------------|--------------------|----------------------|--------------------------------------|
| `--font-display`   | Space Grotesk      | 500, 600             | Títulos, marcas, nombres de usuario  |
| `--font-body`      | Inter              | 400, 500, 600        | Texto de cuerpo, formularios, botones|
| `--font-mono`      | IBM Plex Mono      | 500                  | Labels, código, datos técnicos       |

---

## 3. Toggle de tema claro/oscuro

El toggle usa dos variantes: **fija** (para páginas de login) e **inline** (para el topbar del dashboard). La lógica JS gestiona el cambio, persiste la preferencia en `localStorage` y actualiza el icono (sol/luna) según el tema activo.

> **Importante:** en las páginas del dashboard el botón **no existe en el HTML**. Se crea dinámicamente con `setupThemeToggle()` (sección 3.5). Solo la página de login lo trae en el markup.

### 3.1 Script inline anti-flash

#### Variante login (index.html)

Colocar antes de cualquier CSS para evitar el parpadeo de tema al cargar:

```html
<script>
  (function() {
    var t = localStorage.getItem('color-theme');
    if (!t) t = window.matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark';
    if (t === 'light') document.documentElement.classList.add('theme-light');
  })();
</script>
```

#### Variante dashboard (welcome / chat / consumo)

Las páginas del dashboard añaden además un `<style>` inline con el fondo hardcodeado y ocultan el contenido hasta validar sesión (`opacity: 0`):

```html
<style>html, body { background: #0F3D2E; } html.theme-light, html.theme-light body { background: #E6F2EA; } a { color: inherit; }</style>
<script>
  (function() {
    var t = localStorage.getItem('color-theme');
    if (!t) t = window.matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark';
    if (t === 'light') document.documentElement.classList.add('theme-light');
    document.documentElement.style.opacity = '0';
  })();
</script>
```

El `opacity: 0` se revierte con `revealPage()` (sección 10) tras validar la sesión.

### 3.2 Botón HTML (variante fija — login)

```html
<button id="themeToggle" class="theme-toggle theme-toggle--fixed"
        aria-label="Cambiar tema" title="Cambiar tema">
  <!-- El JS inyecta el SVG del sol o la luna aquí -->
</button>
```

### 3.3 Botón inline (dashboard topbar) — creado por JS

En las páginas del dashboard el botón **no se escribe en el HTML**. `setupThemeToggle()` lo crea y lo inserta antes de `#topbarUser`:

```html
<!-- No va en el HTML. El JS lo genera así: -->
<button id="themeToggle" class="theme-toggle"
        aria-label="Cambiar tema" title="Cambiar tema">
  <!-- SVG sol/luna inyectado por JS -->
</button>
```

### 3.4 CSS del botón

```css
/* ---- Variante fija (login) ---- */
.theme-toggle--fixed {
  position: fixed;
  top: 14px;
  right: 16px;
  z-index: 50;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 36px;
  height: 36px;
  background: var(--card);
  border: 1px solid var(--card-border);
  border-radius: 8px;
  color: var(--text-muted);
  cursor: pointer;
  transition: background 0.15s ease, color 0.15s ease, border-color 0.15s ease;
}

.theme-toggle--fixed:hover {
  color: var(--accent);
  border-color: var(--accent);
  background: rgba(var(--accent-rgb), 0.08);
}

/* ---- Variante inline (topbar) ---- */
.theme-toggle {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 32px;
  height: 32px;
  background: none;
  border: 1px solid var(--card-border, #34302B);
  border-radius: 6px;
  color: var(--text-muted);
  cursor: pointer;
  flex-shrink: 0;
  transition: background 0.15s ease, color 0.15s ease, border-color 0.15s ease;
}

.theme-toggle:hover {
  background: rgba(var(--accent-rgb), 0.1);
  color: var(--accent);
  border-color: var(--accent);
}
```

### 3.5 Lógica JavaScript

```js
const STORAGE_KEY = "color-theme";

/**
 * Aplica el tema añadiendo/quitando la clase `theme-light` en <html>.
 * @param {"light"|"dark"} theme
 */
function applyTheme(theme) {
  if (theme === "light") {
    document.documentElement.classList.add("theme-light");
  } else {
    document.documentElement.classList.remove("theme-light");
  }
}

/**
 * Lee la preferencia guardada o usa la del sistema operativo como fallback.
 * @returns {"light"|"dark"}
 */
export function resolveTheme() {
  const saved = localStorage.getItem(STORAGE_KEY);
  if (saved === "light" || saved === "dark") return saved;
  return window.matchMedia("(prefers-color-scheme: light)").matches ? "light" : "dark";
}

/**
 * Registra el listener en un botón toggle ya existente en el DOM.
 * Actualiza su icono (sol/luna) según el tema activo.
 * @param {HTMLElement} btn
 */
export function bindThemeToggle(btn) {
  if (!btn) return;
  _updateIcon(btn, resolveTheme());

  btn.addEventListener("click", () => {
    const current = document.documentElement.classList.contains("theme-light")
      ? "light" : "dark";
    const next = current === "light" ? "dark" : "light";
    applyTheme(next);
    localStorage.setItem(STORAGE_KEY, next);
    _updateIcon(btn, next);
  });
}

/**
 * Crea el botón toggle, lo inserta antes de #topbarUser, y registra el listener.
 * Usar en páginas del dashboard donde el topbar se construye dinámicamente.
 */
export function setupThemeToggle() {
  const topbarUser = document.getElementById("topbarUser");
  if (!topbarUser) return;

  // Evitar duplicados si se llama más de una vez
  if (document.getElementById("themeToggle")) {
    bindThemeToggle(document.getElementById("themeToggle"));
    return;
  }

  const btn = document.createElement("button");
  btn.id = "themeToggle";
  btn.className = "theme-toggle";
  btn.setAttribute("aria-label", "Cambiar tema");
  btn.setAttribute("title", "Cambiar tema");

  topbarUser.parentElement.insertBefore(btn, topbarUser);
  bindThemeToggle(btn);
}

/**
 * Actualiza el SVG del botón y el aria-label según el tema.
 * Sol  = modo claro  → clic cambia a oscuro.
 * Luna = modo oscuro → clic cambia a claro.
 */
function _updateIcon(btn, currentTheme) {
  const label = currentTheme === "light"
    ? "Cambiar a modo oscuro"
    : "Cambiar a modo claro";
  btn.setAttribute("aria-label", label);
  btn.innerHTML = currentTheme === "light" ? _sunIcon() : _moonIcon();
}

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

function _moonIcon() {
  return `<svg aria-hidden="true" xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
    <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/>
  </svg>`;
}
```

> **Nota de inicialización:** el módulo `theme.js` **solo exporta funciones**, no se auto-inicializa. En la página de login, el entry point (`main-login.js`) llama `bindThemeToggle(document.getElementById("themeToggle"))`. En las páginas del dashboard, `initDashboardPage()` llama `setupThemeToggle()`.

### 3.6 Iconos SVG (referencia)

**Sol** (se muestra en modo claro):

```svg
<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
  <circle cx="12" cy="12" r="5"/>
  <line x1="12" y1="1"  x2="12" y2="3"/>
  <line x1="12" y1="21" x2="12" y2="23"/>
  <line x1="4.22" y1="4.22"  x2="5.64" y2="5.64"/>
  <line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/>
  <line x1="1"  y1="12" x2="3"  y2="12"/>
  <line x1="21" y1="12" x2="23" y2="12"/>
  <line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/>
  <line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/>
</svg>
```

**Luna** (se muestra en modo oscuro):

```svg
<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
  <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/>
</svg>
```

---

## 4. Estructura base del HTML

### 4.1 `<head>` común a todas las páginas

```html
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Sistema de Inteligencia Artificial</title>

  <!-- Favicon: emoji 🤖 como SVG inline en data URI -->
  <link rel="icon" href="data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><text y='.9em' font-size='90'>🤖</text></svg>">

  <!-- Fuentes Google -->
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@500;600&family=Inter:wght@400;500;600&family=IBM+Plex+Mono:wght@500&display=swap" rel="stylesheet">

  <!-- Script anti-flash (sección 3.1) -->
</head>
```

### 4.2 Reset global

```css
* { box-sizing: border-box; }

/* Elimina outline nativo en clic; :focus-visible lo restaura solo para teclado */
*:focus { outline: none; }

/* Elimina tap highlight en móvil/webkit */
* { -webkit-tap-highlight-color: transparent; }

html, body {
  margin: 0;
  padding: 0;
  height: 100%;
  background: var(--bg);
  color: var(--text);
  font-family: var(--font-body);
}
```

### 4.3 Fondo decorativo del body (login)

```css
body {
  background-image:
    radial-gradient(circle at 20% 15%, rgba(var(--accent-rgb), 0.05), transparent 40%),
    radial-gradient(circle at 85% 80%, rgba(var(--accent-rgb), 0.04), transparent 45%);
}
```

### 4.4 Registro del Service Worker

Al final del `<body>`, en todas las páginas:

```html
<script>
  if ("serviceWorker" in navigator) {
    navigator.serviceWorker.register("/sw.js").catch(() => {});
  }
</script>
```

---

## 5. Pantalla de login

### 5.1 Estructura HTML

La tarjeta de login contiene 5 pasos que se muestran/ocultan con la clase `.hidden`. Los inputs de email/password **no llevan atributo `name`** (seguridad: si JS falla, el form no envía datos en la URL).

```html
<main class="scene">
  <div class="card">
    <!-- Barra de estado vertical que se "llena" al autenticar -->
    <div class="status-bar" id="statusBar" aria-hidden="true"></div>

    <div class="card-content">
      <p class="eyebrow">Acceso restringido</p>
      <h1 class="title" id="title">Inicia sesión</h1>
      <p class="subtitle" id="subtitle">Este sitio solo admite cuentas autorizadas previamente.</p>

      <!-- Paso 1: login -->
      <form id="loginForm" class="form" novalidate>
        <div class="field">
          <label for="email">Correo electrónico</label>
          <input type="email" id="email" autocomplete="username" required>
        </div>
        <div class="field">
          <label for="password">Contraseña</label>
          <input type="password" id="password" autocomplete="current-password" required>
        </div>
        <p class="error" id="errorMsg" role="alert"></p>
        <button type="submit" id="submitBtn" class="submit-btn">
          <span class="btn-label">Iniciar sesión</span>
          <span class="btn-spinner" aria-hidden="true"></span>
        </button>
      </form>

      <!-- Paso 2: contraseña temporal (primer ingreso) -->
      <form id="newPasswordForm" class="form hidden" novalidate>
        <p class="notice">Primer ingreso: define tu nueva contraseña.</p>
        <div class="field">
          <label for="newPassword">Nueva contraseña</label>
          <input type="password" id="newPassword" autocomplete="new-password" required>
        </div>
        <div class="field">
          <label for="newPasswordConfirm">Confirma la contraseña</label>
          <input type="password" id="newPasswordConfirm" autocomplete="new-password" required>
        </div>
        <!-- Campo condicional de apodo -->
        <div class="field hidden" id="nicknameField">
          <label for="nickname">Apodo</label>
          <input type="text" id="nickname" autocomplete="nickname" maxlength="20" spellcheck="false">
          <p class="hint">De 3 a 20 caracteres: letras, números, guion o guion bajo.</p>
        </div>
        <p class="error" id="newPasswordError" role="alert"></p>
        <button type="submit" class="submit-btn">
          <span class="btn-label">Continuar</span>
          <span class="btn-spinner" aria-hidden="true"></span>
        </button>
      </form>

      <!-- Paso 3: configurar MFA (QR) -->
      <form id="mfaSetupForm" class="form hidden" novalidate>
        <p class="notice">Escanea el código con una app de autenticación…</p>
        <div class="qr-box" id="qrBox" role="img" aria-label="Código QR…"></div>
        <details class="secret-details">
          <summary>¿No puedes escanear?</summary>
          <code id="secretCode"></code>
        </details>
        <div class="field">
          <label for="mfaSetupCode">Código de 6 dígitos</label>
          <input type="text" class="code-input" inputmode="numeric" autocomplete="one-time-code" maxlength="6" pattern="[0-9]*" required>
        </div>
        <p class="error" id="mfaSetupError" role="alert"></p>
        <button type="submit" class="submit-btn">
          <span class="btn-label">Verificar y entrar</span>
          <span class="btn-spinner" aria-hidden="true"></span>
        </button>
        <button type="button" class="text-btn js-cancel">Cancelar</button>
      </form>

      <!-- Paso 4: código MFA (ingresos posteriores) -->
      <form id="mfaCodeForm" class="form hidden" novalidate>
        <div class="field">
          <label for="mfaCode">Código de tu app de autenticación</label>
          <input type="text" class="code-input" inputmode="numeric" autocomplete="one-time-code" maxlength="6" pattern="[0-9]*" required>
        </div>
        <p class="error" id="mfaCodeError" role="alert"></p>
        <button type="submit" class="submit-btn">
          <span class="btn-label">Verificar</span>
          <span class="btn-spinner" aria-hidden="true"></span>
        </button>
        <button type="button" class="text-btn js-cancel">Cancelar</button>
      </form>

      <!-- Paso 5: sesión iniciada -->
      <div id="authedPanel" class="authed-panel hidden">
        <p class="authed-check" aria-hidden="true">✓</p>
        <p class="authed-text">Acceso concedido</p>
        <p class="authed-nickname" id="authedNickname"></p>
        <p class="authed-email" id="authedEmail"></p>
        <button type="button" id="logoutBtn" class="text-btn">Cerrar sesión</button>
      </div>
    </div>
  </div>
</main>
```

### 5.2 CSS

```css
/* ---- Escena y tarjeta ---- */
.scene {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 24px;
}

.card {
  position: relative;
  width: 100%;
  max-width: 400px;
  background: var(--card);
  border: 1px solid var(--card-border);
  border-radius: 10px;
  overflow: hidden;
  box-shadow: 0 30px 60px -20px rgba(0, 0, 0, 0.5);
}

/* ---- Barra de estado vertical ---- */
.status-bar {
  position: absolute;
  top: 0;
  left: 0;
  width: 3px;
  height: 100%;
  background: var(--track);
}

.status-bar::after {
  content: "";
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 0%;
  background: var(--accent);
  transition: height 0.6s cubic-bezier(0.65, 0, 0.35, 1);
}

.status-bar.step1::after  { height: 35%; transition-duration: 1.2s; }
.status-bar.step2::after  { height: 70%; }
.status-bar.granted::after { height: 100%; }
.status-bar.denied::after  { height: 100%; background: var(--error); transition-duration: 0.3s; }

/* ---- Contenido de la tarjeta ---- */
.card-content { padding: 40px 36px 36px; }

.eyebrow {
  font-family: var(--font-mono);
  font-size: 11px;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  color: var(--accent);
  margin: 0 0 14px;
}

.title {
  font-family: var(--font-display);
  font-weight: 600;
  font-size: 28px;
  margin: 0 0 8px;
  letter-spacing: -0.01em;
}

.subtitle {
  font-size: 13.5px;
  line-height: 1.5;
  color: var(--text-muted);
  margin: 0 0 28px;
}

/* ---- Aviso destacado ---- */
.notice {
  font-size: 13px;
  color: var(--text-muted);
  background: rgba(var(--accent-rgb), 0.08);
  border: 1px solid rgba(var(--accent-rgb), 0.2);
  padding: 10px 12px;
  border-radius: 6px;
  margin: 0 0 20px;
}

/* ---- Formulario ---- */
.form { display: flex; flex-direction: column; }

.field {
  display: flex;
  flex-direction: column;
  margin-bottom: 16px;
}

.field label {
  font-family: var(--font-mono);
  font-size: 10.5px;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: var(--text-muted);
  margin-bottom: 8px;
}

.field input {
  background: var(--input-bg);
  border: 1px solid var(--card-border);
  border-radius: 6px;
  padding: 11px 12px;
  font-size: 14.5px;
  color: var(--text);
  font-family: var(--font-body);
  transition: border-color 0.15s ease, box-shadow 0.15s ease;
}

.field input:focus {
  outline: none;
  border-color: var(--accent);
  box-shadow: 0 0 0 3px rgba(var(--accent-rgb), 0.15);
}

.field input::placeholder { color: var(--input-placeholder); }

/* ---- Input de código MFA (6 dígitos) ---- */
.field input.code-input {
  font-family: var(--font-mono);
  font-size: 22px;
  letter-spacing: 0.5em;
  text-align: center;
  padding: 12px 12px 12px calc(12px + 0.5em);
}

/* ---- Mensaje de error ---- */
.error {
  font-size: 12.5px;
  color: var(--error);
  margin: 0 0 14px;
  min-height: 0;
  display: none;
}

.error.visible { display: block; }

/* ---- Botón principal ---- */
.submit-btn {
  position: relative;
  background: var(--accent);
  color: var(--btn-text);
  border: none;
  border-radius: 6px;
  padding: 12px;
  font-family: var(--font-body);
  font-weight: 600;
  font-size: 14px;
  cursor: pointer;
  margin-top: 6px;
  transition: background 0.15s ease, transform 0.1s ease;
}

.submit-btn:hover  { background: var(--accent-hover); }
.submit-btn:active { transform: scale(0.99); }
.submit-btn:disabled { cursor: default; opacity: 0.75; }

/* Spinner del botón */
.btn-spinner {
  display: none;
  position: absolute;
  right: 14px;
  top: 50%;
  width: 15px;
  height: 15px;
  margin-top: -7.5px;
  border: 2px solid rgba(28, 27, 26, 0.35);
  border-top-color: var(--btn-text);
  border-radius: 50%;
  animation: spin 0.7s linear infinite;
}

.submit-btn.loading .btn-spinner { display: block; }
.submit-btn.loading .btn-label    { opacity: 0.6; }

@keyframes spin { to { transform: rotate(360deg); } }

/* ---- Botón de texto (cancelar / cerrar sesión) ---- */
.text-btn {
  background: none;
  border: none;
  color: var(--text-muted);
  font-family: var(--font-mono);
  font-size: 11.5px;
  letter-spacing: 0.05em;
  text-decoration: underline;
  text-underline-offset: 3px;
  cursor: pointer;
  padding: 0;
  margin-top: 22px;
}

.text-btn:hover { color: var(--text); }

.form .text-btn { align-self: center; margin-top: 18px; }

/* ---- Utilidad ---- */
.hidden { display: none !important; }

/* ---- Panel de sesión iniciada ---- */
.authed-panel { text-align: center; padding: 8px 0 4px; }

.authed-check {
  font-size: 30px;
  color: var(--accent);
  margin: 0 0 10px;
  font-family: var(--font-display);
}

.authed-text { font-size: 15px; font-weight: 600; margin: 0 0 6px; }

.authed-email {
  font-family: var(--font-mono);
  font-size: 12.5px;
  color: var(--text-muted);
  margin: 0;
}

.authed-nickname {
  font-family: var(--font-display);
  font-size: 22px;
  font-weight: 600;
  margin: 0 0 4px;
  word-break: break-word;
}

/* ---- Componentes de MFA ---- */
.hint {
  font-size: 12px;
  line-height: 1.45;
  color: var(--text-muted);
  margin: 8px 0 0;
}

.qr-box {
  width: 184px;
  height: 184px;
  margin: 0 auto 14px;
  padding: 10px;
  background: #fff;
  border-radius: 8px;
}

.qr-box svg { display: block; width: 100%; height: 100%; }

.secret-details {
  margin: 0 0 18px;
  font-size: 12.5px;
  color: var(--text-muted);
  text-align: center;
}

.secret-details summary {
  cursor: pointer;
  font-family: var(--font-mono);
  font-size: 11.5px;
  letter-spacing: 0.04em;
  text-decoration: underline;
  text-underline-offset: 3px;
}

.secret-details summary:hover { color: var(--text); }

.secret-details code {
  display: block;
  margin-top: 10px;
  padding: 10px;
  background: var(--input-bg);
  border: 1px solid var(--card-border);
  border-radius: 6px;
  font-family: var(--font-mono);
  font-size: 12.5px;
  letter-spacing: 0.08em;
  color: var(--text);
  word-break: break-all;
  user-select: all;
}
```

---

## 6. Layout del dashboard

El dashboard usa un layout fijo: **topbar de 48 px** arriba + una fila con **sidebar de 240 px** + **content-area** que ocupa el resto.

```
┌─────────────────────────────────────────────┐
│ Topbar (48px, z-index 100)                   │
├──────────┬──────────────────────────────────┤
│ Sidebar  │ Content Area                       │
│ 240px    │ (scroll, padding 28px 32px)       │
│ z-index  │                                    │
│ 50       │                                    │
└──────────┴──────────────────────────────────┘
```

### 6.1 Revelado de la página

Las páginas del dashboard arrancan ocultas (`opacity: 0` en el script anti-flash). Tras validar la sesión, `revealPage()` añade la clase `.dashboard-ready`:

```css
body.dashboard-body {
  opacity: 0;
  pointer-events: none;
  overflow: hidden;
  background: var(--bg);
  color: var(--text);
  font-family: var(--font-body);
}

body.dashboard-body.dashboard-ready {
  opacity: 1;
  pointer-events: auto;
  overflow: auto;
}

/* Reset de outline para clic en el dashboard */
.dashboard-body *:focus {
  outline: none;
  box-shadow: none;
}
```

### 6.2 Estructura HTML

```html
<body class="dashboard-body">

  <header class="topbar" role="banner">
    <span class="topbar-brand">Sistema de Inteligencia Artificial</span>
    <span class="topbar-user" id="topbarUser">
      <!-- JS inyecta: dot de estado + nombre de usuario -->
      <!-- El botón de tema también lo inyecta setupThemeToggle() aquí -->
    </span>
  </header>

  <div class="dashboard-layout">

    <nav class="sidebar" id="sidebar" aria-label="Navegación principal">
      <div class="sidebar-top">
        <ul class="nav-list" role="list">
          <li>
            <a href="chat.html" class="nav-item nav-item--active" aria-current="page"
               data-tooltip="Chat">
              <svg class="nav-icon" aria-hidden="true" ...>...</svg>
              <span class="nav-label">Chat</span>
            </a>
          </li>
          <li>
            <a href="consumo.html" class="nav-item" data-tooltip="Consumo">
              <svg class="nav-icon" aria-hidden="true" ...>...</svg>
              <span class="nav-label">Consumo</span>
            </a>
          </li>
        </ul>
      </div>
      <div class="sidebar-bottom">
        <hr class="sidebar-divider">
        <button id="signOutBtn" class="nav-signout">
          <svg class="signout-icon" aria-hidden="true" ...>...</svg>
          <span class="nav-label">Cerrar sesión</span>
        </button>
      </div>
    </nav>

    <!-- Oreja (colapsar/expandir desktop) -->
    <button class="sidebar-ear" id="sidebarEar"
            aria-controls="sidebar" aria-expanded="true" aria-label="Colapsar menú">
      <svg class="sidebar-ear__icon" aria-hidden="true" ...>...</svg>
    </button>

    <!-- Hamburguesa (móvil) -->
    <button class="sidebar-toggle" id="sidebarToggle"
            aria-controls="sidebar" aria-expanded="false" aria-label="Abrir menú">☰</button>

    <main class="content-area" id="contentArea">
      <section id="section-chat" class="content-section" hidden>
        <h1>Chat</h1>
        <p class="section-placeholder">...</p>
      </section>
      <section id="section-consumo" class="content-section" hidden>
        <h1>Consumo</h1>
        <p class="section-placeholder">...</p>
      </section>
    </main>

  </div>

  <!-- Modal offline (sección 8) -->
</body>
```

### 6.3 CSS — Topbar

```css
.topbar {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  height: 48px;
  z-index: 100;                   /* sobre Sidebar (50) y Content Area */
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 20px;
  background: var(--card);
  border-bottom: 1px solid var(--card-border, #34302B);
}

.topbar-brand {
  font-family: var(--font-display);
  font-weight: 600;
  font-size: 13px;
  color: var(--accent);
  letter-spacing: -0.01em;
  white-space: nowrap;
}

.topbar-user {
  font-family: var(--font-display);
  font-size: 13.5px;
  color: var(--text);
  max-width: 260px;
  display: flex;
  align-items: center;
  gap: 8px;
}

.topbar-username {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
```

### 6.4 CSS — Layout y sidebar

```css
.dashboard-layout {
  display: flex;
  position: fixed;
  top: 48px;        /* justo debajo del Topbar */
  left: 0;
  right: 0;
  bottom: 0;
}

.sidebar {
  flex: 0 0 240px;                  /* 240 px ancho fijo */
  width: 240px;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  background: var(--card);
  border-right: 1px solid var(--card-border, #34302B);
  overflow: hidden;
  z-index: 50;
  transition: flex-basis 0.25s ease, width 0.25s ease, transform 0.25s ease;
}

.sidebar-top { padding: 12px 0 0; }

.sidebar-logo {
  display: block;
  font-family: var(--font-display);
  font-weight: 600;
  font-size: 14px;
  color: var(--text-muted);
  letter-spacing: 0.06em;
  text-transform: uppercase;
  padding: 0 20px 16px;
  border-bottom: 1px solid var(--card-border, #34302B);
  margin-bottom: 8px;
}

/* ---- Lista de navegación ---- */
.nav-list { list-style: none; margin: 0; padding: 8px 8px; }
.nav-list li { margin: 2px 0; }

.nav-icon {
  flex-shrink: 0;
  width: 16px;
  height: 16px;
  opacity: 0.7;
  transition: opacity 0.15s ease;
}

.nav-item:hover .nav-icon,
.nav-item[aria-current="page"] .nav-icon,
.nav-item.nav-item--active .nav-icon {
  opacity: 1;
}

.nav-item {
  display: flex;
  align-items: center;
  gap: 10px;
  width: 100%;
  background: none;
  border: none;
  border-radius: 6px;
  padding: 9px 12px;
  text-align: left;
  font-family: var(--font-body);
  font-size: 14px;
  color: var(--text-muted);
  cursor: pointer;
  text-decoration: none;
  transition: background 0.15s ease, color 0.15s ease;
  white-space: nowrap;
  overflow: hidden;
}

.nav-label {
  transition: opacity 0.2s ease, width 0.25s ease;
  overflow: hidden;
}

.nav-item:hover {
  background: rgba(255, 255, 255, 0.1);
  color: var(--text);
}

/* Ítem activo */
.nav-item[aria-current="page"],
.nav-item.is-active,
.nav-item.nav-item--active {
  background: rgba(var(--accent-rgb), 0.12);
  color: var(--accent);
  font-weight: 600;
}

/* ---- Pie del sidebar — cerrar sesión ---- */
.sidebar-bottom { padding: 0 8px 16px; }

.sidebar-divider {
  border: none;
  border-top: 1px solid var(--card-border, #34302B);
  margin: 0 4px 12px;
}

.nav-signout {
  display: flex;
  align-items: center;
  gap: 8px;
  width: 100%;
  background: none;
  border: none;
  border-radius: 6px;
  padding: 9px 12px;
  text-align: left;
  font-family: var(--font-body);
  font-size: 14px;
  color: var(--text-muted);
  cursor: pointer;
  transition: background 0.15s ease, color 0.15s ease;
}

.nav-signout:hover {
  background: rgba(217, 105, 90, 0.12);
  color: #D9695A;
}

.signout-icon {
  flex-shrink: 0;
  width: 15px;
  height: 15px;
  opacity: 0.7;
}
```

### 6.5 CSS — Content area

```css
.content-area {
  flex: 1;
  overflow-y: auto;
  padding: 28px 32px;
  background: var(--bg);
}

.content-section { display: block; }
.content-section[hidden] { display: none; }

.content-section h1 {
  font-family: var(--font-display);
  font-weight: 600;
  font-size: 26px;
  letter-spacing: -0.01em;
  margin: 0 0 24px;
  color: var(--text);
}

.section-placeholder,
.welcome-intro {
  font-size: 14px;
  color: var(--text-muted);
  line-height: 1.6;
  margin: 0;
}
```

### 6.6 Iconos SVG de navegación

**Chat:**

```svg
<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
  <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>
</svg>
```

**Consumo:**

```svg
<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
  <line x1="18" y1="20" x2="18" y2="10"/>
  <line x1="12" y1="20" x2="12" y2="4"/>
  <line x1="6"  y1="20" x2="6"  y2="14"/>
</svg>
```

**Cerrar sesión:**

```svg
<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
  <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/>
  <polyline points="16 17 21 12 16 7"/>
  <line x1="21" y1="12" x2="9" y2="12"/>
</svg>
```

**Oreja (chevón):**

```svg
<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
  <polyline points="15 18 9 12 15 6"/>
</svg>
```

---

## 7. Sidebar colapsable y responsive

### 7.1 Oreja de colapso (desktop)

Botón flotante pegado al borde derecho del sidebar. Al colapsar, el sidebar pasa de 240 px a 56 px y los labels se ocultan; la flecha rota 180°.

```css
.sidebar-ear {
  position: absolute;
  top: 50%;
  left: 240px;
  transform: translateY(-50%) translateX(-50%);
  z-index: 60;
  width: 24px;
  height: 48px;
  background: var(--card);
  border: 1px solid var(--card-border, #34302B);
  border-left: none;
  border-radius: 0 8px 8px 0;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  color: var(--text-muted);
  transition: left 0.25s ease, background 0.15s ease, color 0.15s ease;
}

.sidebar-ear:hover { background: var(--bg); color: var(--accent); }

.sidebar-ear__icon {
  width: 14px;
  height: 14px;
  transition: transform 0.25s ease;
}

/* Flecha apunta a la derecha cuando está colapsado */
.dashboard-layout.sidebar-is-collapsed .sidebar-ear__icon {
  transform: rotate(180deg);
}

/* La oreja se desplaza al colapsar */
.dashboard-layout.sidebar-is-collapsed .sidebar-ear { left: 56px; }
```

### 7.2 Estado colapsado

```css
.sidebar--collapsed {
  flex: 0 0 56px;
  width: 56px;
  overflow: visible;
}

.sidebar--collapsed .nav-label {
  opacity: 0;
  width: 0;
  pointer-events: none;
}

.sidebar--collapsed .nav-item {
  justify-content: center;
  gap: 0;
  padding: 9px 0;
  position: relative;
}

.sidebar--collapsed .nav-signout {
  justify-content: center;
  gap: 0;
  padding: 9px 0;
}

.sidebar--collapsed .nav-icon,
.sidebar--collapsed .signout-icon {
  opacity: 0.7;
  margin: 0 auto;
}

/* Tooltip en ítems colapsados */
.sidebar--collapsed .nav-item::after {
  content: attr(data-tooltip);
  position: absolute;
  left: calc(100% + 14px);
  top: 50%;
  transform: translateY(-50%);
  background: var(--card);
  border: 1px solid var(--card-border, #34302B);
  border-radius: 6px;
  padding: 5px 10px;
  font-size: 12px;
  color: var(--text);
  white-space: nowrap;
  pointer-events: none;
  opacity: 0;
  transition: opacity 0.15s ease;
  z-index: 200;
  box-shadow: 0 4px 12px rgba(0,0,0,0.3);
}

.sidebar--collapsed .nav-item:hover::after { opacity: 1; }
```

> El HTML de cada `<a class="nav-item">` debe incluir `data-tooltip="Chat"` (o el nombre del ítem) para que el tooltip funcione.

### 7.3 Hamburguesa (móvil)

```css
.sidebar-toggle {
  display: none;            /* oculto en desktop */
  position: fixed;
  top: 10px;
  left: 12px;
  z-index: 200;
  background: none;
  border: 1px solid var(--card-border, #34302B);
  border-radius: 6px;
  width: 32px;
  height: 32px;
  font-size: 16px;
  line-height: 1;
  color: var(--text);
  cursor: pointer;
  align-items: center;
  justify-content: center;
}
```

### 7.4 Responsive — viewport < 768 px

```css
@media (max-width: 767px) {
  .sidebar {
    position: fixed;
    top: 48px;
    left: 0;
    bottom: 0;
    transform: translateX(-100%);
    box-shadow: 4px 0 24px rgba(0, 0, 0, 0.4);
  }

  /* Ocultar oreja en móvil */
  .sidebar-ear { display: none; }

  /* Sidebar visible al activar toggle */
  .sidebar.sidebar--open { transform: translateX(0); }

  .content-area { padding: 16px; }

  /* Mostrar hamburguesa en móvil */
  .sidebar-toggle { display: flex; }
}
```

### 7.5 Lógica JavaScript

```js
const STORAGE_KEY = "sidebar-collapsed";

/**
 * Listener del botón hamburguesa para móvil.
 * Alterna .sidebar--open en #sidebar y aria-expanded en el toggle.
 */
export function setupSidebarToggle() {
  const toggle  = document.getElementById("sidebarToggle");
  const sidebar = document.getElementById("sidebar");
  if (!toggle || !sidebar) return;

  toggle.addEventListener("click", () => {
    const isOpen = sidebar.classList.toggle("sidebar--open");
    toggle.setAttribute("aria-expanded", isOpen ? "true" : "false");
  });
}

/**
 * Listener del botón "oreja" para colapsar/expandir en desktop.
 * Persiste el estado en localStorage ("sidebar-collapsed").
 */
export function setupSidebarEar() {
  const ear     = document.getElementById("sidebarEar");
  const sidebar = document.getElementById("sidebar");
  const layout  = document.querySelector(".dashboard-layout");
  if (!ear || !sidebar) return;

  // Restaurar estado guardado
  const collapsed = localStorage.getItem(STORAGE_KEY) === "true";
  if (collapsed) {
    sidebar.classList.add("sidebar--collapsed");
    layout?.classList.add("sidebar-is-collapsed");
    ear.setAttribute("aria-expanded", "false");
    ear.setAttribute("aria-label", "Expandir menú");
  }

  ear.addEventListener("click", () => {
    const isCollapsed = sidebar.classList.toggle("sidebar--collapsed");
    layout?.classList.toggle("sidebar-is-collapsed", isCollapsed);
    ear.setAttribute("aria-expanded", isCollapsed ? "false" : "true");
    ear.setAttribute("aria-label", isCollapsed ? "Expandir menú" : "Colapsar menú");
    localStorage.setItem(STORAGE_KEY, isCollapsed ? "true" : "false");
  });
}
```

---

## 8. Indicador de conectividad y modal offline

### 8.1 Dot de estado (online/offline)

Punto de 8 px en el topbar. Verde pulsante cuando hay conexión, rojo estático (o pulsante suave) cuando no.

```css
.online-dot {
  flex-shrink: 0;
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: #4ADE80;
  box-shadow: 0 0 0 0 rgba(74, 222, 128, 0.5);
  animation: pulse-dot 2s cubic-bezier(0.455, 0.03, 0.515, 0.955) infinite;
  transition: background 0.3s ease, box-shadow 0.3s ease;
}

@keyframes pulse-dot {
  0%   { box-shadow: 0 0 0 0   rgba(74, 222, 128, 0.55); }
  60%  { box-shadow: 0 0 0 6px rgba(74, 222, 128, 0);    }
  100% { box-shadow: 0 0 0 0   rgba(74, 222, 128, 0);    }
}

/* ---- Offline (rojo) ---- */
.online-dot.dot--offline {
  background: #F87171;
  box-shadow: 0 0 0 0 rgba(248, 113, 113, 0);
  animation: none;
}

@media (prefers-reduced-motion: no-preference) {
  .online-dot.dot--offline {
    animation: pulse-dot-offline 2s cubic-bezier(0.455, 0.03, 0.515, 0.955) infinite;
  }
}

@keyframes pulse-dot-offline {
  0%   { box-shadow: 0 0 0 0   rgba(248, 113, 113, 0.55); }
  60%  { box-shadow: 0 0 0 6px rgba(248, 113, 113, 0);    }
  100% { box-shadow: 0 0 0 0   rgba(248, 113, 113, 0);    }
}
```

### 8.2 HTML del modal offline

```html
<div id="offlineModal" class="offline-modal" role="alertdialog" aria-modal="true"
     aria-labelledby="offlineModalTitle" aria-describedby="offlineModalBody">
  <div class="offline-modal__card">
    <span class="offline-modal__icon" aria-hidden="true">🌐</span>
    <h2 class="offline-modal__title" id="offlineModalTitle">Sin conexión a internet</h2>
    <p class="offline-modal__body" id="offlineModalBody">
      La aplicación no puede comunicarse con el servidor.<br>
      Esperando que se restablezca la conexión…
    </p>
    <div class="offline-modal__status">
      <span class="offline-modal__spinner" aria-hidden="true"></span>
      <span>Reconectando…</span>
    </div>
    <hr class="offline-modal__divider">
    <button type="button" id="offlineSignOutBtn" class="offline-modal__btn">
      Cerrar sesión ahora
    </button>
  </div>
</div>
```

### 8.3 CSS del modal

```css
.offline-modal {
  display: none;
  position: fixed;
  inset: 0;
  z-index: 1000;
  align-items: center;
  justify-content: center;
  background: rgba(0, 0, 0, 0.85);
  backdrop-filter: blur(4px);
  -webkit-backdrop-filter: blur(4px);
  animation: fade-in 0.2s ease;
  width: 100vw;
  height: 100vh;
  top: 0;
  left: 0;
}

.offline-modal.offline-modal--visible { display: flex; }

@keyframes fade-in {
  from { opacity: 0; }
  to   { opacity: 1; }
}

.offline-modal__card {
  background: var(--card);
  border: 1px solid var(--card-border, #34302B);
  border-radius: 14px;
  padding: 36px 32px 28px;
  max-width: 360px;
  width: calc(100% - 40px);
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 12px;
  text-align: center;
  box-shadow: 0 24px 64px rgba(0, 0, 0, 0.5);
  animation: slide-up 0.22s cubic-bezier(0.34, 1.56, 0.64, 1);
}

@keyframes slide-up {
  from { transform: translateY(16px); opacity: 0; }
  to   { transform: translateY(0);    opacity: 1; }
}

.offline-modal__icon { font-size: 40px; line-height: 1; margin-bottom: 4px; }

.offline-modal__title {
  font-family: var(--font-display);
  font-weight: 600;
  font-size: 18px;
  color: var(--text);
  margin: 0;
}

.offline-modal__body {
  font-family: var(--font-body);
  font-size: 14px;
  color: var(--text-muted);
  line-height: 1.55;
  margin: 0;
}

.offline-modal__spinner {
  width: 20px;
  height: 20px;
  border: 2px solid rgba(255,255,255,0.15);
  border-top-color: var(--accent);
  border-radius: 50%;
  animation: spin 0.8s linear infinite;
  flex-shrink: 0;
}

.offline-modal__status {
  display: flex;
  align-items: center;
  gap: 8px;
  font-family: var(--font-body);
  font-size: 13px;
  color: var(--text-muted);
}

.offline-modal__divider {
  width: 100%;
  border: none;
  border-top: 1px solid var(--card-border, #34302B);
  margin: 4px 0;
}

.offline-modal__btn {
  width: 100%;
  padding: 10px 16px;
  background: none;
  border: 1px solid var(--card-border, #34302B);
  border-radius: 8px;
  font-family: var(--font-body);
  font-size: 14px;
  color: var(--text-muted);
  cursor: pointer;
  transition: background 0.15s ease, color 0.15s ease;
}

.offline-modal__btn:hover {
  background: rgba(217, 105, 90, 0.1);
  color: #D9695A;
  border-color: #D9695A;
}
```

### 8.4 Lógica JavaScript — topbar

```js
import { truncateDisplay } from "./utils.js";

/**
 * Rellena #topbarUser con un dot de estado + nombre/email truncado.
 */
export function renderTopbar(nickname, email) {
  const el = document.getElementById("topbarUser");
  if (!el) return;

  const displayName = nickname
    ? truncateDisplay(nickname, 30)
    : truncateDisplay(email, 40);

  const dot = document.createElement("span");
  dot.className = "online-dot";
  dot.setAttribute("aria-hidden", "true");

  const name = document.createElement("span");
  name.className = "topbar-username";
  name.textContent = displayName;

  el.innerHTML = "";
  el.appendChild(dot);
  el.appendChild(name);
}

/**
 * Actualiza el dot de estado.
 * @param {boolean} isOnline - true = verde, false = rojo
 */
export function setOnlineStatus(isOnline) {
  const dot = document.querySelector("#topbarUser .online-dot");
  if (!dot) return;

  if (isOnline) {
    dot.classList.remove("dot--offline");
    dot.removeAttribute("title");
  } else {
    dot.classList.add("dot--offline");
    dot.setAttribute("title", "Sin conexión");
  }
}
```

### 8.5 Lógica JavaScript — monitor de conectividad

```js
/**
 * Comprueba conectividad real con un fetch a un servidor externo.
 * Usa mode "no-cors" para evitar errores CORS — lanza excepción solo
 * si realmente no hay red.
 */
async function checkRealConnectivity() {
  try {
    await fetch("https://1.1.1.1/cdn-cgi/trace", {
      method: "GET",
      mode: "no-cors",
      cache: "no-store",
      signal: AbortSignal.timeout(4000),
    });
    return true;
  } catch {
    return false;
  }
}

function showOfflineModal() {
  document.getElementById("offlineModal")?.classList.add("offline-modal--visible");
}

function hideOfflineModal() {
  document.getElementById("offlineModal")?.classList.remove("offline-modal--visible");
}

/**
 * Inicia el monitor de conectividad.
 * - Offline → dot rojo + modal bloqueante.
 * - Online → revalida sesión: válida = oculta modal + dot verde;
 *            expirada = redirige a index.html.
 * - Polling cada 15 s (los eventos nativos no siempre disparan).
 */
function startConnectivityMonitor(pool) {
  let isOnline = null;

  async function applyOnlineState(online) {
    if (online === isOnline) return;
    isOnline = online;

    if (!online) {
      setOnlineStatus(false);
      showOfflineModal();
    } else {
      validateSession(pool, () => {
        setOnlineStatus(true);
        hideOfflineModal();
      }, () => {
        window.location.href = "index.html";
      });
    }
  }

  async function poll() {
    const online = await checkRealConnectivity();
    await applyOnlineState(online);
  }

  document.getElementById("offlineSignOutBtn")?.addEventListener("click", () => signOut(pool));

  window.addEventListener("offline", () => applyOnlineState(false));
  window.addEventListener("online",  () => poll());

  const pollTimer = setInterval(poll, 15_000);
  window.addEventListener("beforeunload", () => clearInterval(pollTimer), { once: true });

  poll(); // estado inicial
}
```

---

## 9. Panel de chat

El panel de chat se inyecta dinámicamente con `initChatAgent()` dentro de `#section-chat`. El content-area en `chat.html` usa la clase `.content-area--chat` (sin padding) para que el chat ocupe toda la altura.

### 9.1 Configuración

```js
const CHAT_CONFIG = Object.freeze({
  API_ENDPOINT: "https://...execute-api...amazonaws.com/prod-demo/api/v1/base-de-conocimiento",
  MESSAGE_FIELD: "prompt",   // campo que espera la Lambda
  AVATAR_USER:  "Tú",
  AVATAR_AGENT: "IA",
});
```

### 9.2 Plantilla HTML (inyectada por JS)

```html
<div class="chat-shell">

  <!-- Sub-header del agente -->
  <div class="chat-agent-header">
    <div class="chat-agent-logo">
      <svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.5"
           stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <polyline points="4 12 10 18 20 6"/>
      </svg>
    </div>
    <div class="chat-agent-info">
      <span class="chat-agent-name">Base de conocimiento</span>
    </div>
  </div>

  <!-- Mensajes -->
  <div class="chat-messages" id="chatMessages" role="log" aria-live="polite"
       aria-label="Conversación">
    <div class="chat-empty" id="chatEmptyState">
      <div class="chat-empty-icon" aria-hidden="true">
        <svg width="26" height="26" viewBox="0 0 24 24" fill="none"
             stroke="currentColor" stroke-width="1.5" stroke-linecap="round">
          <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>
        </svg>
      </div>
      <h2 class="chat-empty-title">¿En qué puedo ayudarte?</h2>
      <p class="chat-empty-body">Escribe tu mensaje para iniciar una conversación con el agente.</p>
    </div>
  </div>

  <!-- Input -->
  <div class="chat-footer">
    <div class="chat-input-row">
      <textarea id="chatInput" class="chat-textarea"
                placeholder="Escribe tu mensaje…" rows="1"
                aria-label="Mensaje" aria-multiline="true"></textarea>
      <button class="chat-send-btn" id="chatSendBtn" disabled
              aria-label="Enviar mensaje" title="Enviar">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor"
             stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"
             aria-hidden="true">
          <line x1="22" y1="2" x2="11" y2="13"/>
          <polygon points="22 2 15 22 11 13 2 9 22 2"/>
        </svg>
      </button>
    </div>
    <p class="chat-footer-hint">
      <kbd>Enter</kbd> para enviar · <kbd>Shift+Enter</kbd> nueva línea
    </p>
  </div>

</div>
```

### 9.3 CSS

```css
/* ---- Content area en chat (sin padding) ---- */
.content-area--chat {
  padding: 0;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

#section-chat {
  display: flex;
  flex-direction: column;
  height: 100%;
  padding: 0;
  overflow: hidden;
}

#section-chat[hidden] { display: none; }

/* ---- Shell ---- */
.chat-shell {
  display: grid;
  grid-template-rows: auto 1fr auto;
  height: 100%;
  max-width: 780px;
  width: 100%;
  margin: 0 auto;
  padding: 0 24px;
}

/* ---- Sub-header ---- */
.chat-agent-header {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 20px 0 16px;
  border-bottom: 1px solid var(--card-border);
}

.chat-agent-logo {
  width: 34px;
  height: 34px;
  border-radius: 8px;
  background: var(--accent);
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.chat-agent-logo svg { width: 18px; height: 18px; }

.chat-agent-name {
  font-family: var(--font-display);
  font-size: 1rem;
  font-weight: 600;
  letter-spacing: -0.01em;
  color: var(--text);
}

/* ---- Área de mensajes ---- */
.chat-messages {
  overflow-y: auto;
  padding: 24px 0;
  display: flex;
  flex-direction: column;
  gap: 18px;
  scroll-behavior: smooth;
  scrollbar-gutter: stable;
  padding-right: 12px;
}

.chat-messages::-webkit-scrollbar { width: 4px; }
.chat-messages::-webkit-scrollbar-track { background: transparent; }
.chat-messages::-webkit-scrollbar-thumb {
  background: var(--card-border);
  border-radius: 4px;
}

/* ---- Estado vacío ---- */
.chat-empty {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 12px;
  text-align: center;
  color: var(--text-muted);
  animation: chatFadeIn 0.4s ease;
  padding: 40px 0;
}

.chat-empty-icon {
  width: 52px;
  height: 52px;
  border: 1px solid var(--card-border);
  border-radius: 14px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: var(--accent);
  margin-bottom: 4px;
}

.chat-empty-title {
  font-family: var(--font-display);
  font-weight: 600;
  font-size: 1.1rem;
  color: var(--text);
  margin: 0;
}

.chat-empty-body {
  font-family: var(--font-body);
  font-size: 13px;
  max-width: 280px;
  line-height: 1.6;
  margin: 0;
}

/* ---- Burbujas ---- */
.chat-bubble {
  display: flex;
  flex-direction: column;
  animation: chatSlideUp 0.2s ease;
}

.chat-bubble-inner {
  display: flex;
  gap: 10px;
  align-items: flex-start;
}

.chat-bubble--user .chat-bubble-inner { flex-direction: row-reverse; }

.chat-avatar {
  width: 28px;
  height: 28px;
  border-radius: 6px;
  flex-shrink: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 11px;
  font-weight: 600;
  font-family: var(--font-display);
  margin-top: 3px;
  letter-spacing: 0.02em;
}

.chat-bubble--user .chat-avatar {
  background: var(--card-border);
  color: var(--text-muted);
}

.chat-bubble--agent .chat-avatar {
  background: var(--accent);
  color: #fff;
}

.chat-content {
  max-width: 80%;
  padding: 10px 14px;
  border-radius: 10px;
  border: 1px solid var(--card-border);
  white-space: pre-wrap;
  word-break: break-word;
  font-family: var(--font-body);
  font-size: 14px;
  line-height: 1.7;
}

.chat-bubble--user .chat-content,
.chat-bubble--agent .chat-content {
  background: var(--card);
  color: var(--text);
}

/* ---- Timestamp ---- */
.chat-timestamp {
  display: block;
  font-size: 10.5px;
  color: var(--text-muted);
  margin-top: 4px;
  text-align: right;
  white-space: nowrap;
}

/* ---- Cursor de streaming ---- */
.chat-cursor {
  display: inline-block;
  width: 2px;
  height: 14px;
  background: var(--accent);
  margin-left: 2px;
  vertical-align: middle;
  animation: chatBlink 0.7s step-end infinite;
}

/* ---- Indicador de escritura ---- */
.chat-typing {
  display: flex;
  gap: 5px;
  align-items: center;
  padding: 12px 14px;
  width: fit-content;
}

.chat-typing span {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: var(--text-muted);
  animation: chatBounce 1.2s ease infinite;
}

.chat-typing span:nth-child(2) { animation-delay: 0.2s; }
.chat-typing span:nth-child(3) { animation-delay: 0.4s; }

/* ---- Error ---- */
.chat-error {
  font-size: 12.5px;
  color: var(--error);
  padding: 8px 14px;
  border: 1px solid rgba(217, 105, 90, 0.3);
  background: rgba(217, 105, 90, 0.08);
  border-radius: 8px;
  max-width: 80%;
  margin-left: 38px;
}

/* ---- Footer / Input ---- */
.chat-footer {
  padding: 14px 0 20px;
  border-top: 1px solid var(--card-border);
}

.chat-input-row {
  display: flex;
  gap: 10px;
  align-items: flex-end;
  background: var(--card);
  border: 1px solid var(--card-border);
  border-radius: 10px;
  padding: 10px 10px 10px 16px;
  transition: border-color 0.2s ease;
}

.chat-input-row:focus-within { border-color: var(--accent); }

.chat-textarea {
  flex: 1;
  background: transparent;
  border: none;
  outline: none;
  color: var(--text);
  font-family: var(--font-body);
  font-size: 14px;
  line-height: 1.6;
  resize: none;
  min-height: 22px;
  max-height: 160px;
  overflow-y: auto;
}

.chat-textarea::placeholder { color: var(--text-muted); }

.chat-send-btn {
  width: 32px;
  height: 32px;
  border-radius: 7px;
  border: none;
  background: var(--accent);
  color: #fff;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  transition: opacity 0.15s ease, transform 0.1s ease;
}

.chat-send-btn:hover:not(:disabled) { opacity: 0.82; }
.chat-send-btn:active:not(:disabled) { transform: scale(0.93); }
.chat-send-btn:disabled { opacity: 0.25; cursor: not-allowed; }
.chat-send-btn svg { width: 15px; height: 15px; }

.chat-footer-hint {
  text-align: center;
  font-family: var(--font-body);
  font-size: 11px;
  color: var(--text-muted);
  margin-top: 9px;
}

.chat-footer-hint kbd {
  background: var(--card-border);
  border-radius: 3px;
  padding: 1px 5px;
  font-family: var(--font-mono);
  font-size: 10px;
  color: var(--text-muted);
}

/* ---- Responsive ---- */
@media (max-width: 767px) {
  .chat-shell { padding: 0 12px; }
  .chat-content { max-width: 90%; }
}
```

### 9.4 Animaciones del chat

```css
@keyframes chatFadeIn  { from { opacity: 0; } to { opacity: 1; } }
@keyframes chatSlideUp { from { opacity: 0; transform: translateY(6px); } to { opacity: 1; transform: translateY(0); } }
@keyframes chatBlink   { 50% { opacity: 0; } }
@keyframes chatBounce {
  0%, 80%, 100% { transform: translateY(0); }
  40%           { transform: translateY(-5px); background: var(--accent); }
}
```

### 9.5 Lógica JavaScript — inicialización

```js
export function initChatAgent() {
  const section = document.getElementById("section-chat");
  if (!section) return;

  // Inyectar HTML del panel
  section.innerHTML = CHAT_HTML;

  const messagesEl = document.getElementById("chatMessages");
  const inputEl     = document.getElementById("chatInput");
  const sendBtn     = document.getElementById("chatSendBtn");

  let sessionId   = crypto.randomUUID();
  let isStreaming = false;

  // ... (eventos de input, send, auto-resize)

  // Enter envía, Shift+Enter nueva línea
  inputEl.addEventListener("keydown", (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      send();
    }
  });

  // Auto-resize del textarea (max 160px)
  inputEl.addEventListener("input", () => {
    inputEl.style.height = "auto";
    inputEl.style.height = Math.min(inputEl.scrollHeight, 160) + "px";
    sendBtn.disabled = !inputEl.value.trim() || isStreaming;
  });
}
```

### 9.6 Iconos SVG del chat

**Logo del agente (check):**

```svg
<svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
  <polyline points="4 12 10 18 20 6"/>
</svg>
```

**Estado vacío (burbuja):**

```svg
<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round">
  <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>
</svg>
```

**Botón enviar (paper plane):**

```svg
<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
  <line x1="22" y1="2" x2="11" y2="13"/>
  <polygon points="22 2 15 22 11 13 2 9 22 2"/>
</svg>
```

---

## 10. Helpers de UI y utilidades

### 10.1 utils.js — funciones puras

```js
/**
 * Trunca un string a maxLen caracteres; añade "…" si se trunca.
 * @param {string} str
 * @param {number} maxLen
 * @returns {string}
 */
export function truncateDisplay(str, maxLen) {
  if (!str) return "";
  if (str.length <= maxLen) return str;
  return str.slice(0, maxLen) + "\u2026";
}
```

### 10.2 ui.js — helpers de DOM

```js
/**
 * Muestra un mensaje de error en el elemento dado.
 */
export function showError(el, message) {
  el.textContent = message;
  el.classList.add("visible");
}

/**
 * Limpia el mensaje de error de un elemento.
 */
export function clearError(el) {
  el.textContent = "";
  el.classList.remove("visible");
}

/**
 * Muestra la página (quita el estado de carga oculta).
 * Se llama tras validar la sesión en páginas protegidas.
 * Sin transición — el reveal es instantáneo.
 */
export function revealPage() {
  document.documentElement.style.opacity = '';
  document.body.classList.add("dashboard-ready");
}
```

### 10.3 topbar.js — render del usuario

Ver sección 8.4 (`renderTopbar` y `setOnlineStatus`).

### 10.4 Inicialización de páginas protegidas

```js
import { createUserPool } from "../auth/cognito.js";
import { validateSession, signOut } from "../auth/session.js";
import { renderTopbar, setOnlineStatus } from "../shared/topbar.js";
import { setupSidebarToggle, setupSidebarEar } from "../shared/sidebar.js";
import { revealPage } from "../shared/ui.js";
import { setupThemeToggle } from "../shared/theme.js";

export function initDashboardPage(userPool) {
  const pool = userPool ?? createUserPool();

  validateSession(pool, (claims) => {
    revealPage();
    renderTopbar(claims.nickname, claims.email);
    setupThemeToggle();
    setupSidebarToggle();
    setupSidebarEar();
    startConnectivityMonitor(pool);

    document.getElementById("signOutBtn")?.addEventListener("click", () => signOut(pool));
  }, () => {
    window.location.href = "index.html";
  });
}
```

---

## 11. Generación de QR

Usa la librería `qrcode-generator` (1.4.4). Genera un SVG inline con `shape-rendering="crispEdges"`.

```js
import qrcodeLib from "qrcode-generator";

const qrcode = typeof qrcodeLib === "function" ? qrcodeLib : qrcodeLib.default;

/**
 * Dibuja un código QR SVG en el contenedor dado.
 * @param {HTMLElement} container - Elemento donde se inyecta el SVG
 * @param {string} text          - Texto/URI a codificar (ej. otpauth://)
 */
export function renderQr(container, text) {
  const qr = qrcode(0, "M");   // tipo 0 = auto, nivel "M"
  qr.addData(text);
  qr.make();

  const count = qr.getModuleCount();
  const quiet = 2;
  const size  = count + quiet * 2;
  let path = "";

  for (let r = 0; r < count; r++) {
    for (let c = 0; c < count; c++) {
      if (qr.isDark(r, c)) path += `M${c + quiet} ${r + quiet}h1v1h-1z`;
    }
  }

  container.innerHTML =
    `<svg viewBox="0 0 ${size} ${size}" shape-rendering="crispEdges" xmlns="http://www.w3.org/2000/svg">` +
    `<rect width="${size}" height="${size}" fill="#fff"/>` +
    `<path d="${path}" fill="#1C1B1A"/></svg>`;
}
```

> El contenedor `.qr-box` tiene fondo blanco fijo (`#fff`) para que el QR sea legible en ambos temas. El color del módulo es `#1C1B1A` (dark hardcodeado).

---

## 12. Accesibilidad

### 12.1 Focus visible (solo teclado)

El outline nativo se elimina en clic (`*:focus { outline: none; }`) y se restaura solo para navegación con teclado mediante `:focus-visible`:

```css
/* Login */
button:focus-visible,
summary:focus-visible {
  outline: 2px solid var(--accent);
  outline-offset: 3px;
}

/* Dashboard */
.dashboard-body .nav-item:focus-visible,
.dashboard-body .nav-signout:focus-visible,
.dashboard-body .sidebar-toggle:focus-visible,
.dashboard-body .sidebar-ear:focus-visible {
  outline: 2px solid var(--accent) !important;
  outline-offset: 2px;
  box-shadow: none;
}

.sidebar-ear:focus-visible {
  outline: 2px solid var(--accent);
  outline-offset: 2px;
}

.offline-modal__btn:focus-visible {
  outline: 2px solid var(--accent);
  outline-offset: 2px;
}
```

### 12.2 Reduced motion

```css
@media (prefers-reduced-motion: reduce) {
  /* Login */
  .status-bar::after, .submit-btn, .btn-spinner {
    transition: none;
    animation: none;
  }
  /* Dashboard */
  .sidebar, .sidebar-ear { transition: none; }
  .online-dot, .online-dot.dot--offline { animation: none; }
  body.dashboard-body { transition: none; }
}
```

### 12.3 ARIA

| Elemento              | Atributo                              | Propósito                          |
|-----------------------|---------------------------------------|------------------------------------|
| `<header class="topbar">` | `role="banner"`                   | Landmark de cabecera               |
| `<nav class="sidebar">`   | `aria-label="Navegación principal"` | Landmark de navegación             |
| `.nav-item` activo        | `aria-current="page"`             | Página actual                      |
| `.sidebar-ear`            | `aria-controls`, `aria-expanded` | Control de colapso del sidebar     |
| `.sidebar-toggle`         | `aria-controls`, `aria-expanded` | Control del sidebar móvil          |
| `.online-dot`             | `aria-hidden="true"`              | Decorativo                          |
| `.chat-messages`          | `role="log"`, `aria-live="polite"`| Región de anuncios dinámicos       |
| `.chat-typing`            | `aria-label="El agente está escribiendo"` | Estado del indicador     |
| `.offline-modal`          | `role="alertdialog"`, `aria-modal="true"` | Modal bloqueante          |
| Inputs de error           | `role="alert"`                   | Anuncio de error al screen reader  |
| Iconos SVG                | `aria-hidden="true"`             | Decorativos, ocultos a AT          |

---

## 13. Animaciones

### Tabla de referencia

| Nombre                | Duración | Easing                          | Uso                              |
|-----------------------|----------|----------------------------------|----------------------------------|
| `spin`                | 0.7s     | linear                           | Spinner del botón / modal offline |
| `pulse-dot`           | 2s       | cubic-bezier(0.455, 0.03, 0.515, 0.955) | Dot online (verde)     |
| `pulse-dot-offline`   | 2s       | cubic-bezier(0.455, 0.03, 0.515, 0.955) | Dot offline (rojo)     |
| `fade-in`              | 0.2s     | ease                             | Aparición del modal offline       |
| `slide-up`            | 0.22s    | cubic-bezier(0.34, 1.56, 0.64, 1) | Card del modal offline           |
| `chatFadeIn`          | 0.4s     | ease                             | Estado vacío del chat             |
| `chatSlideUp`         | 0.2s     | ease                             | Aparición de burbujas             |
| `chatBlink`           | 0.7s     | step-end                         | Cursor de streaming               |
| `chatBounce`          | 1.2s     | ease                             | Indicador de escritura (3 dots)   |

### Transiciones comunes

| Propiedad                | Duración | Easing | Aplicado a                          |
|--------------------------|----------|--------|--------------------------------------|
| background, color        | 0.15s    | ease   | Botones, nav-items, hover           |
| border-color, box-shadow | 0.15s    | ease   | Inputs, theme-toggle, chat-input     |
| transform                | 0.1s     | ease   | `:active` de botones (scale)         |
| flex-basis, width        | 0.25s    | ease   | Sidebar colapsando                   |
| opacity                  | 0.2s     | ease   | Nav-label al colapsar                |
| left                     | 0.25s    | ease   | Posición de la oreja                 |
| transform                | 0.25s    | ease   | Rotación del icono de la oreja       |

---

## 14. Guía rápida de uso

### Desde cero (una página nueva)

1. **`<head>`** (sección 4.1): meta viewport, favicon emoji, fuentes de Google Fonts, script anti-flash (sección 3.1).
2. **Variables CSS** (`:root` y `html.theme-light`) al inicio de tu hoja de estilos (sección 1).
3. **Reset global** (sección 4.2).
4. **Si es login**: pega la estructura de la tarjeta (sección 5.1) + su CSS (sección 5.2). Coloca el botón de tema fijo (sección 3.2) e inicializa con `bindThemeToggle()`.
5. **Si es dashboard**: pega la estructura topbar + sidebar + content-area (sección 6.2) + su CSS (secciones 6.3–6.5). Inicializa con `initDashboardPage()` (sección 10.4), que a su vez llama `setupThemeToggle()`, `setupSidebarToggle()`, `setupSidebarEar()` y `startConnectivityMonitor()`.
6. **Si lleva chat**: usa `.content-area--chat` y llama `initChatAgent()` (sección 9).
7. **Service Worker** (sección 4.4) al final del `<body>`.
8. Usa las variables (`var(--bg)`, `var(--accent)`, etc.) en todo el CSS para que el cambio de tema sea automático.

### Convenciones

- Clase `localStorage` para tema: `"color-theme"` → `"light"` | `"dark"`.
- Clase `localStorage` para sidebar: `"sidebar-collapsed"` → `"true"` | `"false"`.
- Inputs de email/password sin atributo `name` (seguridad).
- `revealPage()` es la única forma de mostrar el dashboard tras validar sesión.
- Nuevos módulos puros van en `src/shared/utils.js`; lo que toca el DOM va en `src/shared/ui.js`, `topbar.js`, `sidebar.js`, `theme.js` o `qr.js`.
