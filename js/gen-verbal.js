// Generadores de RAZONAMIENTO VERBAL (a partir del banco editable datos/verbal.json)
(() => {
  let B = null;
  const byDif = (arr, dif, get) => {
    const f = arr.filter((x) => Math.abs(get(x) - dif) <= 1);
    return f.length ? f : arr;
  };
  // Evita repetir la misma pregunta en una sesión
  const usados = new Set();
  function elegir(lista, dif, get, id) {
    const pool = byDif(lista, dif, get);
    let libres = pool.filter((x) => !usados.has(id(x)));
    if (!libres.length) { pool.forEach((x) => usados.delete(id(x))); libres = pool; }
    const x = U.pick(libres);
    usados.add(id(x));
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

  GEN.verbal = {
    async cargar() {
      try {
        const r = await fetch('datos/verbal.json');
        B = await r.json();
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
    },
  };
})();
