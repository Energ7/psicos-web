// Datos guardados en el móvil (localStorage)
const Store = (() => {
  const K = { ses: 'psi.sesiones', det: 'psi.det.', fail: 'psi.falladas', set: 'psi.ajustes', fav: 'psi.favoritos', last: 'psi.ultimaConfig', cla: 'psi.clases', vis: 'psi.clasesVistas', vistas: 'psi.preguntasVistas', uso: 'psi.usoBanco' };
  const MAX_DET = 25; // sesiones con detalle completo para revisar
  const get = (k, def) => { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : def; } catch (e) { return def; } };
  const set = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { console.warn('Sin espacio', e); return false; } };

  const DEF_AJUSTES = {
    tema: 'auto', objetivoTipo: 'preguntas', objetivo: 40, fechaExamen: '2027-01-30',
    recordatorio: false, hora: '19:00', dias: [1, 1, 1, 1, 1, 1, 1], penalizacion: 0, vibrar: true,
  };

  return {
    ajustes() { return { ...DEF_AJUSTES, ...get(K.set, {}) }; },
    guardarAjustes(a) { set(K.set, a); },
    sesiones() { return get(K.ses, []); },
    detalle(id) { return get(K.det + id, null); },
    guardarSesion(resumen, detalle) {
      const s = this.sesiones();
      s.push(resumen);
      set(K.ses, s);
      set(K.det + resumen.id, detalle);
      // limpiar detalles antiguos
      const ids = s.map((x) => x.id);
      const viejos = ids.slice(0, Math.max(0, ids.length - MAX_DET));
      for (const id of viejos) { try { localStorage.removeItem(K.det + id); } catch (e) {} }
    },
    falladas() { return get(K.fail, []); },
    anadirFalladas(qs) {
      const f = this.falladas();
      for (const q of qs) {
        const key = q.area + '|' + q.enunciado.slice(0, 400);
        if (!f.some((x) => x.key === key)) f.push({ ...q, key, ts: Date.now() });
      }
      while (f.length > 300) f.shift();
      set(K.fail, f);
    },
    quitarFalladas(keys) { set(K.fail, this.falladas().filter((x) => !keys.includes(x.key))); },
    favoritos() { return get(K.fav, []); },
    guardarFavoritos(f) { set(K.fav, f); },
    ultimaConfig(area) { return get(K.last, {})[area] || null; },
    guardarUltimaConfig(area, cfg) { const l = get(K.last, {}); l[area] = cfg; set(K.last, l); },
    // ---- Preguntas ya vistas (para no repetir) ----
    _vistasQ: null,
    vistasQ() { if (!this._vistasQ) this._vistasQ = new Set(get(K.vistas, [])); return this._vistasQ; },
    registrarVistasQ(firmas) {
      const arr = get(K.vistas, []).concat(firmas);
      const rec = arr.slice(-6000);
      set(K.vistas, rec);
      this._vistasQ = new Set(rec);
    },
    // Uso de preguntas del banco verbal: id -> marca de tiempo
    _uso: null,
    usoBanco() { if (!this._uso) this._uso = get(K.uso, {}); return this._uso; },
    marcarUsoBanco(id) { const u = this.usoBanco(); u[id] = Date.now(); },
    guardarUsoBanco() { if (this._uso) set(K.uso, this._uso); },
    clasesPropias() { return get(K.cla, []); },
    guardarClasesPropias(c) { set(K.cla, c); },
    vistas() { return get(K.vis, []); },
    marcarVista(id, on) { const v = new Set(this.vistas()); on ? v.add(id) : v.delete(id); set(K.vis, [...v]); },
    exportar() {
      return JSON.stringify({ app: 'psicos', v: 1, fecha: new Date().toISOString(), ajustes: this.ajustes(), sesiones: this.sesiones(), falladas: this.falladas(), favoritos: this.favoritos(), clases: this.clasesPropias(), vistas: this.vistas() });
    },
    importar(txt) {
      const d = JSON.parse(txt);
      if (d.app !== 'psicos' || !Array.isArray(d.sesiones)) throw new Error('El texto no es una copia de seguridad válida.');
      const actuales = this.sesiones();
      const ids = new Set(actuales.map((s) => s.id));
      const todas = actuales.concat(d.sesiones.filter((s) => !ids.has(s.id))).sort((a, b) => a.ts - b.ts);
      set(K.ses, todas);
      if (Array.isArray(d.falladas)) { set(K.fail, []); this.anadirFalladas(d.falladas); }
      if (Array.isArray(d.favoritos)) set(K.fav, d.favoritos);
      if (Array.isArray(d.clases)) { const c = this.clasesPropias(); const ids = new Set(c.map((x) => x.id)); set(K.cla, c.concat(d.clases.filter((x) => !ids.has(x.id)))); }
      if (Array.isArray(d.vistas)) set(K.vis, [...new Set(this.vistas().concat(d.vistas))]);
      if (d.ajustes) set(K.set, { ...this.ajustes(), ...d.ajustes });
      return todas.length - actuales.length;
    },
    borrarTodo() {
      Object.keys(localStorage).filter((k) => k.startsWith('psi.')).forEach((k) => localStorage.removeItem(k));
      this._vistasQ = null; this._uso = null;
    },

    // ---- Estadísticas ----
    // Agrega sesiones en el rango [desde, hasta)
    agregar(desde, hasta) {
      const ses = this.sesiones().filter((s) => s.ts >= desde.getTime() && s.ts < hasta.getTime());
      const tot = { sesiones: ses.length, n: 0, ok: 0, ko: 0, bl: 0, seg: 0, segQ: 0, areas: {} };
      for (const a of Object.keys(AREAS)) tot.areas[a] = { n: 0, ok: 0, ko: 0, bl: 0, seg: 0 };
      for (const s of ses) {
        tot.n += s.n; tot.ok += s.ok; tot.ko += s.ko; tot.bl += s.bl; tot.seg += s.dur;
        for (const [a, v] of Object.entries(s.areas || {})) {
          const t = tot.areas[a]; if (!t) continue;
          t.n += v.n; t.ok += v.ok; t.ko += v.ko; t.bl += v.bl; t.seg += v.seg; tot.segQ += v.seg;
        }
      }
      tot.pct = tot.n ? Math.round((tot.ok / tot.n) * 100) : null;
      tot.media = tot.n ? tot.segQ / tot.n : null;
      tot.lista = ses;
      return tot;
    },
    porDia(desde, dias) {
      const out = [];
      for (let i = 0; i < dias; i++) { const d = U.addDays(desde, i); out.push({ d, ...this.agregar(d, U.addDays(d, 1)) }); }
      return out;
    },
    racha() {
      const dias = new Set(this.sesiones().map((s) => U.dayKey(new Date(s.ts))));
      let d = new Date();
      if (!dias.has(U.dayKey(d))) d = U.addDays(d, -1);
      let n = 0;
      while (dias.has(U.dayKey(d))) { n++; d = U.addDays(d, -1); }
      return n;
    },
    areaDebil(desde, hasta, minN = 8) {
      const ag = this.agregar(desde, hasta);
      let peor = null;
      for (const [a, v] of Object.entries(ag.areas)) {
        if (v.n < minN) continue;
        const p = v.ok / v.n;
        if (!peor || p < peor.p) peor = { a, p, n: v.n };
      }
      return peor;
    },
  };
})();
