// Generadores de RAZONAMIENTO LÓGICO (ilimitados)
(() => {
  const N = U.fmtNum;

  // ---------- Series numéricas ----------
  const SERIES = [
    { d: 1, f() { const a = U.rnd(1, 30), r = U.pick([2, 3, 4, 5, 6, 7, 8, 9, 11, -3, -4]); return { t: Array.from({ length: 7 }, (_, i) => a + r * i + (r < 0 ? 60 : 0)), e: `Cada término suma ${r}.` }; } },
    { d: 1, f() { const a = U.rnd(1, 5), r = U.pick([2, 3]); return { t: Array.from({ length: 6 }, (_, i) => a * r ** i), e: `Cada término se multiplica por ${r}.` }; } },
    { d: 2, f() { const a = U.rnd(1, 20), d = U.rnd(1, 5), k = U.rnd(1, 3); const t = [a]; let dd = d; for (let i = 1; i < 7; i++) { t.push(t[i - 1] + dd); dd += k; } return { t, e: `Las diferencias aumentan de ${k} en ${k} (+${d}, +${d + k}, +${d + 2 * k}...).` }; } },
    { d: 2, f() { const a = U.rnd(2, 20), b = U.rnd(30, 60), da = U.rnd(2, 5), db = -U.rnd(2, 6); const t = []; for (let i = 0; i < 8; i++) t.push(i % 2 === 0 ? a + da * (i / 2) : b + db * ((i - 1) / 2)); return { t, e: `Son dos series intercaladas: posiciones impares suman ${da} y posiciones pares suman ${db}.` }; } },
    { d: 2, f() { const k = U.rnd(0, 5), s = U.rnd(1, 4); const t = Array.from({ length: 6 }, (_, i) => (i + s) ** 2 + k); return { t, e: `Son cuadrados${k ? ` más ${k}` : ''}: ${t.map((_, i) => `${i + s}²${k ? '+' + k : ''}`).join(', ')}.` }; } },
    { d: 3, f() { const m = U.pick([2, 3]), b = U.pick([1, -1, 2, 3]), a = U.rnd(1, 5); const t = [a]; for (let i = 1; i < 6; i++) t.push(t[i - 1] * m + b); return { t, e: `Cada término se multiplica por ${m} y se ${b > 0 ? 'suma' : 'resta'} ${Math.abs(b)}.` }; } },
    { d: 3, f() { const a = U.rnd(1, 6), b = U.rnd(1, 8); const t = [a, b]; for (let i = 2; i < 8; i++) t.push(t[i - 1] + t[i - 2]); return { t, e: 'Cada término es la suma de los dos anteriores.' }; } },
    { d: 3, f() { const a = U.rnd(1, 9), s = U.rnd(2, 6), m = U.pick([2, 3]); const t = [a]; for (let i = 1; i < 7; i++) t.push(i % 2 ? t[i - 1] + s : t[i - 1] * m); return { t, e: `Se alterna +${s} y ×${m}.` }; } },
    { d: 3, f() { const a = U.rnd(40, 90), t = [a]; const ops = [U.rnd(2, 7), U.rnd(2, 7), U.rnd(2, 7)]; for (let i = 1; i < 8; i++) t.push(t[i - 1] + (i % 3 === 1 ? ops[0] : i % 3 === 2 ? -ops[1] : ops[2])); return { t, e: `Ciclo de tres operaciones: +${ops[0]}, −${ops[1]}, +${ops[2]}.` }; } },
  ];
  function serieNum(dif) {
    const pool = SERIES.filter((s) => s.d <= dif && s.d >= dif - 1);
    const { t, e } = U.pick(pool).f();
    const ans = t[t.length - 1];
    const shown = t.slice(0, -1);
    return U.mkQ({
      area: 'logico', tipo: 'Series numéricas', html: true,
      enunciado: `¿Qué número continúa la serie?<div class="serie mono">${[...shown.map(N), '<b>?</b>'].map((x) => `<span>${x}</span>`).join('')}</div>`,
      correct: N(ans), wrong: U.near(ans, { spread: Math.max(2, Math.round(Math.abs(ans) * 0.1)) }).map(N),
      explicacion: `${e} La respuesta es ${N(ans)}.`,
    });
  }

  // ---------- Series de letras (alfabeto español con Ñ) ----------
  const ABC = 'ABCDEFGHIJKLMNÑOPQRSTUVWXYZ';
  function serieLetras(dif) {
    let idx = [], e;
    const a = U.rnd(0, 26);
    if (dif === 1) { const s = U.rnd(2, 4); idx = Array.from({ length: 6 }, (_, i) => a + s * i); e = `Se avanza ${s} letras cada vez (saltando ${s - 1}).`; }
    else if (dif === 2) { const s = U.rnd(1, 2), k = 1; let p = a; for (let i = 0, d = s; i < 6; i++, d += k) { idx.push(p); p += d; } e = `Los saltos aumentan de uno en uno (+${s}, +${s + 1}, +${s + 2}...).`; }
    else { const s1 = U.rnd(2, 4), s2 = -U.rnd(1, 2); let p = a; for (let i = 0; i < 7; i++) { idx.push(p); p += i % 2 ? s2 : s1; } e = `Se alterna avanzar ${s1} y retroceder ${-s2}.`; }
    const L = (i) => ABC[((i % 27) + 27) % 27];
    const t = idx.map(L);
    const ans = t.pop();
    const ai = idx[idx.length - 1];
    const wrong = [L(ai + 1), L(ai - 1), L(ai + 2), L(ai - 2)];
    return U.mkQ({
      area: 'logico', tipo: 'Series de letras', html: true,
      enunciado: `¿Qué letra continúa la serie? <small>(alfabeto español, con Ñ; al llegar a la Z se vuelve a la A)</small><div class="serie mono">${[...t, '<b>?</b>'].map((x) => `<span>${x}</span>`).join('')}</div>`,
      correct: ans, wrong,
      explicacion: `${e} La siguiente es ${ans}.`,
    });
  }

  // ---------- Porcentajes y proporciones ----------
  const PROBS = [
    (d) => { const p = U.pick(d === 1 ? [10, 20, 25, 50, 75] : [12, 15, 35, 40, 65, 85]), n = U.rnd(2, 40) * 20; const r = (p * n) / 100; return ['', `¿Cuál es el ${p}% de ${N(n)}?`, r, `${p}% de ${N(n)} = ${N(n)} × ${p} / 100 = ${N(r)}.`]; },
    (d) => { const tot = U.pick([80, 120, 150, 200, 240, 250, 300, 400, 500]), p = U.pick([5, 10, 15, 20, 25, 30, 40, 60]); const parte = (tot * p) / 100; return ['', `En una plantilla de ${tot} personas, ${N(parte)} tienen contrato temporal. ¿Qué porcentaje representan?`, `${p}%`, `${N(parte)} / ${tot} × 100 = ${p}%.`, (x) => U.near(p, { min: 1, spread: 5 }).map((v) => `${v}%`)]; },
    (d) => { const pr = U.rnd(4, 30) * 10, ds = U.pick([10, 15, 20, 25, 30, 40]); const r = pr * (1 - ds / 100); return ['', `Un curso de formación cuesta ${pr} €. Si se aplica un descuento del ${ds}%, ¿cuánto se paga?`, `${N(r)} €`, `${pr} × (1 − ${ds}/100) = ${pr} × ${N(1 - ds / 100)} = ${N(r)} €.`, () => [`${N(pr * ds / 100)} €`, `${N(pr - ds)} €`, `${N(r + 10)} €`, `${N(r - 10)} €`]]; },
    (d) => { const a = U.pick([10, 20, 25, 50]), b = U.pick([10, 20, 25, 50]); const net = Math.round(((1 + a / 100) * (1 - b / 100) - 1) * 10000) / 100; const txt = net === 0 ? 'No varía (0%)' : net > 0 ? `Sube un ${N(net)}%` : `Baja un ${N(-net)}%`; return ['', `Un salario sube un ${a}% y después baja un ${b}%. Respecto al salario inicial:`, txt, `Se multiplican los factores: ${N(1 + a / 100)} × ${N(1 - b / 100)} = ${N(1 + net / 100)}, es decir, ${txt.toLowerCase()}.`, () => { const s = a - b; return [s === 0 ? 'No varía (0%)' : s > 0 ? `Sube un ${s}%` : `Baja un ${-s}%`, `Sube un ${N(Math.abs(net) + 1)}%`, `Baja un ${N(Math.abs(net) + 2.5)}%`, net === 0 ? 'Sube un 1%' : 'No varía (0%)']; }]; },
    (d) => { const w = U.pick([2, 3, 4, 5, 6]), days = U.pick([6, 8, 10, 12, 15, 20, 24, 30]), w2 = U.pick([2, 3, 4, 5, 6, 8, 10, 12].filter((x) => x !== w && (w * days) % x === 0)); if (!w2) return null; const r = (w * days) / w2; return ['', `${w} técnicos revisan todos los expedientes en ${days} días. ¿Cuántos días tardarían ${w2} técnicos trabajando al mismo ritmo?`, r, `Proporción inversa: ${w} × ${days} = ${w * days} días·persona; ${w * days} / ${w2} = ${N(r)} días.`, () => U.near(r, { min: 1, spread: 3 }).concat([Math.round((days * w2) / w)])]; },
    (d) => { const u = U.pick([3, 4, 5, 6, 8]), c = U.pick([12, 15, 18, 20, 24, 30]), u2 = U.pick([5, 7, 9, 10, 12, 15]); const r = (c / u) * u2; return ['', `Si ${u} cajas de material cuestan ${c} €, ¿cuánto cuestan ${u2} cajas?`, `${N(r)} €`, `Regla de tres directa: ${c} / ${u} × ${u2} = ${N(r)} €.`, () => U.near(r, { min: 1, spread: 4 }).map((v) => `${N(v)} €`)]; },
    (d) => { const parts = U.pick([[1, 2, 3], [2, 3, 5], [1, 3, 4], [3, 4, 5], [2, 5, 3]]); const s = parts.reduce((x, y) => x + y); const tot = s * U.rnd(5, 40) * 10; const max = Math.max(...parts); const r = (tot / s) * max; return ['', `Se reparten ${N(tot)} € de incentivos entre tres departamentos en proporción ${parts.join(':')}. ¿Cuánto recibe el que más?`, `${N(r)} €`, `${N(tot)} / ${s} partes = ${N(tot / s)} € por parte; ${max} partes = ${N(r)} €.`, () => [`${N(tot / 3)} €`, `${N((tot / s) * (s - max))} €`, `${N(r + tot / s)} €`, `${N(r - tot / s)} €`, `${N(r + 2 * tot / s)} €`, `${N(r + 10)} €`]]; },
    (d) => { const v = U.pick([60, 80, 90, 100, 120]), t = U.pick([1.5, 2, 2.5, 3, 4]); const km = v * t; return ['', `Un vehículo recorre ${N(km)} km en ${N(t)} horas a velocidad constante. ¿Cuántos km recorrerá en ${N(t + 1)} horas?`, N(v * (t + 1)), `Velocidad = ${N(km)} / ${N(t)} = ${v} km/h; ${v} × ${N(t + 1)} = ${N(v * (t + 1))} km.`, () => U.near(v * (t + 1), { spread: 15 }).map(N)]; },
    (d) => { const fin = U.rnd(5, 30) * 10, p = U.pick([10, 20, 25, 50]); const ini = fin / (1 + p / 100); if (!Number.isInteger(ini * 100)) return null; return ['', `Tras subir un ${p}%, el precio de un producto es ${N(fin)} €. ¿Cuál era el precio inicial?`, `${N(ini)} €`, `Precio inicial = ${N(fin)} / ${N(1 + p / 100)} = ${N(ini)} €. (Ojo: no vale restar el ${p}% al precio final.)`, () => [`${N(fin * (1 - p / 100))} €`, `${N(ini + 5)} €`, `${N(ini - 5)} €`, `${N(ini + 10)} €`, `${N(ini - 10)} €`]]; },
  ];
  function porcentajes(dif) {
    let r = null, g = 0;
    while (!r && g++ < 30) r = U.pick(PROBS)(dif);
    const [, en, ans, ex, wf] = r;
    const wrong = wf ? wf() : U.near(ans, { min: 0, spread: Math.max(2, Math.round(ans * 0.15)) }).map(N);
    return U.mkQ({ area: 'logico', tipo: 'Porcentajes y proporciones', enunciado: en, correct: typeof ans === 'number' ? N(ans) : ans, wrong, explicacion: ex });
  }

  // ---------- Silogismos ----------
  // [plural con artículo, singular, femenino]
  const T = (p, s, f = false) => ({ p, s, f });
  const TRIOS = [
    [T('los técnicos', 'técnico'), T('los funcionarios', 'funcionario'), T('los trabajadores', 'trabajador')],
    [T('los perros', 'perro'), T('los mamíferos', 'mamífero'), T('los animales', 'animal')],
    [T('los informes', 'informe'), T('los documentos', 'documento'), T('los archivos', 'archivo')],
    [T('los gerentes', 'gerente'), T('los directivos', 'directivo'), T('los empleados', 'empleado')],
    [T('los tulipanes', 'tulipán'), T('las flores', 'flor', true), T('las plantas', 'planta', true)],
    [T('los violinistas', 'violinista'), T('los músicos', 'músico'), T('los artistas', 'artista')],
    [T('los zorbos', 'zorbo'), T('los plinos', 'plino'), T('los murtes', 'murte')],
    [T('los quesos', 'queso'), T('los lácteos', 'lácteo'), T('los alimentos', 'alimento')],
    [T('los becarios', 'becario'), T('los estudiantes', 'estudiante'), T('los jóvenes', 'joven')],
    [T('los coches', 'coche'), T('los vehículos', 'vehículo'), T('las máquinas', 'máquina', true)],
    [T('las nóminas', 'nómina', true), T('los pagos', 'pago'), T('los gastos', 'gasto')],
  ];
  const cap = (s) => s[0].toUpperCase() + s.slice(1);
  const sa = (t) => t.p.replace(/^(los|las) /, '');
  const todos = (a, b) => `${a.f ? 'todas' : 'todos'} ${a.p} son ${sa(b)}`;
  const ningun = (a, b) => `${a.f ? 'ninguna' : 'ningún'} ${a.s} es ${b.s}`;
  const algunos = (a, b) => `${a.f ? 'algunas' : 'algunos'} ${sa(a)} son ${sa(b)}`;
  const algunosNo = (a, b) => `${a.f ? 'algunas' : 'algunos'} ${sa(a)} no son ${sa(b)}`;
  const NADA = 'no se puede concluir nada con seguridad';
  function silogismo(dif) {
    let [A, B, C] = U.pick(TRIOS);
    if (Math.random() < 0.4) [A, B, C] = U.shuffle([A, B, C]); // a veces sin sentido real: hay que razonar la forma, no el contenido
    const forms = [
      { p: [todos(B, C), todos(A, B)], c: todos(A, C), w: [todos(C, A), algunosNo(A, C), ningun(A, C)], e: 'Si todo A es B y todo B es C, entonces todo A es C (transitividad).' },
      { p: [ningun(B, C), todos(A, B)], c: ningun(A, C), w: [todos(A, C), algunos(A, C), NADA], e: 'Si ningún B es C y todo A es B, ningún A puede ser C.' },
      { p: [todos(B, C), algunos(A, B)], c: algunos(A, C), w: [todos(A, C), algunosNo(A, C), ningun(A, C)], e: 'Los A que son B también son C, luego algunos A son C.' },
      { p: [ningun(B, C), algunos(A, B)], c: algunosNo(A, C), w: [ningun(A, C), algunos(A, C), todos(A, C)], e: 'Los A que son B no pueden ser C, luego algunos A no son C (pero no podemos afirmar que ningún A lo sea).' },
      { p: [todos(A, B), algunos(B, C)], c: NADA, w: [algunos(A, C), todos(A, C), algunosNo(A, C)], e: 'Los B que son C podrían no ser A: no se puede concluir nada sobre A y C.' },
      { p: [algunos(A, B), algunos(B, C)], c: NADA, w: [algunos(A, C), algunosNo(A, C), todos(A, C)], e: 'Con dos premisas particulares ("algunos") no se puede extraer ninguna conclusión válida.' },
      { p: [todos(A, B), ningun(C, B)], c: ningun(A, C), w: [algunos(A, C), NADA, todos(C, A)], e: 'Todo A es B y ningún C es B, así que ningún A es C.' },
      { p: [todos(A, B), todos(C, B)], c: NADA, w: [todos(A, C), algunos(A, C), todos(C, A)], e: 'Que A y C estén ambos dentro de B no dice nada de la relación entre A y C.' },
    ];
    const pool = dif === 1 ? forms.slice(0, 3) : dif === 2 ? forms.slice(0, 6) : forms;
    const f = U.pick(pool);
    const prem = U.shuffle(f.p);
    return U.mkQ({
      area: 'logico', tipo: 'Silogismos', html: true,
      enunciado: `Si las premisas son ciertas, ¿qué conclusión es <b>válida</b>? <small>(razona la forma, no si tiene sentido en la vida real)</small><ul class="prem">${prem.map((p) => `<li>${cap(p)}.</li>`).join('')}</ul>`,
      correct: cap(f.c), wrong: f.w.map(cap).concat([cap(NADA)]),
      explicacion: f.e,
    });
  }

  // ---------- Ordenaciones ----------
  const NOMBRES = ['Ana', 'Luis', 'Marta', 'Pedro', 'Elena', 'Javier', 'Lucía', 'Carlos', 'Rosa', 'Diego'];
  const RELS = [['es mayor que', 'la persona de más edad', 'la persona más joven'], ['llegó antes que', 'la primera persona en llegar', 'la última persona en llegar'], ['gana más que', 'la persona que más gana', 'la persona que menos gana'], ['tiene más antigüedad que', 'la persona con más antigüedad', 'la persona con menos antigüedad']];
  function ordenacion(dif) {
    const n = dif + 3;
    const p = U.sample(NOMBRES, n);
    const rel = U.pick(RELS);
    const pares = [];
    for (let i = 0; i < n - 1; i++) pares.push(`${p[i]} ${rel[0]} ${p[i + 1]}`);
    const q = U.rnd(0, 2);
    let pregunta, ans;
    if (q === 0) { pregunta = `¿Quién es ${rel[1]}?`; ans = p[0]; }
    else if (q === 1) { pregunta = `¿Quién es ${rel[2]}?`; ans = p[n - 1]; }
    else { const k = U.rnd(1, n - 2); pregunta = `¿Quién ocupa el puesto ${k + 1}º (empezando por ${rel[1]})?`; ans = p[k]; }
    return U.mkQ({
      area: 'logico', tipo: 'Problemas de lógica',
      html: true,
      enunciado: `${U.shuffle(pares).map((s) => s + '.').join(' ')}<br><br><b>${pregunta}</b>`,
      correct: ans, wrong: U.shuffle(p.filter((x) => x !== ans)),
      explicacion: `Orden completo: ${p.join(' > ')}. Truco: escribe una línea y ve colocando a cada persona.`,
    });
  }

  // ---------- Calendario ----------
  const DS = ['lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado', 'domingo'];
  const REF = [['anteayer', -2], ['ayer', -1], ['hoy', 0], ['mañana', 1], ['pasado mañana', 2]];
  function calendario(dif) {
    const base = U.rnd(0, 6);
    const [r1, o1] = U.pick(REF.filter((r) => r[1] !== 0 || dif === 1));
    let [r2, o2] = U.pick(REF.filter((r) => r[0] !== r1));
    let extra = 0, extraTxt = '';
    if (dif === 3) { extra = U.pick([3, 4, 5, 10, 15]); extraTxt = ` ¿qué día de la semana será ${extra} días después de ${r2}?`; }
    const diaR1 = DS[(base + o1 + 70) % 7];
    const ans = DS[(base + o2 + extra + 70) % 7];
    const en = `Si ${r1} ${o1 < 0 ? 'fue' : o1 > 0 ? 'será' : 'es'} ${diaR1},` + (extraTxt || ` ¿qué día ${o2 < 0 ? 'fue' : o2 > 0 ? 'será' : 'es'} ${r2}?`);
    return U.mkQ({
      area: 'logico', tipo: 'Problemas de lógica', enunciado: en,
      correct: cap(ans), wrong: U.shuffle(DS.filter((d) => d !== ans)).map(cap),
      explicacion: `Hoy es ${DS[base]}. ${cap(r2)} ${o2 >= 0 ? '+' : ''}${o2} días${extra ? ` y luego +${extra}` : ''} → ${ans}.`,
    });
  }

  GEN.logico = {
    tipos: {
      serienum: { nombre: 'Series numéricas', fn: serieNum },
      serielet: { nombre: 'Series de letras', fn: serieLetras },
      porcentajes: { nombre: 'Porcentajes y proporciones', fn: porcentajes },
      silogismos: { nombre: 'Silogismos', fn: silogismo },
      ordenacion: { nombre: 'Ordenaciones', fn: ordenacion },
      calendario: { nombre: 'Calendario', fn: calendario },
    },
  };
})();
