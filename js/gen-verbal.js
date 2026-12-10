// Generadores de RAZONAMIENTO VERBAL (a partir del banco editable datos/verbal.json)
(() => {
  let B = null;
  const byDif = (arr, dif, get) => {
    const f = arr.filter((x) => Math.abs(get(x) - dif) <= 1);
    return f.length ? f : arr;
  };
  // Elige la pregunta del banco usada hace más tiempo (o nunca), para no repetir entre sesiones
  function elegir(lista, dif, get, id) {
    const pool = byDif(lista, dif, get);
    const uso = typeof Store !== 'undefined' ? Store.usoBanco() : {};
    const conT = pool.map((x) => ({ x, t: uso[id(x)] || 0 }));
    const minT = Math.min(...conT.map((c) => c.t));
    // candidatas: nunca usadas o las más antiguas (el 25% menos reciente)
    const orden = conT.slice().sort((a, b) => a.t - b.t);
    const corte = minT === 0 ? conT.filter((c) => c.t === 0) : orden.slice(0, Math.max(1, Math.ceil(orden.length / 4)));
    const x = U.pick(corte).x;
    if (typeof Store !== 'undefined') Store.marcarUsoBanco(id(x));
    else uso[id(x)] = Date.now();
    return x;
  }

  function sinonimo(dif) {
    const [w, ok, ...rest] = elegir(B.sinonimos, dif, (x) => x[5], (x) => 's' + x[0]);
    return U.mkQ({ area: 'verbal', tipo: 'Sinónimos', html: true, enunciado: `¿Cuál es el <b>sinónimo</b> de <b class="big">${U.esc(w)}</b>?`, correct: ok, wrong: rest.slice(0, 3), explicacion: `«${w}» significa lo mismo que «${ok}».` });
  }
  function antonimo(dif) {
    const [w, ok, ...rest] = elegir(B.antonimos, dif, (x) => x[5], (x) => 'a' + x[0]);
    return U.mkQ({ area: 'verbal', tipo: 'Antónimos', html: true, enunciado: `¿Cuál es el <b>antónimo</b> (lo contrario) de <b class="big">${U.esc(w)}</b>?`, correct: ok, wrong: rest.slice(0, 3), explicacion: `Lo contrario de «${w}» es «${ok}». Cuidado con los sinónimos y las palabras de sonido parecido.` });
  }
  function analogia(dif) {
    const [a, b, c, ok, d1, d2, d3, rel] = elegir(B.analogias, dif, (x) => x[8], (x) => 'n' + x[0] + x[2]);
    return U.mkQ({ area: 'verbal', tipo: 'Analogías', html: true, enunciado: `<b>${U.esc(a)}</b> es a <b>${U.esc(b)}</b> como <b>${U.esc(c)}</b> es a…`, correct: ok, wrong: [d1, d2, d3], explicacion: `Relación: ${rel}. ${a} → ${b}; ${c} → ${ok}.` });
  }
  function intrusa(dif) {
    const [grupo, odd, ex] = elegir(B.intrusas, dif, (x) => x[3], (x) => 'i' + x[1]);
    return U.mkQ({ area: 'verbal', tipo: 'Palabra que no encaja', enunciado: '¿Qué palabra no pertenece al grupo?', correct: odd, wrong: grupo, explicacion: ex });
  }
  function serie(dif) {
    const [s, ok, wrong, ex] = elegir(B.series, dif, (x) => x[4], (x) => 'e' + x[1]);
    return U.mkQ({ area: 'verbal', tipo: 'Series de palabras', html: true, enunciado: `¿Qué palabra continúa la serie?<div class="serie">${s.map(U.esc).join(', ')}, <b>?</b></div>`, correct: ok, wrong, explicacion: ex });
  }
  function texto(dif) {
    const t = elegir(B.textos, dif, () => dif, (x) => 't' + x.texto.slice(0, 20));
    const [pq, ok, d1, d2, d3, ex] = U.pick(t.preguntas);
    return U.mkQ({ area: 'verbal', tipo: 'Comprensión de textos', html: true, enunciado: `<blockquote>${U.esc(t.texto)}</blockquote><b>${U.esc(pq)}</b>`, correct: ok, wrong: [d1, d2, d3], explicacion: ex });
  }
  function ordenar(dif) {
    const [frase] = elegir(B.frases, dif, (x) => x[1], (x) => 'f' + x[0]);
    const words = frase.split(' ');
    const n = Math.min(words.length, dif === 1 ? 4 : 5);
    // trozos de tamaño parecido
    const chunks = [];
    let i = 0;
    for (let k = 0; k < n; k++) { const size = Math.round((words.length - i) / (n - k)); chunks.push(words.slice(i, i + size).join(' ')); i += size; }
    const letras = 'ABCDE'.slice(0, n).split('');
    const mezcla = U.shuffle(chunks.map((c, idx) => idx));
    // mezcla[j] = índice del trozo mostrado con la letra j
    const letraDe = {}; mezcla.forEach((ci, j) => (letraDe[ci] = letras[j]));
    const ok = chunks.map((_, ci) => letraDe[ci]).join(' – ');
    const wrong = new Set();
    let g = 0;
    while (wrong.size < 3 && g++ < 200) {
      const perm = U.shuffle(chunks.map((_, ci) => ci));
      const dist = perm.reduce((acc, v, k) => acc + (v !== k ? 1 : 0), 0);
      if (dist >= 3) wrong.add(perm.map((ci) => letraDe[ci]).join(' – '));
    }
    const lista = letras.map((l, j) => `<li><b>${l}</b> ${U.esc(chunks[mezcla[j]])}</li>`).join('');
    return U.mkQ({ area: 'verbal', tipo: 'Ordenar frases', html: true, enunciado: `Ordena los fragmentos para formar una frase correcta:<ul class="frag">${lista}</ul>`, correct: ok, wrong: [...wrong], explicacion: `La frase correcta es: «${frase}».` });
  }


  function ortografia(dif) {
    const lista = B.ortografia;
    const bienEscrita = Math.random() < 0.5;
    const [ok, mal] = elegir(lista, dif, () => dif, (x) => 'o' + x[0]);
    const otras = U.sample(lista.filter((x) => x[0] !== ok), 3);
    if (bienEscrita) {
      return U.mkQ({ area: 'verbal', tipo: 'Ortografía', html: true, enunciado: '¿Qué palabra está <b>bien escrita</b>?', correct: ok, wrong: otras.map((x) => x[1]), explicacion: `Se escribe «${ok}». Las otras correctas serían: ${otras.map((x) => x[0]).join(', ')}.` });
    }
    return U.mkQ({ area: 'verbal', tipo: 'Ortografía', html: true, enunciado: '¿Qué palabra tiene una <b>falta de ortografía</b>?', correct: mal, wrong: otras.map((x) => x[0]), explicacion: `«${mal}» está mal: se escribe «${ok}».` });
  }
  const COL = typeof Intl !== 'undefined' ? new Intl.Collator('es', { sensitivity: 'base' }) : { compare: (a, b) => a.localeCompare(b) };
  let PALABRAS = null;
  function palabras() {
    if (PALABRAS) return PALABRAS;
    const set = new Set();
    const add = (w) => { if (typeof w === 'string' && /^[a-záéíóúüñ]{4,}$/i.test(w)) set.add(w.toLowerCase()); };
    B.sinonimos.forEach((x) => x.slice(0, 5).forEach(add));
    B.antonimos.forEach((x) => x.slice(0, 5).forEach(add));
    B.ortografia.forEach((x) => add(x[0]));
    PALABRAS = [...set].sort(COL.compare);
    return PALABRAS;
  }
  function alfabetico(dif) {
    const ws = palabras();
    const n = dif === 1 ? 4 : 5;
    const pref = dif === 3 ? 2 : 1;
    const grupos = {};
    ws.forEach((w) => { const k = w.normalize('NFD').replace(/[̀-ͯ]/g, '').slice(0, pref); (grupos[k] = grupos[k] || []).push(w); });
    let pool = Object.values(grupos).filter((g) => g.length >= n);
    if (!pool.length) pool = Object.values(grupos).filter((g) => g.length >= 4);
    const sel = U.sample(U.pick(pool), n).sort(COL.compare);
    const ok = sel.join(', ');
    const wrong = new Set();
    let g = 0;
    while (wrong.size < 3 && g++ < 100) {
      const a = sel.slice();
      const i = U.rnd(0, n - 2), j = Math.random() < 0.6 ? i + 1 : U.rnd(0, n - 1);
      if (i === j) continue;
      [a[i], a[j]] = [a[j], a[i]];
      if (a.some((w, k) => k && COL.compare(a[k - 1], w) === 0)) continue;
      const x = a.join(', ');
      if (x !== ok) wrong.add(x);
    }
    const cap = (t) => t[0].toUpperCase() + t.slice(1);
    return U.mkQ({ area: 'verbal', tipo: 'Orden alfabético', html: true, enunciado: '¿Qué serie está <b>correctamente ordenada</b> alfabéticamente?', correct: cap(ok), wrong: [...wrong].map(cap), explicacion: `El orden correcto es: ${ok}. Compara letra a letra hasta encontrar la primera distinta (la ñ va después de la n).` });
  }
  function analogiaDoble(dif) {
    const [a, b, c, dd, wr, rel] = elegir(B.analogiasDobles, dif, (x) => x[6], (x) => 'd' + x[1]);
    return U.mkQ({ area: 'verbal', tipo: 'Analogías dobles', html: true, enunciado: `Completa: <b>……</b> es a <b>${U.esc(b.toUpperCase())}</b> como <b>……</b> es a <b>${U.esc(dd.toUpperCase())}</b>`, correct: `${a} – ${c.toLowerCase()}`, wrong: wr, explicacion: `${a} es a ${b} como ${c.toLowerCase()} es a ${dd}. Relación: ${rel}` });
  }
  function sinIntruso(dif) {
    const [w, sins, intr] = elegir(B.sinIntruso, dif, (x) => x[3], (x) => 'n' + x[0]);
    return U.mkQ({ area: 'verbal', tipo: 'Sinónimo intruso', html: true, enunciado: `¿Qué palabra <b>NO</b> es sinónimo de <b class="big">${U.esc(w)}</b>?`, correct: intr, wrong: sins, explicacion: `${sins.join(', ')} son sinónimos de ${w.toLowerCase()}; «${intr}» no lo es.` });
  }

  GEN.verbal = {
    async cargar() {
      try {
        const r = await fetch('datos/verbal.json');
        B = await r.json();
        PALABRAS = null;
      } catch (e) { console.error('No se pudo cargar el banco verbal', e); B = null; }
      return !!B;
    },
    tipos: {
      sinonimos: { nombre: 'Sinónimos', fn: sinonimo },
      antonimos: { nombre: 'Antónimos', fn: antonimo },
      analogias: { nombre: 'Analogías', fn: analogia },
      intrusas: { nombre: 'Palabra que no encaja', fn: intrusa },
      series: { nombre: 'Series de palabras', fn: serie },
      textos: { nombre: 'Comprensión de textos', fn: texto },
      frases: { nombre: 'Ordenar frases', fn: ordenar },
      ortografia: { nombre: 'Ortografía', fn: ortografia },
      alfabetico: { nombre: 'Orden alfabético', fn: alfabetico },
      analogiasdobles: { nombre: 'Analogías dobles', fn: analogiaDoble },
      sinintruso: { nombre: 'Sinónimo intruso', fn: sinIntruso },
    },
  };
})();
