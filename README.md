# AWS Solutions Architect Associate — Frontend

Frontend web en español para practicar el examen **AWS Certified Solutions Architect – Associate (SAA-C03)**. Eliges un dominio y un nivel, haces un quiz cronometrado con preguntas generadas por IA y consultas tu progreso en un dashboard.

Este repositorio contiene **únicamente el frontend**. El backend (Lambdas, Amazon Bedrock, DynamoDB e infraestructura) vive fuera de este repo y la app lo consume por HTTP mediante dos URLs configuradas en `.env`.

---

## Funcionalidades

- **5 modos de quiz**: 4 dominios del examen + modo mixto con todos los dominios
- **Preguntas generadas por IA** que el backend obtiene de Amazon Bedrock
- **Nivel de dificultad** (Fácil, Medio, Difícil) elegido antes de iniciar; se envía al backend y se guarda en cada sesión
- **Temporizador por sesión** con modal de tiempo agotado y opción de renovar
- **Retroalimentación inmediata** por pregunta con resaltado de respuesta correcta/incorrecta y explicación
- **Dashboard de progreso** alimentado solo por los datos guardados en DynamoDB (ver más abajo)
- **Exportación CSV** del quiz completado
- **Guardado automático** de cada examen terminado (no al cancelarlo)
- **Tema claro/oscuro** conmutable y persistido en `localStorage` (sigue el sistema operativo por defecto)

## Dashboard de progreso

La pestaña **Progreso** muestra:

- **Promedio, Mejor y Sesiones**, con la tendencia (▲/▼) de las últimas sesiones frente a las anteriores.
- **Aviso de dominio débil**: sin selección, el dominio con menor promedio; con un dominio seleccionado, el estado de ese dominio frente al mínimo para aprobar. Incluye un botón **Practicar** que abre el dominio en la pestaña Estudio.
- **Tendencia**: puntaje de las últimas 20 sesiones con una línea en el porcentaje de aprobación. Al pasar el cursor sobre un punto se ve dominio, nivel, fecha y aciertos.
- **Por dominio**: barra de promedio de cada dominio. Al tocar un dominio, los indicadores y la gráfica se filtran a ese dominio.
- **Filtro por nivel** (Todos, Fácil, Medio, Difícil) que aplica a todo el dashboard.

El porcentaje para aprobar es la constante `PASS_SCORE` en `js/config.js` (70%). Los estados de carga, error y "sin sesiones" se muestran en el propio dashboard.

## Dominios del examen

| ID | Dominio | Peso |
|----|---------|------|
| d1 | Diseño de Arquitecturas Seguras | 30% |
| d2 | Diseño de Arquitecturas Resilientes | 26% |
| d3 | Diseño de Arquitecturas de Alto Rendimiento | 24% |
| d4 | Diseño de Arquitecturas Optimizadas en Costos | 20% |
| d5 | Examen Mixto (todos los dominios) | — |

Las sesiones del examen mixto se registran bajo `d5`.

---

## Stack tecnológico

| Capa | Tecnología |
|------|-----------|
| Frontend | HTML / CSS / JavaScript vanilla (sin build, sin bundler) |
| Fuentes | Google Fonts: Raleway, Syne, DM Mono, DM Sans |
| Gráficas | SVG generado en JavaScript (sin librerías) |
| Paleta | Mossy Hollow (ver `docs/design-system.md`) |
| Backend | Externo (no incluido en este repo) |

---

## Estructura del proyecto

```
/
├── index.html          # Shell de la SPA; define todo el HTML y carga los scripts en orden
├── .env                # URLs del backend (ignorado por git)
├── css/
│   └── styles.css      # Todos los estilos; usa custom properties CSS (--bg, --accent, etc.)
├── js/
│   ├── config.js       # Constantes: DOMAINS, URLs de la API (cargadas desde .env), límites, PASS_SCORE
│   ├── state.js        # Objeto global `state` con todo el estado en tiempo de ejecución
│   ├── api.js          # Carga de .env, llamadas a la API, guardado y lectura en DynamoDB, generateQuiz()
│   ├── ui.js           # Toast, modal de confirmación, chips de dominio, filtro de nivel
│   ├── dashboard.js    # Dashboard de progreso: indicadores, tendencia, dominios
│   ├── quiz.js         # Flujo del quiz: selectDomain, renderQuestion, selectOption, showScore, persistExam, CSV
│   ├── theme.js        # Toggle de tema claro/oscuro
│   └── app.js          # Bootstrap en DOMContentLoaded, cambio de pestañas
└── docs/
    └── design-system.md  # Sistema de diseño (paleta, temas, componentes)
```

---

## Configuración

Crea un archivo `.env` en la raíz con las URLs del backend:

```
BEDROCK_API_URL=https://<url-id>.lambda-url.us-east-1.on.aws/
SAVE_API_URL=https://<url-id>.lambda-url.us-east-1.on.aws/
```

