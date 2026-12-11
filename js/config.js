// ─── Domains configuration ────────────────────────────────────────────────────
// Dominios oficiales del examen AWS Certified Solutions Architect – Associate (SAA-C03)
const DOMAINS = [
  { id: 'd1', label: 'Dominio 1', title: 'Diseño de Arquitecturas Seguras',          icon: '🔒', color: '#38bdf8' },
  { id: 'd2', label: 'Dominio 2', title: 'Diseño de Arquitecturas Resilientes',      icon: '🏗️', color: '#22c55e' },
  { id: 'd3', label: 'Dominio 3', title: 'Diseño de Arquitecturas de Alto Rendimiento', icon: '⚡', color: '#f0a500' },
  { id: 'd4', label: 'Dominio 4', title: 'Diseño de Arquitecturas Optimizadas en Costos', icon: '💰', color: '#a78bfa' },
  { id: 'd5', label: 'Dominio 5', title: 'Examen Mixto (todos los dominios)',         icon: '🎲', color: '#f43f5e' },
];

// ─── Bedrock via Lambda Function URL ──────────────────────────────────────────
// La URL se define en .env (ignorado por git); ver .env.example.
let   BEDROCK_API_URL = '';   // se carga desde .env en loadEnv() (api.js)
let   SAVE_API_URL    = '';   // se carga desde .env en loadEnv() (api.js)
const MAX_TOKENS      = 8000;
const MIN_QUESTIONS   = 1;
const MAX_QUESTIONS   = 20;
const USER_ID_KEY     = 'aws_saa_user_id';   // UUID anónimo de este navegador: identifica tus sesiones en DynamoDB (único dato local)
const PASS_SCORE      = 70;   // % mínimo para aprobar
// ─── Niveles de dificultad ────────────────────────────────────────────────────
// Los ids deben coincidir con las claves de DIFFICULTIES en lambda/lambda.py.
const DIFFICULTIES = [
  { id: 'easy',   label: 'Fácil' },
  { id: 'medium', label: 'Medio' },
  { id: 'hard',   label: 'Difícil' },
];
const DEFAULT_DIFFICULTY = 'medium';
