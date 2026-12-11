// ─── Application state ────────────────────────────────────────────────────────
const state = {
  selectedDomain: null,
  difficulty: DEFAULT_DIFFICULTY,      // nivel elegido en los botones
  quizDifficulty: DEFAULT_DIFFICULTY,  // nivel con el que se generó el quiz en curso
  progressFilter: 'all',               // filtro de nivel en la pestaña de progreso
  progressDomain: null,                // dominio seleccionado en el dashboard (null = todos)
  progress: {},                        // sesiones por dominio, leídas de DynamoDB
  progressStatus: 'loading',           // loading | ready | error | disabled
  questions: [],
  answers: {},
  currentQ: 0,
  examSaved: false,      // true una vez enviado el quiz actual a DynamoDB
  // Timer
  quizTimer: null,       // setInterval handle for countdown
  quizTimeLeft: 0,       // seconds remaining
  quizTotalTime: 0,      // original total seconds (for renewal)
  // Per-question timing
  questionStartTime: 0,  // Date.now() when current question was shown
  questionTimes: [],     // seconds taken per question index
};