- `BEDROCK_API_URL`: endpoint que genera las preguntas. Obligatorio.
- `SAVE_API_URL`: endpoint que guarda y lee las sesiones. Sin él el quiz funciona, pero no se guarda nada y el dashboard avisa que el guardado no está configurado.

Estas URLs salen de los outputs del stack del backend (`FunctionUrl` y `SaveFunctionUrl`). Si redespliegas y cambian, actualízalas.

La app busca primero `config.json` (así funciona publicada) y, si no existe, lee `.env` (desarrollo local). Ambos archivos están en `.gitignore`. Se leen con `fetch`, así que la app debe servirse por HTTP (no funciona abriendo `index.html` con `file://`). Las URLs también se ven en la pestaña Network del navegador.

### Despliegue en AWS Amplify Hosting

Amplify no sirve archivos que empiezan por punto (`/.env` responde 403), por eso el build genera `config.json`.

1. En *Hosting → Environment variables* crea `BEDROCK_API_URL` y `SAVE_API_URL` con los valores de los outputs del stack.
2. En *Build settings* usa:

| Campo | Valor |
|-------|-------|
| Root directory | `./` |
| Install command | vacío |
| Build command | `printf '{"BEDROCK_API_URL":"%s","SAVE_API_URL":"%s"}' "$BEDROCK_API_URL" "$SAVE_API_URL" > config.json` |
| Output directory | `./` |

3. Despliega y comprueba que `https://<tu-dominio>/config.json` muestra las dos URLs.

El repo incluye un `amplify.yml` equivalente para quien prefiera configurar el build desde el repositorio.

## Ejecutar localmente

No hay paso de build. Sirve la carpeta con cualquier servidor estático:

```bash
# Python
python -m http.server 8080

# Node
npx serve .
```

Luego abre `http://localhost:8080`.

---

## Persistencia y privacidad

El progreso **no se guarda en `localStorage`**: la única fuente es la tabla de DynamoDB. Al abrir la app, al abrir Progreso y al terminar un quiz, el frontend lee las sesiones del backend.

No hay inicio de sesión. Cada navegador genera un UUID aleatorio (`aws_saa_user_id` en `localStorage`) y lo envía como identificador. Esto implica que:

- Si borras los datos del sitio o cambias de navegador o dispositivo, pierdes el acceso a tu historial (los datos siguen en la tabla, pero ya no sabes cuál es tu UUID).
- Quien conozca tu UUID puede leer y escribir tu progreso. No se muestra en la interfaz ni se envía en la URL (va en la cabecera `X-User-Id` o en el body).
- Si el backend no responde, el dashboard muestra un error con un botón **Reintentar**. No hay respaldo local, así que una sesión cuyo guardado falle se pierde.

---

## Contrato con el backend

El frontend espera estos dos endpoints. Su implementación está en el repo del backend. Ambos deben permitir CORS desde el origen donde se sirva el frontend, incluida la cabecera `X-User-Id`.

### Generación de preguntas (`BEDROCK_API_URL`)

`POST` con el body:

```json
{
  "domainId": "d1",
  "numQ": 10,
  "difficulty": "medium"
}
```

- `domainId`: `"d1"` a `"d5"` (d5 = modo mixto)
- `numQ`: entero entre `1` y `20`
- `difficulty`: `"easy"`, `"medium"` o `"hard"`

Respuesta esperada: `{ output: { message: { content: [{ text }] } } }`, donde `text` es un JSON string `{ "questions": [...] }`.

### Guardar una sesión (`SAVE_API_URL`, `POST`)

```json
{
  "userId": "3f2b8c1e-7a4d-4e1b-9c55-0a1b2c3d4e5f",
  "session": {
    "date": "2025-01-05T10:00:00.123Z",
    "domainId": "d5",
    "difficulty": "medium",
    "score": 100,
    "total": 1,
    "correct": 1
  },
  "items": [
    {
      "dominio": "…", "nivel": "…", "servicio": "…", "pregunta": "…",
      "respuesta_correcta": "…", "tu_respuesta": "…", "explicacion": "…"
    }
  ]
}
```

- `userId`: UUID del navegador.
- `session`: resumen de la sesión. `date` es una fecha ISO en UTC, `score` un entero de 0 a 100 y `correct` no puede superar `total`.
- `items`: de 0 a 20 preguntas del examen, con texto no vacío en cada campo. Si el tiempo se agota, las preguntas sin responder se envían con `tu_respuesta = "Sin responder"`.

Respuesta esperada: `{ "saved": n }`. Cancelar el quiz no envía nada.

### Leer las sesiones (`SAVE_API_URL`, `GET`)

Se envía el UUID en la cabecera `X-User-Id`. Respuesta esperada:

```json
{
  "sessions": [
    { "date": "…", "domainId": "d1", "difficulty": "easy", "score": 50, "total": 2, "correct": 1 }
  ]
}
```

Un usuario sin sesiones devuelve `{ "sessions": [] }` con código 200, y el dashboard muestra el mensaje de "Aún no hay sesiones".
