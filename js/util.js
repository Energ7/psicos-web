// Utilidades comunes
const U = {
  rnd: (a, b) => Math.floor(Math.random() * (b - a + 1)) + a,
  pick: (arr) => arr[Math.floor(Math.random() * arr.length)],
  shuffle(arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  },
  sample(arr, n) { return U.shuffle(arr).slice(0, n); },
  esc(s) {
    return String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  },
  // Construye una pregunta con opciones barajadas. correct = valor correcto, wrong = distractores
  mkQ({ area, tipo, enunciado, correct, wrong, explicacion, html = false, opcionesHtml = false, keepOrder = false, nOps = 4, memo = null }) {
    const uniq = [];
    for (const w of wrong) {
      if (String(w) !== String(correct) && !uniq.some((u) => String(u) === String(w))) uniq.push(w);
    }
    let ops = [correct, ...uniq.slice(0, nOps - 1)];
    if (!keepOrder) ops = U.shuffle(ops);
    else ops.sort((a, b) => (typeof a === 'number' && typeof b === 'number' ? a - b : 0));
    return {
      area, tipo, enunciado, html,
      opciones: ops.map(String),
      opcionesHtml,
      correcta: ops.findIndex((o) => String(o) === String(correct)),
      explicacion,
      ...(memo ? { memo } : {}),
    };
  },
  // Distractores numéricos cercanos
  near(n, opts = {}) {
    const { min = -Infinity, spread = null } = opts;
    const s = spread || Math.max(1, Math.round(Math.abs(n) * 0.15));
    const set = new Set();
    let guard = 0;
    while (set.size < 3 && guard++ < 200) {
      let d = U.rnd(1, s * 2) * (Math.random() < 0.5 ? -1 : 1);
      const v = n + d;
      if (v !== n && v >= min) set.add(v);
    }
    let k = 1;
    while (set.size < 3) { if (n + k !== n) set.add(n + k); k++; }
    return [...set];
  },
  // Huella corta de una pregunta para no repetirla
  firma(q) {
    const t = q.area + '|' + q.tipo + '|' + String(q.enunciado).replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').slice(0, 400) + '|' + q.opciones[q.correcta] + '|' + (q.memo ? q.memo.slice(0, 200) : '');
    let h = 2166136261;
    for (let i = 0; i < t.length; i++) { h ^= t.charCodeAt(i); h = Math.imul(h, 16777619); }
    return (h >>> 0).toString(36);
  },
  fmtNum(n) {
    return Number.isInteger(n) ? n.toLocaleString('es-ES') : n.toLocaleString('es-ES', { maximumFractionDigits: 2 });
  },
  fmtTime(sec) {
    sec = Math.max(0, Math.round(sec));
    const h = Math.floor(sec / 3600), m = Math.floor((sec % 3600) / 60), s = sec % 60;
    const p = (x) => String(x).padStart(2, '0');
    return h ? `${h}:${p(m)}:${p(s)}` : `${p(m)}:${p(s)}`;
  },
  dayKey(d = new Date()) {
    const p = (x) => String(x).padStart(2, '0');
    return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
  },
  parseDay(k) { const [y, m, d] = k.split('-').map(Number); return new Date(y, m - 1, d); },
  addDays(d, n) { const x = new Date(d); x.setDate(x.getDate() + n); return x; },
  startOfWeek(d) { const x = new Date(d.getFullYear(), d.getMonth(), d.getDate()); const wd = (x.getDay() + 6) % 7; return U.addDays(x, -wd); },
  DIAS: ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado', 'Domingo'],
  DIAS_C: ['L', 'M', 'X', 'J', 'V', 'S', 'D'],
  MESES: ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'],
};

const AREAS = {
  atencion: { nombre: 'Atención', color: '#e11d48', corto: 'Aten.' },
  verbal: { nombre: 'Razonamiento verbal', color: '#2563eb', corto: 'Verbal' },
  logico: { nombre: 'Razonamiento lógico', color: '#d97706', corto: 'Lógico' },
  abstracto: { nombre: 'Razonamiento abstracto', color: '#7c3aed', corto: 'Abstr.' },
};

// Registro de generadores: GEN[area] = { tipos: {clave: {nombre, fn(dif)}} }
const GEN = {};
