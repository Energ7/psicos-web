// Generadores de RAZONAMIENTO ABSTRACTO (figuras dibujadas con SVG, ilimitados)
(() => {
  const C = 50;
  const polyPts = (n, r, rot = 0) => Array.from({ length: n }, (_, i) => {
    const a = ((-90 + rot + (360 / n) * i) * Math.PI) / 180;
    return `${(C + r * Math.cos(a)).toFixed(1)},${(C + r * Math.sin(a)).toFixed(1)}`;
  }).join(' ');
  const FILL = { none: 'none', gris: 'var(--fig-mid)', solido: 'var(--fig)' };
  const MARK = [[18, 18], [50, 12], [82, 18], [88, 50], [82, 82], [50, 88], [18, 82], [12, 50]]; // 8 posiciones en sentido horario

  // f = {shape, rot, fill, dots, mark, mirror, sides}
  function shapeSvg(f, r = 26) {
    const fill = FILL[f.fill || 'none'];
    const st = `fill="${fill}" stroke="var(--fig)" stroke-width="3.5" stroke-linejoin="round"`;
    const tr = `transform="rotate(${f.rot || 0} 50 50)${f.mirror ? ' translate(100 0) scale(-1 1)' : ''}"`;
    switch (f.shape) {
      case 'poly': return `<polygon points="${polyPts(f.sides, r)}" ${st} ${tr}/>`;
      case 'circ': return `<circle cx="50" cy="50" r="${r}" ${st}/>`;
      case 'flecha': return `<polygon points="50,${50 - r} ${50 + r * 0.8},${50} ${50 + r * 0.3},50 ${50 + r * 0.3},${50 + r} ${50 - r * 0.3},${50 + r} ${50 - r * 0.3},50 ${50 - r * 0.8},50" ${st} ${tr}/>`;
      case 'bandera': return `<g ${tr}><line x1="38" y1="${50 - r}" x2="38" y2="${50 + r}" stroke="var(--fig)" stroke-width="4" stroke-linecap="round"/><polygon points="38,${50 - r} ${38 + r * 1.2},${50 - r * 0.6} 38,${50 - r * 0.15}" ${st}/></g>`;
      case 'efe': return `<path d="M38 ${50 + r} V${50 - r} H64 M38 ${50 - 2} H58" fill="none" stroke="var(--fig)" stroke-width="6" stroke-linecap="round" stroke-linejoin="round" ${tr}/>`;
      case 'ele': return `<polygon points="36,${50 - r} 48,${50 - r} 48,${50 + r - 12} 66,${50 + r - 12} 66,${50 + r} 36,${50 + r}" ${st} ${tr}/>`;
      case 'estrella': {
        const pts = Array.from({ length: 10 }, (_, i) => { const rr = i % 2 ? r * 0.45 : r; const a = ((-90 + 36 * i) * Math.PI) / 180; return `${(C + rr * Math.cos(a)).toFixed(1)},${(C + rr * Math.sin(a)).toFixed(1)}`; }).join(' ');
        return `<polygon points="${pts}" ${st} ${tr}/>`;
      }
      default: return '';
    }
  }
  function figSvg(f, cls = 'fig') {
    let inner = shapeSvg(f);
    if (f.dots) {
      const n = f.dots;
      const pos = n === 1 ? [[50, 50]] : Array.from({ length: n }, (_, i) => { const a = ((-90 + (360 / n) * i) * Math.PI) / 180; return [50 + 9 * Math.cos(a), 50 + 9 * Math.sin(a)]; });
      inner += pos.map(([x, y]) => `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="3.6" fill="var(--fig-acc)"/>`).join('');
    }
    if (f.mark !== undefined && f.mark !== null) { const [x, y] = MARK[((f.mark % 8) + 8) % 8]; inner += `<circle cx="${x}" cy="${y}" r="6" fill="var(--fig-acc)"/>`; }
    return `<svg class="${cls}" viewBox="0 0 100 100">${inner}</svg>`;
  }
  // Celda de matriz: n copias pequeñas
  function cellSvg(c) {
    const pos = { 1: [[50, 50]], 2: [[30, 50], [70, 50]], 3: [[50, 28], [28, 70], [72, 70]], 4: [[30, 30], [70, 30], [30, 70], [70, 70]] }[c.n];
    const inner = pos.map(([x, y]) => `<g transform="translate(${x - 50 * 0.36} ${y - 50 * 0.36}) scale(0.36)">${shapeSvg({ ...c, rot: c.rot || 0 }, 40)}</g>`).join('');
    return `<svg class="fig" viewBox="0 0 100 100">${inner}</svg>`;
  }
  const key = (f) => JSON.stringify([f.shape, f.sides, ((f.rot || 0) % 360 + 360) % 360, f.fill, f.dots || 0, f.mark ?? -1, !!f.mirror, f.n || 0]);
  const fila = (svgs) => `<div class="figrow">${svgs.join('')}<div class="fig q">?</div></div>`;
  function opciones(correct, variantes) {
    const seen = new Set([key(correct)]);
    const w = [];
    for (const v of variantes) { const k = key(v); if (!seen.has(k)) { seen.add(k); w.push(v); } if (w.length === 3) break; }
    return w;
  }

  // ---------- Series de figuras ----------
  const FILLS = ['none', 'gris', 'solido'];
  function serieFiguras(dif) {
    const reglas = U.sample(['rot', 'mark', 'dots', 'fill', 'sides'], dif);
    if (reglas.includes('rot') && reglas.includes('sides')) reglas.splice(reglas.indexOf('sides'), 1, 'mark');
    const uniq = [...new Set(reglas)];
    const shape = uniq.includes('sides') ? 'poly' : uniq.includes('rot') ? U.pick(['flecha', 'bandera', 'ele']) : U.pick(['poly', 'circ', 'estrella']);
    const base = { shape, sides: uniq.includes('sides') ? 3 : U.pick([3, 4, 5, 6]), rot: 0, fill: 'none', dots: 0, mark: null };
    const p = { rot: U.pick([45, 90, -90, 135]), mark: U.pick([1, 2, 3, -1, -2]), dots: 1, fillStart: U.rnd(0, 2) };
    if (uniq.includes('mark')) base.mark = U.rnd(0, 7);
    if (uniq.includes('dots')) base.dots = 1;
    const at = (i) => {
      const f = { ...base };
      if (uniq.includes('rot')) f.rot = p.rot * i;
      if (uniq.includes('mark')) f.mark = base.mark + p.mark * i;
      if (uniq.includes('dots')) f.dots = 1 + i;
      if (uniq.includes('fill')) f.fill = FILLS[(p.fillStart + i) % 3];
      if (uniq.includes('sides')) f.sides = 3 + i;
      return f;
    };
    const frames = [0, 1, 2, 3].map(at);
    const ok = at(4);
    const vars = [];
    if (uniq.includes('rot')) vars.push({ ...ok, rot: ok.rot + 90 }, { ...ok, rot: ok.rot - p.rot }, ...(shape === 'flecha' ? [{ ...ok, rot: ok.rot + 180 }] : [{ ...ok, mirror: true }]));
    if (uniq.includes('mark')) vars.push({ ...ok, mark: ok.mark + 1 }, { ...ok, mark: ok.mark - p.mark });
    if (uniq.includes('dots')) vars.push({ ...ok, dots: ok.dots - 1 }, { ...ok, dots: ok.dots + 1 });
    if (uniq.includes('fill')) vars.push({ ...ok, fill: FILLS[(p.fillStart + 5) % 3] }, { ...ok, fill: FILLS[(p.fillStart + 3) % 3] });
    if (uniq.includes('sides')) vars.push({ ...ok, sides: ok.sides + 1 }, { ...ok, sides: ok.sides - 1 });
    vars.push({ ...ok, dots: (ok.dots || 0) + 2 }, { ...ok, fill: ok.fill === 'none' ? 'solido' : 'none' });
    const wrong = opciones(ok, U.shuffle(vars.slice(0, -2)).concat(vars.slice(-2)));
    const desc = { rot: `la figura gira ${Math.abs(p.rot)}° en sentido ${p.rot > 0 ? 'horario' : 'antihorario'}`, mark: `el punto exterior avanza ${Math.abs(p.mark)} posición(es) en sentido ${p.mark > 0 ? 'horario' : 'antihorario'}`, dots: 'se añade un punto interior cada vez', fill: 'el relleno alterna: vacío → gris → negro', sides: 'el polígono gana un lado cada vez' };
    return U.mkQ({
      area: 'abstracto', tipo: 'Series de figuras', html: true, opcionesHtml: true,
      enunciado: `¿Qué figura continúa la serie?${fila(frames.map((f) => figSvg(f)))}`,
      correct: figSvg(ok), wrong: wrong.map((f) => figSvg(f)),
      explicacion: `Reglas: ${uniq.map((r) => desc[r]).join('; ')}.`,
    });
  }

  // ---------- Matrices 3x3 ----------
  function matriz(dif) {
    const shapes = U.sample([{ shape: 'circ' }, { shape: 'poly', sides: 3 }, { shape: 'poly', sides: 4 }, { shape: 'estrella' }, { shape: 'poly', sides: 6 }], 3);
    const fills = U.shuffle(FILLS);
    const counts = U.shuffle([1, 2, 3]);
    const latin = (r, c) => (r + c) % 3;
    const cell = (r, c) => {
      const s = dif === 1 ? shapes[r] : shapes[latin(r, c)];
      const fl = fills[latin(r, 2 * c)];
      return { ...s, fill: dif === 3 ? fl : (dif === 2 ? fills[r] : 'none'), n: dif === 1 ? counts[c] : counts[c] };
    };
    const ok = cell(2, 2);
    const cells = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) cells.push(r === 2 && c === 2 ? '<div class="fig q">?</div>' : cellSvg(cell(r, c)));
    const vars = [
      { ...ok, n: ok.n === 3 ? 2 : ok.n + 1 }, { ...ok, ...shapes.find((s) => s.shape !== ok.shape || s.sides !== ok.sides) },
      { ...ok, fill: FILLS.find((f) => f !== ok.fill) }, { ...ok, n: ok.n === 1 ? 2 : ok.n - 1 }, { ...cell(2, 1) }, { ...cell(1, 2) }, { ...ok, n: 4 },
    ];
    const wrong = opciones(ok, U.shuffle(vars));
    const reglas = dif === 1 ? 'Cada fila tiene una forma; cada columna, un número de elementos.' : dif === 2 ? 'Las tres formas aparecen una vez en cada fila y columna; el relleno depende de la fila y el número de elementos de la columna.' : 'Formas y rellenos aparecen una vez en cada fila y columna (como un sudoku); el número de elementos depende de la columna.';
    return U.mkQ({
      area: 'abstracto', tipo: 'Matrices 3x3', html: true, opcionesHtml: true,
      enunciado: `¿Qué figura completa la matriz?<div class="matriz">${cells.join('')}</div>`,
      correct: cellSvg(ok), wrong: wrong.map(cellSvg),
      explicacion: reglas,
    });
  }

  // ---------- Dominós ----------
  const PIPS = { 0: [], 1: [[50, 50]], 2: [[30, 30], [70, 70]], 3: [[28, 28], [50, 50], [72, 72]], 4: [[30, 30], [70, 30], [30, 70], [70, 70]], 5: [[28, 28], [72, 28], [50, 50], [28, 72], [72, 72]], 6: [[30, 26], [70, 26], [30, 50], [70, 50], [30, 74], [70, 74]] };
  function domino([a, b]) {
    const half = (v, dy) => PIPS[v].map(([x, y]) => `<circle cx="${(35 + (x - 50) * 0.85).toFixed(1)}" cy="${(dy + 28 + (y - 50) * 0.85).toFixed(1)}" r="5.5" fill="var(--fig)"/>`).join('');
    return `<svg class="domino" viewBox="0 0 70 130"><rect x="2.5" y="2.5" width="65" height="125" rx="10" fill="var(--card)" stroke="var(--fig)" stroke-width="3"/><line x1="10" y1="65" x2="60" y2="65" stroke="var(--fig)" stroke-width="2.5"/>${half(a, 6)}${half(b, 66)}</svg>`;
  }
  function dominos(dif) {
    const m = (x) => ((x % 7) + 7) % 7;
    let tiles, e;
    const a0 = U.rnd(0, 6), b0 = U.rnd(0, 6);
    if (dif === 1) { const s = U.pick([1, 2, -1]); tiles = Array.from({ length: 5 }, (_, i) => [m(a0 + s * i), m(b0 + s * i)]); e = `Arriba y abajo ${s > 0 ? 'suman' : 'restan'} ${Math.abs(s)} cada vez.`; }
    else if (dif === 2) { const s = U.pick([1, 2, 3]), t = U.pick([-1, -2, 2]); tiles = Array.from({ length: 5 }, (_, i) => [m(a0 + s * i), m(b0 + t * i)]); e = `La parte de arriba suma ${s} y la de abajo ${t > 0 ? 'suma' : 'resta'} ${Math.abs(t)} (después del 6 viene el 0).`; }
    else { const s = U.pick([1, 2]), t = U.pick([3, -1]); tiles = []; let a = a0, b = b0; for (let i = 0; i < 5; i++) { tiles.push([a, b]); const na = m(b + s), nb = m(a + t); a = na; b = nb; } e = `Cruzado: la parte de arriba es la de abajo anterior +${s}; la de abajo es la de arriba anterior ${t > 0 ? '+' : ''}${t} (después del 6 viene el 0).`; }
    const ok = tiles[4];
    const vars = [[ok[1], ok[0]], [m(ok[0] + 1), ok[1]], [ok[0], m(ok[1] - 1)], [m(ok[0] - 1), m(ok[1] + 1)], [ok[0], m(ok[1] + 1)]];
    const seen = new Set([ok.join()]);
    const wrong = [];
    for (const v of vars) if (!seen.has(v.join())) { seen.add(v.join()); wrong.push(v); }
    return U.mkQ({
      area: 'abstracto', tipo: 'Dominós', html: true, opcionesHtml: true,
      enunciado: `¿Qué ficha continúa la serie? <small>(los valores van de 0 a 6; tras el 6 viene el 0)</small><div class="figrow">${tiles.slice(0, 4).map(domino).join('')}<div class="domino q">?</div></div>`,
      correct: domino(ok), wrong: wrong.slice(0, 3).map(domino),
      explicacion: e,
    });
  }

  // ---------- Figura que no encaja ----------
  function intrusa(dif) {
    const mode = dif === 1 ? U.pick(['lados', 'relleno']) : dif === 2 ? U.pick(['espejo', 'puntos', 'lados']) : U.pick(['espejo', 'puntos']);
    let figs, odd, e;
    const rots = U.sample([0, 45, 90, 135, 180, 225, 270, 315], 4);
    if (mode === 'espejo') {
      const shape = U.pick(['bandera', 'efe', 'ele']);
      figs = rots.map((r) => ({ shape, rot: r, fill: shape === 'efe' ? 'none' : 'gris' }));
      odd = { ...figs[3], mirror: true };
      e = 'Tres figuras son la misma pieza girada; la otra es su imagen en el espejo (no se puede obtener girando).';
    } else if (mode === 'puntos') {
      const sides = U.sample([3, 4, 5, 6], 4);
      figs = sides.map((s, i) => ({ shape: 'poly', sides: s, rot: i * 20, dots: s }));
      const s = figs[3].sides;
      odd = { ...figs[3], dots: s === 3 ? 4 : s - 1 };
      e = 'En las figuras correctas el número de puntos coincide con el número de lados del polígono.';
    } else if (mode === 'lados') {
      const s = U.pick([3, 4, 5, 6]);
      figs = rots.map((r) => ({ shape: 'poly', sides: s, rot: r }));
      odd = { ...figs[3], sides: s === 6 ? 5 : s + 1 };
      e = `Todas tienen ${s} lados excepto una.`;
    } else {
      const fl = U.pick(['solido', 'none', 'gris']);
      const shapes = U.sample([{ shape: 'circ' }, { shape: 'poly', sides: 3 }, { shape: 'poly', sides: 4 }, { shape: 'estrella' }, { shape: 'poly', sides: 6 }, { shape: 'poly', sides: 5 }], 4);
      figs = shapes.map((sh) => ({ ...sh, rot: 0, fill: fl }));
      odd = { ...figs[3], fill: fl === 'solido' ? 'none' : 'solido' };
      e = 'Todas comparten el relleno excepto una.';
    }
    return U.mkQ({
      area: 'abstracto', tipo: 'Figura que no encaja', html: true, opcionesHtml: true,
      enunciado: '¿Qué figura <b>no encaja</b> con las demás?',
      correct: figSvg(odd), wrong: figs.slice(0, 3).map((f) => figSvg(f)),
      explicacion: e,
    });
  }

  GEN.abstracto = {
    svg: { figSvg, cellSvg, key },
    tipos: {
      series: { nombre: 'Series de figuras', fn: serieFiguras },
      matrices: { nombre: 'Matrices 3x3', fn: matriz },
      dominos: { nombre: 'Dominós', fn: dominos },
      intrusa: { nombre: 'Figura que no encaja', fn: intrusa },
    },
  };
})();
