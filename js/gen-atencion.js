// Generadores de ATENCIÓN (ilimitados)
(() => {
  const CONF = { O: '0Q', 0: 'O8', I: '1L', 1: 'I7', B: '8R', 8: 'B3', S: '5', 5: 'S6', E: 'FB', F: 'EP', M: 'NW', N: 'MH', P: 'RF', R: 'PB', C: 'GO', G: 'C6', 6: '9G', 9: '6', U: 'V', V: 'UY', K: 'X', X: 'K', 3: '8', 7: '1', Z: '2', 2: 'Z', T: 'Y', Y: 'V', H: 'N', D: 'O', A: '4', 4: 'A' };
  const CHARS = 'ABCDEFGHKMNPRSTUVXYZ0123456789';

  function codigo(len) { let s = ''; for (let i = 0; i < len; i++) s += U.pick(CHARS); return s; }
  function alterar(s) {
    const i = U.rnd(0, s.length - 1);
    const c = s[i];
    const opts = CONF[c] || CHARS.replace(c, '');
    let n = U.pick(opts.split(''));
    if (n === c) n = c === 'A' ? 'B' : 'A';
    return { s: s.slice(0, i) + n + s.slice(i + 1), i };
  }

  function comparar(dif) {
    const n = [4, 5, 6][dif - 1], len = [5, 7, 9][dif - 1];
    const pares = [];
    let iguales = 0;
    const filas = [];
    for (let k = 0; k < n; k++) {
      const a = codigo(len);
      if (Math.random() < 0.45) { pares.push([a, a]); iguales++; filas.push(`${k + 1}: iguales`); }
      else { const b = alterar(a); pares.push([a, b.s]); filas.push(`${k + 1}: distinto en la posición ${b.i + 1} (${a[b.i]} / ${b.s[b.i]})`); }
    }
    const tabla = `<table class="pares">${pares.map((p, k) => `<tr><td class="num">${k + 1}</td><td class="mono">${p[0]}</td><td class="mono">${p[1]}</td></tr>`).join('')}</table>`;
    const opts = [];
    for (let v = 0; v <= n; v++) if (v !== iguales) opts.push(v);
    return U.mkQ({
      area: 'atencion', tipo: 'Comparar series', html: true,
      enunciado: `¿Cuántos pares son <b>exactamente iguales</b>?${tabla}`,
      correct: iguales, wrong: U.shuffle(opts).sort((x, y) => Math.abs(x - iguales) - Math.abs(y - iguales)), keepOrder: true,
      explicacion: `Hay ${iguales} pares iguales. ${filas.join('. ')}.`,
    });
  }

  const SETS = [['p', 'q', 'b', 'd'], ['▲', '▶', '▼', '◀'], ['◐', '◑', '◒', '◓'], ['E', 'F', 'B', 'P'], ['6', '9', '8', '0'], ['M', 'N', 'W', 'H'], ['☆', '★', '✩', '✪'], ['O', 'Q', 'C', 'G']];
  function contar(dif) {
    const [rows, cols] = [[6, 8], [8, 10], [10, 12]][dif - 1];
    const set = U.pick(SETS).slice(0, dif === 1 ? 3 : 4);
    const target = U.pick(set);
    const cells = [];
    let count = 0;
    for (let i = 0; i < rows * cols; i++) {
      const c = Math.random() < 0.22 ? target : U.pick(set);
      if (c === target) count++;
      cells.push(c);
    }
    const grid = `<div class="grid-sim mono" style="grid-template-columns:repeat(${cols},1fr)">${cells.map((c) => `<span>${U.esc(c)}</span>`).join('')}</div>`;
    return U.mkQ({
      area: 'atencion', tipo: 'Contar símbolos', html: true,
      enunciado: `¿Cuántas veces aparece <span class="target mono">${U.esc(target)}</span>?${grid}`,
      correct: count, wrong: U.near(count, { min: 0, spread: 2 }), keepOrder: true,
      explicacion: `El símbolo ${target} aparece ${count} veces. Truco: recorre fila a fila y cuenta por grupos.`,
    });
  }

  const PARES_LOC = [['O', 'Q'], ['E', 'F'], ['b', 'd'], ['6', '9'], ['M', 'N'], ['p', 'q'], ['3', '8'], ['C', 'G'], ['l', 'I'], ['u', 'v'], ['R', 'P'], ['1', '7']];
  function localizar(dif) {
    const [rows, cols] = [[5, 8], [6, 10], [8, 12]][dif - 1];
    const [base, odd] = U.shuffle(U.pick(PARES_LOC));
    const r = U.rnd(1, rows), c = U.rnd(1, cols);
    let html = `<div class="grid-sim mono loc" style="grid-template-columns:repeat(${cols},1fr)">`;
    for (let i = 1; i <= rows; i++) for (let j = 1; j <= cols; j++) html += `<span>${i === r && j === c ? odd : base}</span>`;
    html += '</div>';
    const pos = (a, b) => `Fila ${a}, columna ${b}`;
    const wrong = [];
    const cand = U.shuffle([[r, c + 1], [r + 1, c], [r - 1, c], [r, c - 1], [r + 1, c + 1], [U.rnd(1, rows), U.rnd(1, cols)], [c <= rows ? c : r, r <= cols ? r : c]]);
    for (const [a, b] of cand) if (a >= 1 && a <= rows && b >= 1 && b <= cols && !(a === r && b === c)) wrong.push(pos(a, b));
    return U.mkQ({
      area: 'atencion', tipo: 'Localizar elemento', html: true,
      enunciado: `Hay un carácter distinto de los demás. ¿Dónde está?${html}`,
      correct: pos(r, c), wrong,
      explicacion: `El carácter distinto es «${odd}» y está en la fila ${r}, columna ${c} (las filas se cuentan de arriba abajo y las columnas de izquierda a derecha).`,
    });
  }

  const SIMS = ['●', '■', '▲', '◆', '★', '♥', '♣', '○', '□', '△', '◇', '☆'];
  function diferencias(dif) {
    const [rows, cols] = [[3, 4], [4, 5], [5, 6]][dif - 1];
    const pool = U.sample(SIMS, dif === 1 ? 5 : 8);
    const a = Array.from({ length: rows * cols }, () => U.pick(pool));
    const b = a.slice();
    const k = U.rnd(0, Math.min(5, 1 + dif + 1));
    const idx = U.sample([...a.keys()], k);
    for (const i of idx) { let n; do n = U.pick(pool); while (n === a[i]); b[i] = n; }
    const g = (arr) => `<div class="grid-sim dif" style="grid-template-columns:repeat(${cols},1fr)">${arr.map((s) => `<span>${s}</span>`).join('')}</div>`;
    const posTxt = idx.sort((x, y) => x - y).map((i) => `fila ${Math.floor(i / cols) + 1} col. ${(i % cols) + 1}`).join('; ');
    const opts = [0, 1, 2, 3, 4, 5, 6].filter((v) => v !== k).sort((x, y) => Math.abs(x - k) - Math.abs(y - k));
    return U.mkQ({
      area: 'atencion', tipo: 'Encontrar diferencias', html: true,
      enunciado: `¿Cuántas diferencias hay entre los dos cuadros?<div class="dos">${g(a)}${g(b)}</div>`,
      correct: k, wrong: opts, keepOrder: true,
      explicacion: k ? `Hay ${k} diferencia(s): ${posTxt}.` : 'Los dos cuadros son idénticos: 0 diferencias.',
    });
  }

  function clave(dif) {
    const nl = [6, 8, 10][dif - 1];
    const letras = U.sample('ABCDEFGHJKLMNPRSTUVZ'.split(''), nl);
    const nums = U.shuffle([...'0123456789'.split('')]).slice(0, nl);
    const map = Object.fromEntries(letras.map((l, i) => [l, nums[i]]));
    const len = [4, 5, 6][dif - 1];
    const palabra = Array.from({ length: len }, () => U.pick(letras)).join('');
    const cod = [...palabra].map((l) => map[l]).join('');
    const wrong = new Set();
    let guard = 0;
    while (wrong.size < 3 && guard++ < 100) {
      const arr = cod.split('');
      if (Math.random() < 0.5) { const i = U.rnd(0, len - 2); [arr[i], arr[i + 1]] = [arr[i + 1], arr[i]]; }
      else { const i = U.rnd(0, len - 1); arr[i] = U.pick(nums.filter((n) => n !== arr[i])); }
      const w = arr.join('');
      if (w !== cod) wrong.add(w);
    }
    const tabla = `<table class="clave"><tr>${letras.map((l) => `<th>${l}</th>`).join('')}</tr><tr>${letras.map((l) => `<td>${map[l]}</td>`).join('')}</tr></table>`;
    return U.mkQ({
      area: 'atencion', tipo: 'Tabla de códigos', html: true,
      enunciado: `Según la clave, ¿qué código corresponde a <b class="mono">${palabra}</b>?${tabla}`,
      correct: cod, wrong: [...wrong],
      explicacion: `${[...palabra].map((l) => `${l}=${map[l]}`).join(', ')} → ${cod}.`,
    });
  }


  // ---------- Sumas contiguas ----------
  function sumas(dif) {
    const [rows, cols] = [[5, 8], [6, 10], [8, 10]][dif - 1];
    const g = Array.from({ length: rows }, () => Array.from({ length: cols }, () => U.rnd(0, 9)));
    const objetivos = dif === 3 ? U.sample([9, 10, 11, 12, 13], 2).sort((a, b) => a - b) : [U.pick([7, 8, 9, 10, 11, 12, 13])];
    let n = 0;
    const filas = [];
    g.forEach((r, i) => { let k = 0; for (let j = 0; j < cols - 1; j++) if (objetivos.includes(r[j] + r[j + 1])) { n++; k++; } filas.push(k); });
    const grid = `<div class="grid-sim mono" style="grid-template-columns:repeat(${cols},1fr)">${g.flat().map((d) => `<span>${d}</span>`).join('')}</div>`;
    return U.mkQ({
      area: 'atencion', tipo: 'Sumas contiguas', html: true,
      enunciado: `¿Cuántas parejas de números <b>seguidos en la misma fila</b> suman <b>${objetivos.join(' o ')}</b>?${grid}`,
      correct: n, wrong: U.near(n, { min: 0, spread: 2 }), keepOrder: true,
      explicacion: `Hay ${n} parejas (por filas: ${filas.join(', ')}). Truco: recorre cada fila sumando cada número con el de su derecha.`,
    });
  }

  // ---------- Tachar números (resistencia a la fatiga) ----------
  function tachar(dif) {
    const [rows, cols] = [[6, 10], [8, 12], [10, 13]][dif - 1];
    const objetivos = U.sample('0123456789'.split(''), dif + 1).sort();
    const cells = Array.from({ length: rows * cols }, () => String(U.rnd(0, 9)));
    const n = cells.filter((c) => objetivos.includes(c)).length;
    const grid = `<div class="grid-sim mono" style="grid-template-columns:repeat(${cols},1fr)">${cells.map((c) => `<span>${c}</span>`).join('')}</div>`;
    const det = objetivos.map((o) => `${o}: ${cells.filter((c) => c === o).length}`).join(', ');
    return U.mkQ({
      area: 'atencion', tipo: 'Tachar números', html: true,
      enunciado: `¿Cuántas veces aparecen en total los números <b class="mono">${objetivos.join(', ')}</b>?${grid}`,
      correct: n, wrong: U.near(n, { min: 0, spread: 3 }), keepOrder: true,
      explicacion: `En total ${n} (${det}). Truco: busca todos a la vez fila a fila, sin repasar cada número por separado.`,
    });
  }

  // ---------- Código palabra-número ----------
  const PAL_COD = ['MARIPOSA', 'CABALLERO', 'TELEFONISTA', 'PERIODISTA', 'CAMIONERO', 'BOLIGRAFO', 'MANDARINA', 'PANTALONES', 'CARPINTERO', 'ESTUDIANTE', 'GIRASOLES', 'MOCHILERO', 'DESPERTAR', 'COMPLETAR', 'TRIBUNALES', 'ORDENADOR', 'CANDELABRO', 'SOMBRERO', 'PERSIANA', 'FUNCIONARIO', 'CALENDARIO', 'AVENTURERO', 'MERCADILLO', 'PRESIDENTE', 'LIMONERO', 'FAROLILLO', 'GUARDIAN', 'TORMENTA', 'BICICLETA', 'MAQUINISTA'];
  function codigoPalabra(dif) {
    let w, map, letras;
    for (let k = 0; k < 50; k++) {
      w = U.pick(PAL_COD);
      letras = [...new Set(w.split(''))];
      if (letras.length <= 10) break;
    }
    const dig = '1234567890'.split('');
    map = Object.fromEntries(letras.map((l, i) => [l, dig[i]]));
    const num = w.split('').map((l) => map[l]).join('');
    const len = [4, 6, 8][dif - 1];
    const pal = Array.from({ length: len }, () => U.pick(letras)).join('');
    const cod = pal.split('').map((l) => map[l]).join('');
    const wrong = new Set();
    let g = 0;
    while (wrong.size < 3 && g++ < 100) {
      const a = pal.split('');
      if (Math.random() < 0.5) { const i = U.rnd(0, len - 2); [a[i], a[i + 1]] = [a[i + 1], a[i]]; } else { const i = U.rnd(0, len - 1); a[i] = U.pick(letras.filter((l) => l !== a[i])); }
      const x = a.join(''); if (x !== pal) wrong.add(x);
    }
    return U.mkQ({
      area: 'atencion', tipo: 'Código palabra-número', html: true,
      enunciado: `La palabra <b class="mono">${w}</b> es al número <b class="mono">${num}</b> como el número <b class="mono">${cod}</b> es a…`,
      correct: pal, wrong: [...wrong],
      explicacion: `Cada letra nueva recibe el siguiente número: ${letras.map((l) => `${l}=${map[l]}`).join(', ')}. ${cod} → ${pal}.`,
    });
  }

  // ---------- Memoria ----------
  const NOM = ['Laura Gómez', 'Pablo Ruiz', 'Marta Ortega', 'Raúl Navarro', 'Elena Vidal', 'Sergio Molina', 'Nuria Castro', 'Iván Serrano', 'Carmen Rubio', 'Óscar Delgado', 'Patricia León', 'Andrés Prieto'];
  const CIU = ['Cádiz', 'Jaén', 'Huelva', 'Córdoba', 'Málaga', 'Granada', 'Almería', 'Sevilla', 'Badajoz', 'Murcia', 'Toledo', 'Cuenca'];
  const COL = ['rojo', 'azul', 'gris', 'verde', 'blanco', 'negro', 'amarillo', 'granate'];
  const VEH = ['furgoneta', 'motocicleta', 'turismo', 'camión', 'bicicleta', 'autobús'];
  const OBJ = ['una mochila', 'un paraguas', 'una carpeta', 'un maletín', 'una caja', 'un portátil', 'una bolsa de deporte'];
  const CONS = 'BCDFGHJKLMNPRSTVWXYZ';
  // Variantes parecidas de un código: cambia un carácter o intercambia dos seguidos
  function mutar(val, n) {
    const out = new Set();
    let g = 0;
    while (out.size < n && g++ < 200) {
      const a = val.split('');
      const pos = a.map((c, i) => i).filter((i) => a[i] !== ' ');
      if (Math.random() < 0.5) {
        const i = U.pick(pos);
        a[i] = /\d/.test(a[i]) ? String((Number(a[i]) + U.rnd(1, 9)) % 10) : U.pick(CONS.replace(a[i], ''));
      } else {
        const i = U.pick(pos.filter((k) => pos.includes(k + 1)));
        if (i === undefined) continue;
        [a[i], a[i + 1]] = [a[i + 1], a[i]];
      }
      const x = a.join('');
      if (x !== val) out.add(x);
    }
    return [...out];
  }
  function memoria(dif) {
    const mat = () => `${U.rnd(1000, 9999)} ${Array.from({ length: 3 }, () => U.pick(CONS)).join('')}`;
    const h = U.rnd(7, 21), m = U.pick([0, 5, 10, 15, 20, 25, 30, 35, 40, 45, 50, 55]);
    const hora = `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
    const datos = [
      ['Nombre', U.pick(NOM), () => U.sample(NOM, 4)],
      ['Ciudad', U.pick(CIU), () => U.sample(CIU, 4)],
      ['Hora', hora, () => [`${String(h).padStart(2, '0')}:${String((m + 15) % 60).padStart(2, '0')}`, `${String(h + 1).padStart(2, '0')}:${String(m).padStart(2, '0')}`, `${String(h - 1).padStart(2, '0')}:${String((m + 30) % 60).padStart(2, '0')}`]],
      ['Vehículo', `${U.pick(VEH)} ${U.pick(COL)}`, null],
      ['Matrícula', mat(), null],
      ['Edad', String(U.rnd(19, 64)), null],
      ['Objeto', U.pick(OBJ), () => U.sample(OBJ, 4)],
      ['Teléfono', `6${U.rnd(10, 99)} ${U.rnd(100, 999)} ${U.rnd(100, 999)}`, null],
    ];
    const n = [4, 6, 8][dif - 1];
    const sel = U.sample(datos, n);
    const [campo, val, alt] = U.pick(sel);
    let wrong;
    if (alt) wrong = alt();
    else if (campo === 'Vehículo') { const [v, c] = val.split(' '); wrong = [`${v} ${U.pick(COL.filter((x) => x !== c))}`, `${U.pick(VEH.filter((x) => x !== v))} ${c}`, `${U.pick(VEH.filter((x) => x !== v))} ${U.pick(COL.filter((x) => x !== c))}`]; }
    else if (campo === 'Matrícula' || campo === 'Teléfono') wrong = mutar(val, 3);
    else if (campo === 'Edad') wrong = U.near(Number(val), { spread: 4 }).map(String);
    const seg = [12, 18, 25][dif - 1];
    const memo = `<p>Memoriza estos datos:</p><table class="pares">${sel.map(([c, v]) => `<tr><td class="num">${c}</td><td><b>${U.esc(v)}</b></td></tr>`).join('')}</table>`;
    return { ...U.mkQ({
      area: 'atencion', tipo: 'Memoria', html: true,
      enunciado: `Según los datos que acabas de ver: <b>${campo.toLowerCase()}</b>?`.replace(': <b>', ', ¿cuál era el dato «<b>').replace('</b>?', '</b>»?'),
      correct: val, wrong, explicacion: `El dato correcto era: ${campo} = ${val}. Truco: agrupa los datos y repítelos mentalmente.`, memo,
    }), memoSeg: seg };
  }

  GEN.atencion = {
    tipos: {
      comparar: { nombre: 'Comparar series', fn: comparar },
      contar: { nombre: 'Contar símbolos', fn: contar },
      localizar: { nombre: 'Localizar elemento', fn: localizar },
      diferencias: { nombre: 'Encontrar diferencias', fn: diferencias },
      clave: { nombre: 'Tabla de códigos', fn: clave },
      codpal: { nombre: 'Código palabra-número', fn: codigoPalabra },
      sumas: { nombre: 'Sumas contiguas', fn: sumas },
      tachar: { nombre: 'Tachar números', fn: tachar },
      memoria: { nombre: 'Memoria', fn: memoria },
    },
  };
})();
