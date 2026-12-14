// Aplicación principal
{
  const $ = (sel) => document.querySelector(sel);
  const app = $('#app');
  const Cap = window.Capacitor;
  const isNative = !!(Cap && Cap.isNativePlatform && Cap.isNativePlatform());
  const P = (name) => (Cap && Cap.Plugins ? Cap.Plugins[name] : null);

  const S = { screen: 'inicio', cfg: null, test: null, res: null, statsVista: 'semana', statsOff: 0, timer: null };
  const AREA_KEYS = Object.keys(AREAS);
  const DIF_TXT = ['', 'Fácil', 'Media', 'Difícil'];
  const APP_VER = '14-12-2026';

  // ---------- Tema ----------
  function aplicarTema() {
    const t = Store.ajustes().tema;
    const dark = t === 'oscuro' || (t === 'auto' && matchMedia('(prefers-color-scheme: dark)').matches);
    document.documentElement.dataset.theme = dark ? 'dark' : 'light';
  }
  matchMedia('(prefers-color-scheme: dark)').addEventListener('change', aplicarTema);

  // ---------- Avisos ----------
  let toastT;
  function toast(msg) {
    const t = $('#toast'); t.textContent = msg; t.hidden = false;
    clearTimeout(toastT); toastT = setTimeout(() => (t.hidden = true), 2600);
  }
  function modal(html) {
    const m = $('#modal');
    m.innerHTML = `<div class="sheet">${html}</div>`;
    m.hidden = false;
    return m;
  }
  function cerrarModal() { $('#modal').hidden = true; $('#modal').innerHTML = ''; }
  function confirmar(titulo, texto, si = 'Sí', no = 'Cancelar') {
    return new Promise((res) => {
      const m = modal(`<h2 style="margin-top:0">${titulo}</h2><p>${texto}</p><div class="row" style="margin-top:16px"><button class="btn sec" id="m-no">${no}</button><button class="btn" id="m-si">${si}</button></div>`);
      m.querySelector('#m-si').onclick = () => { cerrarModal(); res(true); };
      m.querySelector('#m-no').onclick = () => { cerrarModal(); res(false); };
    });
  }
  $('#modal').addEventListener('click', (e) => { if (e.target.id === 'modal' && !S.modalFijo) cerrarModal(); });
  function vibrar(ms = 15) { if (Store.ajustes().vibrar && navigator.vibrate) try { navigator.vibrate(ms); } catch (e) {} }

  // ---------- Navegación ----------
  function ir(screen) {
    if (S.screen === 'test' && screen !== 'test') pararTimer();
    S.screen = screen;
    window.scrollTo(0, 0);
    render();
  }
  function render() {
    const r = { inicio: vInicio, config: vConfig, test: vTest, resultados: vResultados, stats: vStats, ajustes: vAjustes, historial: vHistorial, clases: vClases, video: vVideo, consejos: vConsejos }[S.screen];
    app.innerHTML = r();
    if (S.screen === 'stats') dibujarStats();
    if (S.screen === 'test') actualizarTimer();
  }
  const top = (titulo, back = 'inicio') => `<div class="top"><button class="icon-btn" data-act="ir" data-to="${back}" aria-label="Volver">←</button><h1>${titulo}</h1></div>`;

  // ---------- INICIO ----------
  function diasExamen() {
    const f = Store.ajustes().fechaExamen;
    if (!f) return null;
    const hoy = new Date(); hoy.setHours(0, 0, 0, 0);
    return Math.round((U.parseDay(f) - hoy) / 86400000);
  }
  function progresoHoy() {
    const a = Store.ajustes();
    const hoy = new Date(); hoy.setHours(0, 0, 0, 0);
    const ag = Store.agregar(hoy, U.addDays(hoy, 1));
    const hecho = a.objetivoTipo === 'minutos' ? Math.round(ag.seg / 60) : ag.n;
    return { hecho, obj: a.objetivo, ud: a.objetivoTipo === 'minutos' ? 'min' : 'preguntas', ag };
  }
  function avisoInstalar() {
    const standalone = matchMedia('(display-mode: standalone)').matches || navigator.standalone;
    if (isNative || standalone || localStorage.getItem('psi.ocultarInstalar')) return '';
    const ios = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
    const txt = ios ? 'En Safari pulsa <b>Compartir</b> (el cuadrado con la flecha) y luego <b>«Añadir a pantalla de inicio»</b>.' : 'En el menú del navegador elige <b>«Instalar aplicación»</b> o <b>«Añadir a pantalla de inicio»</b> (en Safari para Mac: Archivo → «Añadir al Dock»).';
    return `<div class="card"><b>Instálala para usarla sin internet</b><p>${txt} Así no se pierden tus datos.</p><button class="btn ghost" data-act="ocultarinst" style="min-height:40px">Entendido</button></div>`;
  }
  function vInicio() {
    const d = diasExamen();
    const p = progresoHoy();
    const racha = Store.racha();
    const pct = Math.min(100, Math.round((p.hecho / Math.max(1, p.obj)) * 100));
    const fall = Store.falladas().length;
    const favs = Store.favoritos();
    const sem = Store.agregar(U.addDays(new Date(new Date().setHours(0, 0, 0, 0)), -6), U.addDays(new Date(new Date().setHours(0, 0, 0, 0)), 1));
    const debil = Store.areaDebil(U.addDays(new Date(), -30), U.addDays(new Date(), 1));
    const examTxt = d == null ? '' : d > 0 ? `<div class="big">${d}</div><div>${d === 1 ? 'día' : 'días'} para el examen</div>` : d === 0 ? '<div class="big">¡Hoy!</div><div>es el examen. ¡Mucha suerte!</div>' : '<div class="big">✓</div><div>Examen realizado</div>';
    return `
      <div class="top"><h1>Psicos</h1><button class="icon-btn" data-act="ir" data-to="ajustes" aria-label="Ajustes">⚙</button></div>
      <div class="hero">
        ${examTxt}
        <div class="stats">
          <div><b>${racha}</b><span>${racha === 1 ? 'día seguido' : 'días seguidos'}</span></div>
          <div><b>${p.hecho}/${p.obj}</b><span>${p.ud} hoy</span></div>
          <div><b>${sem.pct == null ? '–' : sem.pct + '%'}</b><span>aciertos 7 días</span></div>
        </div>
        <div class="goal" title="Objetivo diario"><i style="width:${pct}%"></i></div>
      </div>
      ${avisoInstalar()}
      <div class="areas">
        <button class="area-btn wide" data-act="config" data-area="mixto"><b>Simulacro de examen</b><small>Mezcla de las 4 áreas, como el examen real</small></button>
        ${AREA_KEYS.map((a) => `<button class="area-btn" style="--c:${AREAS[a].color}" data-act="config" data-area="${a}"><b>${AREAS[a].nombre}</b><small>${Object.keys(GEN[a].tipos).length} tipos de ejercicio</small></button>`).join('')}
      </div>
      ${debil ? `<div class="card weak" style="margin-top:14px"><b>Área a reforzar:</b> ${AREAS[debil.a].nombre} (${Math.round(debil.p * 100)}% de aciertos en 30 días). <a href="#" data-act="config" data-area="${debil.a}">Practicar ahora</a></div>` : ''}
      ${favs.length ? `<h2>Favoritos</h2>${favs.map((f, i) => `<button class="list-btn" data-act="fav" data-i="${i}"><span>★</span><span class="grow"><b>${U.esc(f.nombre)}</b><br><small>${descCfg(f.cfg)}</small></span></button>`).join('')}` : ''}
      <h2>Aprende</h2>
      <button class="list-btn" data-act="ir" data-to="clases"><span>▶</span><span class="grow"><b>Clases</b><br><small>Vídeos explicativos</small></span>${clasesPendientes() ? `<span class="badge">${clasesPendientes()}</span>` : ''}</button>
      <button class="list-btn" data-act="consejos" data-area=""><span>💡</span><span class="grow"><b>Consejos</b><br><small>Trucos para cada tipo de psicotécnico</small></span></button>
      <h2>Más</h2>
      <button class="list-btn" data-act="config" data-area="repaso" ${fall ? '' : 'disabled'}><span>↺</span><span class="grow"><b>Repasar falladas</b><br><small>Preguntas que fallaste o dejaste en blanco</small></span>${fall ? `<span class="badge">${fall}</span>` : ''}</button>
      <button class="list-btn" data-act="ir" data-to="stats"><span>📈</span><span class="grow"><b>Registro y estadísticas</b><br><small>Diario, semanal y mensual</small></span></button>
      <button class="list-btn" data-act="ir" data-to="historial"><span>🗂</span><span class="grow"><b>Historial de sesiones</b><br><small>Revisa tus tests anteriores</small></span></button>
      <button class="list-btn" data-act="ir" data-to="ajustes"><span>⏰</span><span class="grow"><b>Recordatorio y ajustes</b><br><small>${!isNative ? 'Aviso diario en el Calendario' : Store.ajustes().recordatorio ? 'Recordatorio activo a las ' + Store.ajustes().hora : 'Recordatorio desactivado'}</small></span></button>
    `;
  }

  // ---------- CONFIGURACIÓN ----------
  function cfgDefecto(area) {
    const a = Store.ajustes();
    const base = { area, n: 20, nPorArea: 10, tiempoModo: 'total', tiempoTotal: 15, tiempoPregunta: 45, dif: 2, penal: a.penalizacion, practica: false, orden: 'bloques' };
    if (AREAS[area]) base.tipos = Object.keys(GEN[area].tipos);
    if (area === 'mixto') { base.tiempoTotal = 30; base.areasSel = AREA_KEYS.slice(); }
    if (area === 'repaso') { base.tiempoModo = 'libre'; base.practica = true; base.n = Math.min(20, Store.falladas().length); }
    return base;
  }
  function descCfg(c) {
    const nom = c.area === 'mixto' ? 'Simulacro' : c.area === 'repaso' ? 'Repaso' : AREAS[c.area].nombre;
    const n = c.area === 'mixto' ? `${c.nPorArea * (c.areasSel || AREA_KEYS).length} preguntas` : `${c.n} preguntas`;
    const t = c.tiempoModo === 'libre' ? 'sin tiempo' : c.tiempoModo === 'total' ? `${c.tiempoTotal} min` : `${c.tiempoPregunta} s/pregunta`;
    return `${nom} · ${n} · ${t} · ${DIF_TXT[c.dif]}`;
  }
  const seg = (name, val, opts) => `<div class="seg">${opts.map(([v, t]) => `<button data-act="cfgset" data-k="${name}" data-v="${v}" class="${String(val) === String(v) ? 'on' : ''}">${t}</button>`).join('')}</div>`;
  const stepper = (name, val, min, max, step = 1) => `<div class="stepper"><button data-act="step" data-k="${name}" data-d="${-step}" data-min="${min}" data-max="${max}" aria-label="Menos">−</button><input type="number" inputmode="numeric" id="in-${name}" data-k="${name}" data-min="${min}" data-max="${max}" value="${val}"><button data-act="step" data-k="${name}" data-d="${step}" data-min="${min}" data-max="${max}" aria-label="Más">+</button></div>`;
  function vConfig() {
    const c = S.cfg;
    const titulo = c.area === 'mixto' ? 'Simulacro de examen' : c.area === 'repaso' ? 'Repasar falladas' : AREAS[c.area].nombre;
    const nTot = c.area === 'mixto' ? c.nPorArea * c.areasSel.length : c.n;
    let tipos = '';
    if (AREAS[c.area]) {
      tipos = `<div class="field"><span class="lbl">Tipos de ejercicio</span><div class="chips">${Object.entries(GEN[c.area].tipos).map(([k, t]) => `<button class="chip ${c.tipos.includes(k) ? 'on' : ''}" data-act="tipo" data-k="${k}">${t.nombre}</button>`).join('')}</div></div>`;
    }
    if (c.area === 'mixto') {
      tipos = `<div class="field"><span class="lbl">Áreas incluidas</span><div class="chips">${AREA_KEYS.map((a) => `<button class="chip ${c.areasSel.includes(a) ? 'on' : ''}" data-act="areasel" data-k="${a}">${AREAS[a].nombre}</button>`).join('')}</div></div>
        <div class="field"><span class="lbl">Preguntas por área</span>${stepper('nPorArea', c.nPorArea, 1, 50)}</div>
        <div class="field"><span class="lbl">Orden</span>${seg('orden', c.orden, [['bloques', 'Por bloques'], ['mezclado', 'Mezclado']])}</div>`;
    } else {
      const max = c.area === 'repaso' ? Math.max(1, Store.falladas().length) : 100;
      tipos += `<div class="field"><span class="lbl">Número de preguntas</span>${stepper('n', Math.min(c.n, max), 1, max)}</div>`;
    }
    const tiempo = c.tiempoModo === 'total' ? `<div class="field"><span class="lbl">Minutos en total</span>${stepper('tiempoTotal', c.tiempoTotal, 1, 180)}<small>≈ ${U.fmtNum(Math.round((c.tiempoTotal * 60) / Math.max(1, nTot)))} s por pregunta</small></div>`
      : c.tiempoModo === 'pregunta' ? `<div class="field"><span class="lbl">Segundos por pregunta</span>${stepper('tiempoPregunta', c.tiempoPregunta, 5, 600, 5)}<small>Al agotarse pasa sola a la siguiente (no se puede volver atrás). Total ≈ ${U.fmtTime(c.tiempoPregunta * nTot)}</small></div>` : '';
    return `${top(titulo)}
      ${AREAS[c.area] || c.area === 'mixto' ? `<button class="list-btn" data-act="consejos" data-area="${AREAS[c.area] ? c.area : ''}"><span>💡</span><span class="grow"><b>Consejos</b> para ${AREAS[c.area] ? AREAS[c.area].nombre.toLowerCase() : 'el examen'}</span><span>›</span></button>` : ''}
      <div class="card">
        ${tipos}
        <div class="field"><span class="lbl">Dificultad</span>${seg('dif', c.dif, [[1, 'Fácil'], [2, 'Media'], [3, 'Difícil']])}</div>
        <div class="field"><span class="lbl">Tiempo</span>${seg('tiempoModo', c.tiempoModo, [['libre', 'Sin límite'], ['total', 'Total'], ['pregunta', 'Por pregunta']])}</div>
        ${tiempo}
        <div class="field"><span class="lbl">Penalización por fallo</span>${seg('penal', c.penal, [[0, 'No'], [0.25, '−1/4'], [0.333, '−1/3'], [0.5, '−1/2']])}<small>Cuánto resta cada fallo al calcular la nota.</small></div>
        <label class="switch"><span><b>Modo práctica</b><br><small>Ver la solución después de cada pregunta</small></span><input type="checkbox" data-act="cfgchk" data-k="practica" ${c.practica ? 'checked' : ''}></label>
      </div>
      <button class="btn block" data-act="empezar" style="margin-top:6px">Empezar · ${nTot} preguntas</button>
      <div class="row" style="margin-top:10px"><button class="btn ghost" data-act="guardarfav">★ Guardar como favorito</button></div>`;
  }

  // ---------- GENERAR PREGUNTAS ----------
  function generar(c) {
    const qs = [];
    const usadas = new Set();
    const vistas = Store.vistasQ();
    // Genera una pregunta evitando las ya vistas en sesiones anteriores y las de este test
    const gen1 = (area, tipo) => {
      let q = null, mejor = null;
      for (let k = 0; k < 40; k++) {
        q = GEN[area].tipos[tipo].fn(c.dif);
        const f = U.firma(q);
        if (usadas.has(f)) continue;
        mejor = mejor || q;
        if (!vistas.has(f)) { mejor = q; break; }
      }
      q = mejor || q;
      usadas.add(U.firma(q));
      return q;
    };
    if (c.area === 'repaso') {
      return U.sample(Store.falladas(), c.n).map((q) => ({ ...q }));
    }
    if (c.area === 'mixto') {
      for (const a of c.areasSel) {
        const orden = U.shuffle(Object.keys(GEN[a].tipos));
        for (let i = 0; i < c.nPorArea; i++) qs.push(gen1(a, orden[i % orden.length]));
      }
      Store.guardarUsoBanco();
      return c.orden === 'mezclado' ? U.shuffle(qs) : qs;
    }
    // Reparte los tipos elegidos de forma equilibrada
    const orden = U.shuffle(c.tipos);
    for (let i = 0; i < c.n; i++) qs.push(gen1(c.area, orden[i % orden.length]));
    Store.guardarUsoBanco();
    return U.shuffle(qs);
  }

  // ---------- TEST ----------
  function empezar(c) {
    let qs;
    try { qs = generar(c); } catch (e) { console.error(e); toast('Error al generar las preguntas'); return; }
    if (!qs.length) { toast('No hay preguntas para este test'); return; }
    Store.guardarUltimaConfig(c.area, c);
    S.test = { cfg: c, qs, ans: qs.map(() => null), t: qs.map(() => 0), cur: 0, elapsed: 0, paused: false, locked: new Set(), revealed: new Set(), memoOk: new Set(), memoT: 0, inicio: Date.now() };
    S.screen = 'test';
    render();
    iniciarTimer();
  }
  function limiteTotal() { const c = S.test.cfg; return c.tiempoModo === 'total' ? c.tiempoTotal * 60 : null; }
  function limitePregunta() { const c = S.test.cfg; return c.tiempoModo === 'pregunta' ? c.tiempoPregunta : null; }
  function iniciarTimer() {
    pararTimer();
    let last = performance.now();
    S.timer = setInterval(() => {
      const now = performance.now();
      const dt = (now - last) / 1000; last = now;
      const T = S.test;
      if (!T || T.paused || S.screen !== 'test') return;
      T.elapsed += dt;
      const qc = T.qs[T.cur];
      if (qc.memo && !T.memoOk.has(T.cur)) {
        // fase de memorizar: no cuenta como tiempo de la pregunta
        T.memoT += dt;
        const quedan = Math.ceil((qc.memoSeg || 15) - T.memoT);
        const me = $('#memot'); if (me) me.textContent = `${Math.max(0, quedan)} s`;
        if (quedan <= 0) { T.memoOk.add(T.cur); render(); }
        const lt0 = limiteTotal(); if (lt0 && T.elapsed >= lt0) { toast('Se acabó el tiempo'); finalizar(); return; }
        actualizarTimer();
        return;
      }
      if (!T.locked.has(T.cur) && !T.revealed.has(T.cur)) T.t[T.cur] += dt;
      const lt = limiteTotal(), lp = limitePregunta();
      if (lt && T.elapsed >= lt) { toast('Se acabó el tiempo'); finalizar(); return; }
      if (lp && T.t[T.cur] >= lp && !T.locked.has(T.cur)) {
        T.locked.add(T.cur);
        vibrar(40);
        if (T.cur < T.qs.length - 1) { T.cur++; T.memoT = 0; render(); } else { finalizar(); return; }
      }
      actualizarTimer();
    }, 250);
  }
  function pararTimer() { if (S.timer) clearInterval(S.timer); S.timer = null; }
  function actualizarTimer() {
    const T = S.test; if (!T) return;
    const el = $('#timer'), qe = $('#qtime');
    const lt = limiteTotal(), lp = limitePregunta();
    if (el) {
      el.textContent = lt ? U.fmtTime(lt - T.elapsed) : U.fmtTime(T.elapsed);
      el.classList.toggle('warn', !!lt && lt - T.elapsed <= 60);
    }
    if (qe) {
      const tq = T.t[T.cur];
      qe.textContent = lp ? `Quedan ${Math.max(0, Math.ceil(lp - tq))} s` : `Esta pregunta: ${U.fmtTime(tq)}`;
      qe.classList.toggle('warn', !!lp && lp - tq <= 5);
    }
  }
  function vTest() {
    const T = S.test, c = T.cfg, q = T.qs[T.cur], i = T.cur, n = T.qs.length;
    const respondidas = T.ans.filter((a) => a !== null).length;
    if (T.paused) {
      return `<div class="tbar"><div class="prog"><b>${i + 1}/${n}</b></div><div class="timer" id="timer"></div></div>
        <div class="pausa"><h1>En pausa</h1><p class="muted">El cronómetro está parado.</p><br><button class="btn" data-act="pausa">Continuar</button><br><br><button class="btn ghost" data-act="salirtest">Salir sin guardar</button></div>`;
    }
    if (q.memo && !T.memoOk.has(i) && !T.locked.has(i) && T.ans[i] === null) {
      return `<div class="tbar"><button class="icon-btn" data-act="pausa" aria-label="Pausa">Ⅱ</button><div class="prog"><b>${i + 1}</b> de ${n}<div class="barra"><i style="width:${((i + 1) / n) * 100}%"></i></div></div><div class="timer" id="timer"></div></div>
        <div class="card" style="--c:${AREAS[q.area].color}"><div class="row" style="justify-content:space-between"><span class="qtag">${AREAS[q.area].nombre} · ${q.tipo}</span><span class="qtime warn" id="memot">${Math.ceil((q.memoSeg || 15) - T.memoT)} s</span></div>
        <div class="enun">${q.memo}</div><p class="muted">Cuando se acabe el tiempo, los datos desaparecerán y verás la pregunta.</p></div>
        <div class="tnav"><div class="in"><button class="btn" data-act="memook">Ya lo he memorizado ›</button></div></div>`;
    }
    const revel = c.practica && T.revealed.has(i);
    const figs = q.opcionesHtml;
    const opts = q.opciones.map((o, k) => {
      let cls = T.ans[i] === k ? 'sel' : '';
      if (revel) cls = k === q.correcta ? 'right' : T.ans[i] === k ? 'wrong' : '';
      return `<button class="opt ${cls}" data-act="resp" data-k="${k}" ${revel || T.locked.has(i) ? 'disabled' : ''}><span class="l">${'ABCD'[k]}</span><span>${figs ? o : U.esc(o)}</span></button>`;
    }).join('');
    const sinVolver = c.tiempoModo === 'pregunta';
    const prevDis = i === 0 || sinVolver;
    const ultima = i === n - 1;
    let sigTxt = ultima ? 'Finalizar' : T.ans[i] === null ? 'En blanco ›' : 'Siguiente ›';
    if (c.practica && !revel && T.ans[i] === null) sigTxt = ultima ? 'Finalizar' : 'Saltar ›';
    const color = AREAS[q.area] ? AREAS[q.area].color : 'var(--brand)';
    return `
      <div class="tbar">
        <button class="icon-btn" data-act="pausa" aria-label="Pausa">Ⅱ</button>
        <div class="prog"><b>${i + 1}</b> de ${n} <small>· ${respondidas} respondidas</small><div class="barra"><i style="width:${((i + 1) / n) * 100}%"></i></div></div>
        <div class="timer" id="timer"></div>
      </div>
      <div class="card" style="--c:${color}">
        <div class="row" style="justify-content:space-between"><span class="qtag">${AREAS[q.area] ? AREAS[q.area].nombre : ''} · ${q.tipo}</span><span class="qtime" id="qtime"></span></div>
        <div class="enun">${q.html ? q.enunciado : U.esc(q.enunciado)}</div>
        <div class="opts ${figs ? 'figs' : ''}">${opts}</div>
        ${revel ? `<div class="explic"><b>${T.ans[i] === q.correcta ? '✓ ¡Correcto!' : T.ans[i] === null ? 'En blanco' : '✗ Incorrecto'}</b><br>${U.esc(q.explicacion)}</div>` : ''}
      </div>
      <div class="row"><button class="btn ghost" data-act="mapa" ${sinVolver ? 'disabled' : ''}>Ver todas</button><button class="btn ghost" data-act="finalizar">Terminar test</button></div>
      <div class="tnav"><div class="in">
        <button class="btn sec small" data-act="prev" ${prevDis ? 'disabled' : ''} aria-label="Anterior">‹</button>
        ${T.ans[i] !== null && !revel && !c.practica && !T.locked.has(i) ? '<button class="btn sec" data-act="borrar">Borrar</button>' : ''}
        <button class="btn" data-act="next">${sigTxt}</button>
      </div></div>`;
  }
  function responder(k) {
    const T = S.test, i = T.cur;
    if (T.locked.has(i) || T.revealed.has(i)) return;
    T.ans[i] = k;
    vibrar();
    if (T.cfg.practica) { T.revealed.add(i); vibrar(T.qs[i].correcta === k ? 15 : 60); }
    render();
  }
  function siguiente() {
    const T = S.test;
    if (T.cfg.tiempoModo === 'pregunta') T.locked.add(T.cur);
    if (T.cur < T.qs.length - 1) { T.cur++; T.memoT = 0; window.scrollTo(0, 0); render(); }
    else finalizar(true);
  }
  async function finalizar(preguntar) {
    const T = S.test;
    if (!T) return;
    if (preguntar) {
      const blancos = T.ans.filter((a) => a === null).length;
      T.paused = true;
      const ok = await confirmar('¿Terminar el test?', blancos ? `Tienes ${blancos} pregunta(s) sin responder.` : 'Has respondido todas las preguntas.', 'Terminar', 'Seguir');
      T.paused = false;
      if (!ok) { render(); return; }
    }
    pararTimer();
    const c = T.cfg;
    const res = { ok: 0, ko: 0, bl: 0, areas: {} };
    const fall = [], acertadasRepaso = [];
    T.qs.forEach((q, i) => {
      const a = T.ans[i];
      const ar = (res.areas[q.area] = res.areas[q.area] || { n: 0, ok: 0, ko: 0, bl: 0, seg: 0 });
      ar.n++; ar.seg += T.t[i];
      if (a === null) { res.bl++; ar.bl++; fall.push(q); }
      else if (a === q.correcta) { res.ok++; ar.ok++; if (q.key) acertadasRepaso.push(q.key); }
      else { res.ko++; ar.ko++; fall.push(q); }
    });
    const n = T.qs.length;
    const nota = Math.max(0, ((res.ok - res.ko * c.penal) / n) * 10);
    for (const a of Object.values(res.areas)) a.seg = Math.round(a.seg * 10) / 10;
    const resumen = { id: 's' + Date.now(), ts: Date.now(), dur: Math.round(T.elapsed), area: c.area, dif: c.dif, n, ok: res.ok, ko: res.ko, bl: res.bl, nota: Math.round(nota * 100) / 100, penal: c.penal, areas: res.areas, desc: descCfg(c) };
    const detalle = { cfg: c, qs: T.qs.map(({ key, ts, ...q }) => q), ans: T.ans, t: T.t.map((x) => Math.round(x * 10) / 10) };
    Store.guardarSesion(resumen, detalle);
    Store.registrarVistasQ(T.qs.filter((q, i) => T.ans[i] !== null || T.t[i] > 3).map((q) => U.firma(q)));
    if (c.area === 'repaso') Store.quitarFalladas(acertadasRepaso);
    Store.anadirFalladas(fall.map(({ key, ts, ...q }) => q));
    S.res = { resumen, detalle };
    S.test = null;
    S.screen = 'resultados';
    window.scrollTo(0, 0);
    render();
  }

  // ---------- RESULTADOS ----------
  function revisionHtml(det) {
    return det.qs.map((q, i) => {
      const a = det.ans[i];
      const st = a === null ? 'bl' : a === q.correcta ? 'ok' : 'ko';
      const col = { ok: 'var(--ok)', ko: 'var(--ko)', bl: 'var(--bl)' }[st];
      const opts = q.opciones.map((o, k) => `<div class="opt ${k === q.correcta ? 'right' : k === a ? 'wrong' : ''}"><span class="l">${'ABCD'[k]}</span><span>${q.opcionesHtml ? o : U.esc(o)}</span></div>`).join('');
      return `<details class="rev"><summary><span class="dot" style="background:${col}"></span><span style="flex:1"><b>${i + 1}.</b> ${q.tipo}</span><small>${U.fmtTime(det.t[i])}</small></summary>
        ${q.memo ? `<div class="explic" style="border-color:var(--line);margin-top:0">${q.memo}</div>` : ''}
        <div class="enun" style="font-size:16px">${q.html ? q.enunciado : U.esc(q.enunciado)}</div>
        <div class="opts ${q.opcionesHtml ? 'figs' : ''}">${opts}</div>
        <div class="explic"><b>${st === 'ok' ? '✓ Correcta' : st === 'ko' ? '✗ Fallada' : 'En blanco'}</b><br>${U.esc(q.explicacion)}</div></details>`;
    }).join('');
  }
  function barrasAreas(areas) {
    return `<div class="bars">${Object.entries(areas).filter(([, v]) => v.n).map(([a, v]) => {
      const p = Math.round((v.ok / v.n) * 100);
      return `<div class="bar"><span>${AREAS[a].corto}</span><div class="track"><i style="width:${p}%;background:${AREAS[a].color}"></i></div><span class="v">${p}%</span></div>`;
    }).join('')}</div>`;
  }
  function vResultados() {
    const { resumen: r, detalle: d } = S.res;
    const media = r.n ? d.t.reduce((x, y) => x + y, 0) / r.n : 0;
    const msg = r.nota >= 8 ? '¡Excelente!' : r.nota >= 6.5 ? '¡Muy bien!' : r.nota >= 5 ? 'Aprobado. ¡Sigue así!' : 'A seguir practicando';
    return `${top('Resultados')}
      <div class="card" style="text-align:center"><div class="nota">${U.fmtNum(Math.round(r.nota * 10) / 10)}</div><div class="muted">nota sobre 10${r.penal ? ` (cada fallo resta ${r.penal === 0.333 ? '1/3' : r.penal === 0.25 ? '1/4' : '1/2'})` : ''}</div><h3>${msg}</h3></div>
      <div class="score">
        <div class="card"><b class="okc">${r.ok}</b>aciertos</div>
        <div class="card"><b class="koc">${r.ko}</b>fallos</div>
        <div class="card"><b class="blc">${r.bl}</b>en blanco</div>
        <div class="card"><b>${Math.round((r.ok / r.n) * 100)}%</b>acierto</div>
        <div class="card"><b>${U.fmtTime(r.dur)}</b>tiempo total</div>
        <div class="card"><b>${U.fmtNum(Math.round(media))} s</b>media por pregunta</div>
      </div>
      ${Object.keys(r.areas).length > 1 ? `<h2>Por área</h2><div class="card">${barrasAreas(r.areas)}</div>` : ''}
      <div class="row" style="margin-top:14px"><button class="btn" data-act="repetir">Otro test igual</button><button class="btn sec" data-act="ir" data-to="inicio">Inicio</button></div>
      <h2>Revisión de preguntas</h2><p class="muted">Toca cada pregunta para ver la explicación.</p>
      ${revisionHtml(d)}`;
  }

  // ---------- HISTORIAL ----------
  function vHistorial() {
    const ses = Store.sesiones().slice().reverse();
    if (!ses.length) return `${top('Historial')}<div class="card"><p>Aún no has hecho ningún test. ¡Empieza hoy!</p></div>`;
    return `${top('Historial')}<div class="card">${ses.slice(0, 100).map((s) => {
      const f = new Date(s.ts);
      const det = !!Store.detalle(s.id);
      return `<div class="sess" ${det ? `data-act="versesion" data-id="${s.id}" style="cursor:pointer"` : ''}><span><b>${f.getDate()} ${U.MESES[f.getMonth()].slice(0, 3)} · ${String(f.getHours()).padStart(2, '0')}:${String(f.getMinutes()).padStart(2, '0')}</b><br><small>${U.esc(s.desc || '')}</small></span><span style="text-align:right"><b>${U.fmtNum(Math.round(s.nota * 10) / 10)}</b><br><small>${s.ok}/${s.n} · ${U.fmtTime(s.dur)}</small>${det ? ' ›' : ''}</span></div>`;
    }).join('')}</div><p class="muted">Se guarda la revisión completa de los últimos 25 tests.</p>`;
  }

  // ---------- ESTADÍSTICAS ----------
  function rangoStats() {
    const hoy = new Date(); hoy.setHours(0, 0, 0, 0);
    const o = S.statsOff;
    if (S.statsVista === 'dia') { const d = U.addDays(hoy, o); return { desde: d, hasta: U.addDays(d, 1), titulo: o === 0 ? 'Hoy' : o === -1 ? 'Ayer' : `${U.DIAS[(d.getDay() + 6) % 7]} ${d.getDate()} de ${U.MESES[d.getMonth()]}` }; }
    if (S.statsVista === 'semana') { const d = U.addDays(U.startOfWeek(hoy), 7 * o); const h = U.addDays(d, 7); const f = U.addDays(h, -1); return { desde: d, hasta: h, titulo: o === 0 ? 'Esta semana' : `${d.getDate()} ${U.MESES[d.getMonth()].slice(0, 3)} – ${f.getDate()} ${U.MESES[f.getMonth()].slice(0, 3)}` }; }
    const d = new Date(hoy.getFullYear(), hoy.getMonth() + o, 1); const h = new Date(d.getFullYear(), d.getMonth() + 1, 1);
    return { desde: d, hasta: h, titulo: `${U.MESES[d.getMonth()][0].toUpperCase() + U.MESES[d.getMonth()].slice(1)} ${d.getFullYear()}` };
  }
  function vStats() {
    const r = rangoStats();
    const ag = Store.agregar(r.desde, r.hasta);
    const debil = Store.areaDebil(r.desde, r.hasta, 5);
    const areasHtml = AREA_KEYS.map((a) => {
      const v = ag.areas[a];
      const p = v.n ? Math.round((v.ok / v.n) * 100) : null;
      return `<div class="bar"><span>${AREAS[a].corto}</span><div class="track"><i style="width:${p || 0}%;background:${AREAS[a].color}"></i></div><span class="v">${p == null ? '–' : p + '%'}</span></div><div class="muted" style="font-size:13px;margin:-4px 0 6px 118px">${v.n} preguntas${v.n ? ` · ${U.fmtNum(Math.round(v.seg / v.n))} s de media` : ''}</div>`;
    }).join('');
    return `${top('Estadísticas')}
      ${seg('statsVista', S.statsVista, [['dia', 'Día'], ['semana', 'Semana'], ['mes', 'Mes']]).replace(/cfgset/g, 'statsset')}
      <div class="periodo"><button class="icon-btn" data-act="statsoff" data-d="-1" aria-label="Anterior">‹</button><b>${r.titulo}</b><button class="icon-btn" data-act="statsoff" data-d="1" ${S.statsOff >= 0 ? 'disabled' : ''} aria-label="Siguiente">›</button></div>
      <div class="kpis">
        <div class="card"><b>${ag.sesiones}</b><span>sesiones</span></div>
        <div class="card"><b>${ag.n}</b><span>preguntas</span></div>
        <div class="card"><b>${ag.pct == null ? '–' : ag.pct + '%'}</b><span>aciertos</span></div>
        <div class="card"><b>${ag.media == null ? '–' : U.fmtNum(Math.round(ag.media)) + ' s'}</b><span>tiempo medio por pregunta</span></div>
        <div class="card"><b>${U.fmtTime(ag.seg)}</b><span>tiempo entrenado</span></div>
        <div class="card"><b>${Store.racha()}</b><span>días seguidos (racha)</span></div>
      </div>
      ${S.statsVista !== 'dia' ? `<h2>Evolución</h2><div class="card"><svg class="chart" id="ch1"></svg><div class="legend"><span><i style="background:var(--brand);opacity:.5"></i>Preguntas</span><span><i style="background:var(--acc)"></i>% aciertos</span></div></div>` : ''}
      <h2>Por área</h2>
      ${debil ? `<div class="card weak">Tu área más débil en este periodo: <b>${AREAS[debil.a].nombre}</b> (${Math.round(debil.p * 100)}%). <a href="#" data-act="config" data-area="${debil.a}">Practicar</a></div>` : ''}
      <div class="card bars">${areasHtml}</div>
      <h2>Últimas 8 semanas por área</h2>
      <div class="card"><svg class="chart" id="ch2"></svg><div class="legend">${AREA_KEYS.map((a) => `<span><i style="background:${AREAS[a].color}"></i>${AREAS[a].corto}</span>`).join('')}</div></div>
      ${ag.lista.length ? `<h2>Sesiones</h2><div class="card">${ag.lista.slice().reverse().map((s) => { const f = new Date(s.ts); return `<div class="sess" ${Store.detalle(s.id) ? `data-act="versesion" data-id="${s.id}" style="cursor:pointer"` : ''}><span>${f.getDate()}/${f.getMonth() + 1} ${String(f.getHours()).padStart(2, '0')}:${String(f.getMinutes()).padStart(2, '0')}<br><small>${U.esc(s.desc || '')}</small></span><span><b>${s.ok}/${s.n}</b></span></div>`; }).join('')}</div>` : '<div class="card muted">No hay sesiones en este periodo.</div>'}`;
  }
  function dibujarStats() {
    const r = rangoStats();
    const ch1 = $('#ch1');
    if (ch1) {
      const dias = Math.round((r.hasta - r.desde) / 86400000);
      const data = Store.porDia(r.desde, dias).map((d) => ({ label: S.statsVista === 'semana' ? U.DIAS_C[(d.d.getDay() + 6) % 7] : String(d.d.getDate()), n: d.n, pct: d.pct }));
      Charts.barrasLinea(ch1, data);
    }
    const ch2 = $('#ch2');
    if (ch2) {
      const ini = U.addDays(U.startOfWeek(new Date()), -49);
      const labels = [], series = {};
      AREA_KEYS.forEach((a) => (series[a] = []));
      for (let w = 0; w < 8; w++) {
        const d = U.addDays(ini, 7 * w);
        labels.push(`${d.getDate()}/${d.getMonth() + 1}`);
        const ag = Store.agregar(d, U.addDays(d, 7));
        AREA_KEYS.forEach((a) => series[a].push(ag.areas[a].n ? Math.round((ag.areas[a].ok / ag.areas[a].n) * 100) : null));
      }
      Charts.lineasAreas(ch2, labels, series);
    }
  }
  let rzT;
  window.addEventListener('resize', () => { clearTimeout(rzT); rzT = setTimeout(() => { if (S.screen === 'stats') dibujarStats(); }, 150); });

  // ---------- CLASES ----------
  let CLASES_FIJAS = [];
  async function cargarClases() {
    try { const r = await fetch('datos/clases.json'); const d = await r.json(); CLASES_FIJAS = (d.clases || []).map((c, i) => ({ id: c.id || 'f' + i + '-' + (c.url || ''), ...c, fija: true })); } catch (e) { CLASES_FIJAS = []; }
  }
  const todasClases = () => CLASES_FIJAS.concat(Store.clasesPropias());
  const clasesPendientes = () => { const v = new Set(Store.vistas()); return todasClases().filter((c) => !v.has(c.id)).length; };
  function videoInfo(url) {
    let m;
    const u = String(url || '').trim();
    if ((m = u.match(/(?:youtu\.be\/|youtube(?:-nocookie)?\.com\/(?:watch\?(?:.*&)?v=|embed\/|shorts\/|live\/|v\/))([\w-]{11})/))) {
      const corto = /\/shorts\//.test(u);
      return { tipo: 'youtube', id: m[1], corto, embed: `https://www.youtube-nocookie.com/embed/${m[1]}?rel=0&playsinline=1&modestbranding=1`, abrir: `https://www.youtube.com/watch?v=${m[1]}`, mini: `https://i.ytimg.com/vi/${m[1]}/mqdefault.jpg` };
    }
    if ((m = u.match(/vimeo\.com\/(?:video\/)?(\d+)/))) return { tipo: 'vimeo', id: m[1], embed: `https://player.vimeo.com/video/${m[1]}`, abrir: `https://vimeo.com/${m[1]}` };
    if (/^https?:\/\//.test(u)) return { tipo: 'enlace', abrir: u };
    return null;
  }
  const NOMBRE_AREA = (a) => (AREAS[a] ? AREAS[a].nombre : 'General');
  function vClases() {
    const lista = todasClases();
    const vistas = new Set(Store.vistas());
    const filtro = S.clasesFiltro || '';
    const grupos = ['general', ...AREA_KEYS];
    const filtrada = lista.filter((c) => !filtro || (c.area || 'general') === filtro);
    const tarjeta = (c) => {
      const v = videoInfo(c.url);
      const vista = vistas.has(c.id);
      return `<button class="clase" data-act="vervideo" data-id="${U.esc(c.id)}">
        <span class="mini" style="--c:${AREAS[c.area] ? AREAS[c.area].color : 'var(--brand)'}">${v && v.mini ? `<img src="${U.esc(v.mini)}" alt="" loading="lazy" onerror="this.remove()">` : ''}<i>▶</i></span>
        <span class="grow"><b>${U.esc(c.titulo || 'Sin título')}</b><br><small>${NOMBRE_AREA(c.area)}${c.duracion ? ' · ' + U.esc(c.duracion) : ''}</small></span>
        ${vista ? '<span class="okc" title="Vista">✓</span>' : ''}</button>`;
    };
    let cuerpo;
    if (!lista.length) cuerpo = `<div class="card"><p><b>Aún no hay clases.</b></p><p class="muted">Sube tus vídeos a YouTube (puedes ponerlos como «Oculto» para que solo se vean con el enlace) y añádelos aquí con el botón de abajo, pegando el enlace.</p></div>`;
    else if (!filtrada.length) cuerpo = '<div class="card muted">No hay clases en esta área.</div>';
    else cuerpo = grupos.map((g) => { const cs = filtrada.filter((c) => (c.area || 'general') === g); return cs.length ? `<h3>${NOMBRE_AREA(g)}</h3>${cs.map(tarjeta).join('')}` : ''; }).join('');
    return `${top('Clases')}
      <div class="chips" style="margin:6px 0 4px"><button class="chip ${!filtro ? 'on' : ''}" data-act="clasefiltro" data-k="">Todas</button>${grupos.map((g) => `<button class="chip ${filtro === g ? 'on' : ''}" data-act="clasefiltro" data-k="${g}">${g === 'general' ? 'General' : AREAS[g].corto}</button>`).join('')}</div>
      ${cuerpo}
      <button class="btn sec block" data-act="nuevaclase" style="margin-top:14px">+ Añadir vídeo</button>`;
  }
  function vVideo() {
    const c = todasClases().find((x) => x.id === S.videoId);
    if (!c) return `${top('Clase', 'clases')}<div class="card">No se encuentra esta clase.</div>`;
    const v = videoInfo(c.url);
    const vista = Store.vistas().includes(c.id);
    const reproductor = v && v.embed
      ? `<div class="video ${v.corto ? 'corto' : ''}"><iframe src="${U.esc(v.embed)}" title="${U.esc(c.titulo || 'Vídeo')}" allow="accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture; fullscreen" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe></div>`
      : `<div class="card">Este enlace no se puede ver dentro de la app.</div>`;
    return `${top(U.esc(c.titulo || 'Clase'), 'clases')}
      ${reproductor}
      <p class="muted">${NOMBRE_AREA(c.area)}${c.duracion ? ' · ' + U.esc(c.duracion) : ''}</p>
      ${c.descripcion ? `<p>${U.esc(c.descripcion)}</p>` : ''}
      <label class="switch card"><span><b>Marcar como vista</b></span><input type="checkbox" data-act="vista" data-id="${U.esc(c.id)}" ${vista ? 'checked' : ''}></label>
      <div class="row">${v && v.abrir ? `<a class="btn ghost" href="${U.esc(v.abrir)}" target="_blank" rel="noopener" data-act="abrirext" data-url="${U.esc(v.abrir)}">Abrir en ${v.tipo === 'youtube' ? 'YouTube' : v.tipo === 'vimeo' ? 'Vimeo' : 'el navegador'}</a>` : ''}
      ${AREAS[c.area] ? `<button class="btn" data-act="config" data-area="${c.area}">Practicar ${AREAS[c.area].corto.toLowerCase()}</button>` : ''}</div>
      ${!c.fija ? `<div class="row" style="margin-top:10px"><button class="btn sec" data-act="editarclase" data-id="${U.esc(c.id)}">Editar</button><button class="btn danger" data-act="borrarclase" data-id="${U.esc(c.id)}">Borrar</button></div>` : ''}`;
  }
  function formClase(c) {
    const m = modal(`<h2 style="margin-top:0">${c ? 'Editar vídeo' : 'Añadir vídeo'}</h2>
      <div class="field"><label for="cl-url">Enlace del vídeo (YouTube o Vimeo)</label><input type="text" id="cl-url" inputmode="url" style="width:100%" placeholder="https://youtu.be/…" value="${c ? U.esc(c.url) : ''}"></div>
      <div class="field"><label for="cl-tit">Título</label><input type="text" id="cl-tit" style="width:100%" value="${c ? U.esc(c.titulo) : ''}"></div>
      <div class="field"><label for="cl-area">Área</label><select id="cl-area" style="width:100%">${['general', ...AREA_KEYS].map((g) => `<option value="${g}" ${c && c.area === g ? 'selected' : ''}>${NOMBRE_AREA(g)}</option>`).join('')}</select></div>
      <div class="field"><label for="cl-desc">Descripción (opcional)</label><textarea id="cl-desc" style="font-family:inherit;font-size:16px;min-height:80px">${c ? U.esc(c.descripcion || '') : ''}</textarea></div>
      <div class="row"><button class="btn" id="ok">Guardar</button><button class="btn sec" id="cl">Cancelar</button></div>`);
    m.querySelector('#cl').onclick = cerrarModal;
    m.querySelector('#ok').onclick = () => {
      const url = m.querySelector('#cl-url').value.trim();
      if (!videoInfo(url)) { toast('Pega un enlace válido (https://…)'); return; }
      const datos = { url, titulo: m.querySelector('#cl-tit').value.trim() || 'Clase', area: m.querySelector('#cl-area').value, descripcion: m.querySelector('#cl-desc').value.trim() };
      const lista = Store.clasesPropias();
      if (c) { const i = lista.findIndex((x) => x.id === c.id); if (i >= 0) lista[i] = { ...lista[i], ...datos }; }
      else lista.push({ id: 'c' + Date.now(), ...datos });
      Store.guardarClasesPropias(lista);
      cerrarModal(); toast('Vídeo guardado'); render();
    };
  }

  // ---------- CONSEJOS ----------
  function vConsejos() {
    const foco = S.consejosArea;
    const lista = (xs) => `<ul class="tips">${xs.map((t) => `<li>${U.esc(t)}</li>`).join('')}</ul>`;
    const area = (a) => {
      const C = CONSEJOS[a];
      return `<details class="rev area-tips" style="--c:${AREAS[a].color}" ${foco === a ? 'open' : ''} id="cons-${a}"><summary><span class="dot" style="background:${AREAS[a].color}"></span><b style="flex:1">${AREAS[a].nombre}</b><span>›</span></summary>
        <p class="muted">${U.esc(C.intro)}</p>
        ${Object.entries(C.tipos).map(([k, tips]) => `<h3>${GEN[a].tipos[k] ? GEN[a].tipos[k].nombre : k}</h3>${lista(tips)}`).join('')}
        <button class="btn sec block" data-act="config" data-area="${a}" style="margin-top:8px">Practicar ${AREAS[a].nombre.toLowerCase()}</button></details>`;
    };
    return `${top('Consejos')}
      <div class="card" ${foco ? '' : ''}><h3 style="margin-top:0">${CONSEJOS.general.titulo}</h3>${lista(CONSEJOS.general.puntos)}</div>
      <h2>Por área</h2>
      ${AREA_KEYS.map(area).join('')}`;
  }

  // ---------- AJUSTES ----------
  function vAjustes() {
    const a = Store.ajustes();
    const favs = Store.favoritos();
    return `${top('Ajustes')}
      <h2>Recordatorio diario</h2>
      ${isNative ? `<div class="card">
        <label class="switch"><span><b>Activar recordatorio</b><br><small>Notificación en el móvil a la hora elegida</small></span><input type="checkbox" id="rec-on" ${a.recordatorio ? 'checked' : ''}></label>
        <div class="field"><span class="lbl">Hora</span><input type="time" id="rec-hora" value="${a.hora}"></div>
        <div class="field"><span class="lbl">Días</span><div class="chips">${diasChips(a)}</div></div>
        <div class="row"><button class="btn" data-act="guardarrec">Guardar recordatorio</button><button class="btn ghost" data-act="probarnoti">Probar</button></div>
      </div>` : `<div class="card">
        <p class="muted">En la versión web el aviso lo da el calendario del dispositivo. Elige hora y días y pulsa el botón: se abrirá el Calendario para añadir un evento que se repite, con alarma.</p>
        <div class="field"><span class="lbl">Hora</span><input type="time" id="rec-hora" value="${a.hora}"></div>
        <div class="field"><span class="lbl">Días</span><div class="chips">${diasChips(a)}</div></div>
        <button class="btn block" data-act="ics">Añadir al Calendario</button>
      </div>`}
      <h2>Objetivo y examen</h2>
      <div class="card">
        <div class="field"><span class="lbl">Objetivo diario</span><div class="row"><input type="number" id="obj" min="1" max="1000" value="${a.objetivo}" style="width:110px">${seg('objetivoTipo', a.objetivoTipo, [['preguntas', 'Preguntas'], ['minutos', 'Minutos']]).replace(/cfgset/g, 'ajset').replace('class="seg"', 'class="seg" style="flex:1"')}</div></div>
        <div class="field"><span class="lbl">Fecha del examen</span><input type="date" id="fexamen" value="${a.fechaExamen || ''}"></div>
        <div class="field"><span class="lbl">Penalización por defecto</span>${seg('penalizacion', a.penalizacion, [[0, 'No'], [0.25, '−1/4'], [0.333, '−1/3'], [0.5, '−1/2']]).replace(/cfgset/g, 'ajset')}</div>
      </div>
      <h2>Apariencia</h2>
      <div class="card">
        <div class="field"><span class="lbl">Tema</span>${seg('tema', a.tema, [['auto', 'Automático'], ['claro', 'Claro'], ['oscuro', 'Oscuro']]).replace(/cfgset/g, 'ajset')}</div>
        <label class="switch"><span>Vibrar al responder</span><input type="checkbox" id="vibrar" ${a.vibrar ? 'checked' : ''}></label>
      </div>
      ${favs.length ? `<h2>Favoritos</h2><div class="card">${favs.map((f, i) => `<div class="sess"><span><b>${U.esc(f.nombre)}</b><br><small>${descCfg(f.cfg)}</small></span><button class="btn danger" style="min-height:40px" data-act="borrarfav" data-i="${i}">Borrar</button></div>`).join('')}</div>` : ''}
      <h2>Copia de seguridad</h2>
      <div class="card">
        <p class="muted">Guarda tu registro fuera del móvil (por ejemplo, enviándotelo por WhatsApp o correo) para no perderlo si cambias de móvil o reinstalas.</p>
        <div class="row"><button class="btn sec" data-act="exportar">Exportar</button><button class="btn sec" data-act="importar">Importar</button></div>
      </div>
      <h2>Datos</h2>
      <div class="card"><p class="muted">${Store.sesiones().length} sesiones guardadas · ${Store.falladas().length} preguntas para repasar</p><button class="btn danger block" data-act="borrartodo">Borrar todos los datos</button></div>
      <p class="muted" style="text-align:center;margin-top:20px">Psicos · entrenamiento psicotécnico · versión ${APP_VER}</p>`;
  }
  function diasChips(a) { return U.DIAS.map((d, i) => `<button class="chip ${a.dias[i] ? 'on' : ''}" data-act="dia" data-i="${i}">${d.slice(0, 3)}</button>`).join(''); }
  function descargar(nombre, contenido, tipo) {
    const url = URL.createObjectURL(new Blob([contenido], { type: tipo }));
    const a = document.createElement('a');
    a.href = url; a.download = nombre; document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 60000);
  }
  function crearIcs() {
    const a = leerAjustesForm(); Store.guardarAjustes(a);
    const BY = ['MO', 'TU', 'WE', 'TH', 'FR', 'SA', 'SU'].filter((_, i) => a.dias[i]);
    if (!BY.length) { toast('Elige al menos un día'); return; }
    const [hh, mm] = a.hora.split(':').map(Number);
    const p = (x) => String(x).padStart(2, '0');
    const d = new Date(); d.setDate(d.getDate() + 1);
    const ini = `${d.getFullYear()}${p(d.getMonth() + 1)}${p(d.getDate())}T${p(hh)}${p(mm)}00`;
    const fin = `${d.getFullYear()}${p(d.getMonth() + 1)}${p(d.getDate())}T${p(hh)}${p(Math.min(59, mm + 15))}00`;
    const ex = a.fechaExamen ? `;UNTIL=${a.fechaExamen.replace(/-/g, '')}T235959` : '';
    const ics = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Psicos//ES', 'CALSCALE:GREGORIAN', 'BEGIN:VEVENT', `UID:psicos-recordatorio-${Date.now()}@psicos`, `DTSTAMP:${new Date().toISOString().replace(/[-:]/g, '').slice(0, 15)}Z`,
      `DTSTART:${ini}`, `DTEND:${fin}`, `RRULE:FREQ=WEEKLY;BYDAY=${BY.join(',')}${ex}`, 'SUMMARY:Entrenar psicotécnicos (Psicos)', 'DESCRIPTION:Abre Psicos y haz tu test del día.',
      'BEGIN:VALARM', 'ACTION:DISPLAY', 'DESCRIPTION:Hora de entrenar psicotécnicos', 'TRIGGER:PT0M', 'END:VALARM', 'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
    descargar('recordatorio-psicos.ics', ics, 'text/calendar');
    toast('Abre el archivo y pulsa «Añadir» en el Calendario');
  }
  function leerAjustesForm() {
    const a = Store.ajustes();
    const obj = $('#obj'); if (obj) a.objetivo = Math.max(1, parseInt(obj.value) || a.objetivo);
    const fe = $('#fexamen'); if (fe) a.fechaExamen = fe.value;
    const v = $('#vibrar'); if (v) a.vibrar = v.checked;
    const h = $('#rec-hora'); if (h && h.value) a.hora = h.value;
    const r = $('#rec-on'); if (r) a.recordatorio = r.checked;
    return a;
  }

  // ---------- NOTIFICACIONES ----------
  const FRASES = ['¡Hora de entrenar! Unos minutos de psicotécnicos hoy.', 'Tu racha te espera: haz un test rápido.', 'Cada día cuenta para el examen. ¡Vamos!', 'Un simulacro corto hoy y mañana irás más segura.'];
  async function programarRecordatorio(a) {
    const LN = P('LocalNotifications');
    if (!isNative || !LN) { toast('El recordatorio solo funciona en la app instalada'); return false; }
    try {
      const pend = await LN.getPending();
      if (pend.notifications && pend.notifications.length) await LN.cancel({ notifications: pend.notifications.map((n) => ({ id: n.id })) });
      if (!a.recordatorio) { toast('Recordatorio desactivado'); return true; }
      let perm = await LN.checkPermissions();
      if (perm.display !== 'granted') perm = await LN.requestPermissions();
      if (perm.display !== 'granted') { toast('Necesito permiso para mostrar notificaciones'); return false; }
      try {
        const ex = await LN.checkExactNotificationSetting();
        if (ex && ex.exact_alarm && ex.exact_alarm !== 'granted') {
          const ok = await confirmar('Permitir hora exacta', 'Para que el aviso llegue a la hora justa, activa «Alarmas y recordatorios» para Psicos en la pantalla que se abrirá.', 'Abrir ajustes', 'Ahora no');
          if (ok) await LN.changeExactNotificationSetting();
        }
      } catch (e) { /* no disponible en esta versión de Android */ }
      const [hh, mm] = a.hora.split(':').map(Number);
      const notifs = [];
      a.dias.forEach((on, i) => {
        if (!on) return;
        const weekday = i === 6 ? 1 : i + 2; // Capacitor: 1 = domingo … 7 = sábado
        notifs.push({ id: 100 + i, title: 'Psicos', body: FRASES[i % FRASES.length], schedule: { on: { weekday, hour: hh, minute: mm }, allowWhileIdle: true }, smallIcon: 'ic_stat_icon' });
      });
      if (notifs.length) await LN.schedule({ notifications: notifs });
      toast(notifs.length ? `Recordatorio guardado a las ${a.hora}` : 'No has elegido ningún día');
      return true;
    } catch (e) { console.error(e); toast('No se pudo programar el recordatorio'); return false; }
  }
  async function probarNoti() {
    const LN = P('LocalNotifications');
    if (!isNative || !LN) { toast('Solo funciona en la app instalada'); return; }
    let perm = await LN.checkPermissions();
    if (perm.display !== 'granted') perm = await LN.requestPermissions();
    if (perm.display !== 'granted') { toast('Sin permiso de notificaciones'); return; }
    await LN.schedule({ notifications: [{ id: 999, title: 'Psicos', body: 'Así se verá tu recordatorio diario.', schedule: { at: new Date(Date.now() + 5000), allowWhileIdle: true }, smallIcon: 'ic_stat_icon' }] });
    toast('Llegará una notificación en 5 segundos');
  }

  // ---------- COPIA DE SEGURIDAD ----------
  async function exportar() {
    const txt = Store.exportar();
    const Share = P('Share');
    if (isNative && Share) {
      try { await Share.share({ title: 'Copia de seguridad Psicos', text: txt, dialogTitle: 'Guardar copia de seguridad' }); return; } catch (e) { /* cancelado */ }
    }
    const nombre = `psicos-copia-${U.dayKey()}.json`;
    const m = modal(`<h2 style="margin-top:0">Exportar</h2><p class="muted">Guarda el archivo (en Archivos, iCloud, Drive…) o envíatelo. También puedes copiar el texto.</p><div class="row"><button class="btn" id="dl">Guardar archivo</button>${navigator.canShare ? '<button class="btn sec" id="sh">Compartir</button>' : ''}</div><textarea readonly id="exp" style="margin-top:12px">${U.esc(txt)}</textarea><div class="row" style="margin-top:12px"><button class="btn sec" id="cp">Copiar texto</button><button class="btn sec" id="cl">Cerrar</button></div>`);
    m.querySelector('#dl').onclick = () => descargar(nombre, txt, 'application/json');
    const sh = m.querySelector('#sh');
    if (sh) sh.onclick = async () => { try { const f = new File([txt], nombre, { type: 'application/json' }); if (navigator.canShare({ files: [f] })) await navigator.share({ files: [f], title: 'Copia de seguridad Psicos' }); else await navigator.share({ text: txt }); } catch (e) { /* cancelado */ } };
    m.querySelector('#cp').onclick = async () => { try { await navigator.clipboard.writeText(txt); toast('Copiado'); } catch (e) { m.querySelector('#exp').select(); toast('Selecciona y copia el texto'); } };
    m.querySelector('#cl').onclick = cerrarModal;
  }
  function importar() {
    const m = modal(`<h2 style="margin-top:0">Importar</h2><p class="muted">Pega aquí el texto de la copia de seguridad o elige el archivo. Se añadirán las sesiones que no tengas.</p><textarea id="imp" placeholder="Pega aquí la copia"></textarea><input type="file" id="impf" accept=".json,.txt,application/json,text/plain" style="margin-top:8px"><div class="row" style="margin-top:12px"><button class="btn" id="ok">Importar</button><button class="btn sec" id="cl">Cancelar</button></div>`);
    m.querySelector('#impf').onchange = async (e) => { const f = e.target.files[0]; if (f) m.querySelector('#imp').value = await f.text(); };
    m.querySelector('#cl').onclick = cerrarModal;
    m.querySelector('#ok').onclick = () => {
      try { const n = Store.importar(m.querySelector('#imp').value.trim()); cerrarModal(); toast(`Importado: ${n} sesiones nuevas`); aplicarTema(); render(); }
      catch (e) { toast(e.message.includes('JSON') ? 'El texto no es válido' : e.message); }
    };
  }

  // ---------- ACCIONES ----------
  function clampInput(k, v, min, max) { return Math.min(max, Math.max(min, v)); }
  const A = {
    ir: (d) => ir(d.to),
    clasefiltro: (d) => { S.clasesFiltro = d.k; render(); },
    vervideo: (d) => { S.videoId = d.id; ir('video'); },
    nuevaclase: () => formClase(null),
    editarclase: (d) => formClase(Store.clasesPropias().find((x) => x.id === d.id)),
    borrarclase: async (d) => { if (await confirmar('¿Borrar este vídeo?', 'Se quitará de la lista de clases (el vídeo sigue en YouTube).', 'Borrar', 'Cancelar')) { Store.guardarClasesPropias(Store.clasesPropias().filter((x) => x.id !== d.id)); ir('clases'); } },
    vista: (d, el) => { Store.marcarVista(d.id, el.checked); },
    abrirext: (d) => { if (isNative) { window.location.href = d.url; } else { window.open(d.url, '_blank', 'noopener'); } },
    consejos: (d) => { S.consejosArea = d.area || ''; ir('consejos'); if (d.area) setTimeout(() => { const el = document.getElementById('cons-' + d.area); if (el) el.scrollIntoView({ block: 'start' }); }, 50); },
    config: (d) => {
      const area = d.area;
      if (area === 'repaso' && !Store.falladas().length) { toast('No tienes preguntas falladas'); return; }
      S.cfg = { ...cfgDefecto(area), ...(Store.ultimaConfig(area) || {}) };
      if (area === 'repaso') S.cfg.n = Math.min(S.cfg.n || 20, Store.falladas().length);
      if (AREAS[area]) S.cfg.tipos = S.cfg.tiposVer === 3 ? (S.cfg.tipos || []).filter((t) => GEN[area].tipos[t]) : Object.keys(GEN[area].tipos);
      S.cfg.tiposVer = 3; if (AREAS[area] && !S.cfg.tipos.length) S.cfg.tipos = Object.keys(GEN[area].tipos);
      ir('config');
    },
    cfgset: (d) => { const v = isNaN(Number(d.v)) ? d.v : Number(d.v); S.cfg[d.k] = v; render(); },
    cfgchk: (d, el) => { S.cfg[d.k] = el.checked; },
    step: (d) => { const k = d.k; S.cfg[k] = clampInput(k, (Number(S.cfg[k]) || 0) + Number(d.d), Number(d.min), Number(d.max)); render(); },
    tipo: (d) => { const t = S.cfg.tipos; const i = t.indexOf(d.k); if (i >= 0) { if (t.length > 1) t.splice(i, 1); else toast('Elige al menos un tipo'); } else t.push(d.k); render(); },
    areasel: (d) => { const t = S.cfg.areasSel; const i = t.indexOf(d.k); if (i >= 0) { if (t.length > 1) t.splice(i, 1); else toast('Elige al menos un área'); } else t.push(d.k); t.sort((a, b) => AREA_KEYS.indexOf(a) - AREA_KEYS.indexOf(b)); render(); },
    empezar: () => empezar(JSON.parse(JSON.stringify(S.cfg))),
    guardarfav: () => {
      const m = modal(`<h2 style="margin-top:0">Guardar favorito</h2><div class="field"><label for="fn">Nombre</label><input type="text" id="fn" style="width:100%" value="${U.esc(descCfg(S.cfg).split(' · ').slice(0, 2).join(' '))}"></div><div class="row"><button class="btn" id="ok">Guardar</button><button class="btn sec" id="cl">Cancelar</button></div>`);
      m.querySelector('#cl').onclick = cerrarModal;
      m.querySelector('#ok').onclick = () => { const f = Store.favoritos(); f.push({ nombre: m.querySelector('#fn').value.trim() || 'Favorito', cfg: JSON.parse(JSON.stringify(S.cfg)) }); Store.guardarFavoritos(f); cerrarModal(); toast('Guardado en favoritos'); };
    },
    fav: (d) => { const f = Store.favoritos()[Number(d.i)]; if (!f) return; if (f.cfg.area === 'repaso') { f.cfg.n = Math.min(f.cfg.n, Store.falladas().length); if (!f.cfg.n) { toast('No hay falladas'); return; } } empezar(JSON.parse(JSON.stringify(f.cfg))); },
    borrarfav: (d) => { const f = Store.favoritos(); f.splice(Number(d.i), 1); Store.guardarFavoritos(f); render(); },
    resp: (d) => responder(Number(d.k)),
    memook: () => { S.test.memoOk.add(S.test.cur); render(); },
    borrar: () => { S.test.ans[S.test.cur] = null; render(); },
    next: () => siguiente(),
    prev: () => { const T = S.test; if (T.cur > 0 && T.cfg.tiempoModo !== 'pregunta') { T.cur--; T.memoT = 0; render(); } },
    pausa: () => { S.test.paused = !S.test.paused; render(); },
    finalizar: () => finalizar(true),
    salirtest: async () => { if (await confirmar('¿Salir sin guardar?', 'Se perderá este test.', 'Salir', 'Seguir')) { pararTimer(); S.test = null; ir('inicio'); } },
    mapa: () => {
      const T = S.test;
      const m = modal(`<h2 style="margin-top:0">Ir a la pregunta</h2><div class="mapa">${T.qs.map((_, i) => `<button class="${T.ans[i] !== null ? 'done' : ''} ${i === T.cur ? 'cur' : ''}" data-i="${i}">${i + 1}</button>`).join('')}</div><p class="muted">Verde: respondidas.</p><button class="btn sec block" id="cl">Cerrar</button>`);
      m.querySelector('#cl').onclick = cerrarModal;
      m.querySelectorAll('.mapa button').forEach((b) => (b.onclick = () => { T.cur = Number(b.dataset.i); T.memoT = 0; cerrarModal(); render(); }));
    },
    repetir: () => empezar(JSON.parse(JSON.stringify(S.res.detalle.cfg))),
    versesion: (d) => { const det = Store.detalle(d.id); const r = Store.sesiones().find((s) => s.id === d.id); if (det && r) { S.res = { resumen: r, detalle: det }; ir('resultados'); } },
    statsset: (d) => { S.statsVista = d.v; S.statsOff = 0; render(); },
    statsoff: (d) => { S.statsOff = Math.min(0, S.statsOff + Number(d.d)); render(); },
    ajset: (d) => { const a = leerAjustesForm(); a[d.k] = isNaN(Number(d.v)) ? d.v : Number(d.v); Store.guardarAjustes(a); aplicarTema(); render(); },
    dia: (d) => { const a = leerAjustesForm(); a.dias[Number(d.i)] = a.dias[Number(d.i)] ? 0 : 1; Store.guardarAjustes(a); render(); },
    guardarrec: async () => { const a = leerAjustesForm(); Store.guardarAjustes(a); await programarRecordatorio(a); },
    probarnoti: () => probarNoti(),
    ics: () => crearIcs(),
    ocultarinst: () => { try { localStorage.setItem('psi.ocultarInstalar', '1'); } catch (e) {} render(); },
    exportar: () => exportar(),
    importar: () => importar(),
    borrartodo: async () => { if (await confirmar('¿Borrar todo?', 'Se borrarán el registro, las falladas, los favoritos y los ajustes. No se puede deshacer.', 'Borrar', 'Cancelar')) { Store.borrarTodo(); aplicarTema(); toast('Datos borrados'); ir('inicio'); } },
  };
  document.addEventListener('click', (e) => {
    const el = e.target.closest('[data-act]');
    if (!el || el.disabled) return;
    if (el.tagName === 'A') e.preventDefault();
    const fn = A[el.dataset.act];
    if (fn) fn(el.dataset, el);
  });
  // Campos numéricos de la configuración
  document.addEventListener('change', (e) => {
    const el = e.target;
    if (S.screen === 'config' && el.matches('input[type=number][data-k]')) {
      const v = parseInt(el.value);
      S.cfg[el.dataset.k] = clampInput(el.dataset.k, isNaN(v) ? Number(el.dataset.min) : v, Number(el.dataset.min), Number(el.dataset.max));
      render();
    }
    if (S.screen === 'ajustes' && ['obj', 'fexamen', 'vibrar', 'rec-hora', 'rec-on'].includes(el.id)) {
      const a = leerAjustesForm();
      Store.guardarAjustes(a);
      if (isNative && (el.id === 'rec-on' || el.id === 'rec-hora')) programarRecordatorio(a);
    }
  });

  // ---------- Botón atrás de Android y segundo plano ----------
  const AppP = P('App');
  if (AppP) {
    AppP.addListener('backButton', async () => {
      if (!$('#modal').hidden) { cerrarModal(); return; }
      if (S.screen === 'test') { S.test.paused = true; render(); return; }
      if (S.screen === 'inicio') { AppP.exitApp(); return; }
      ir(S.screen === 'video' ? 'clases' : 'inicio');
    });
    AppP.addListener('appStateChange', ({ isActive }) => { if (!isActive && S.screen === 'test' && S.test && !S.test.paused) { S.test.paused = true; render(); } });
  }
  document.addEventListener('visibilitychange', () => { if (document.hidden && S.screen === 'test' && S.test && !S.test.paused) { S.test.paused = true; render(); } });

  // ---------- Arranque ----------
  if (!isNative && 'serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost')) {
    const habiaSW = !!navigator.serviceWorker.controller;
    let recargado = false;
    navigator.serviceWorker.addEventListener('controllerchange', () => {
      // Hay una versión nueva: recarga una vez (si no se está haciendo un test)
      if (!habiaSW || recargado) return;
      if (S.screen === 'test') { toast('Hay una versión nueva: se aplicará al terminar el test'); return; }
      recargado = true; location.reload();
    });
    navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' }).then((r) => r.update()).catch((e) => console.warn('SW', e));
  }
  (async () => {
    aplicarTema();
    await Promise.all([GEN.verbal.cargar(), cargarClases()]);
    render();
  })();

  window.__psicos = { S, A, render, empezar };
}
