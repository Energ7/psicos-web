// Gráficas sencillas en SVG, dibujadas al tamaño real del contenedor
const Charts = {
  // Barras (nº de preguntas) + línea (% acierto). data: [{label, n, pct}]
  barrasLinea(el, data) {
    const W = el.clientWidth || 320, H = el.clientHeight || 190;
    const pl = 30, pr = 30, pt = 12, pb = 22;
    const iw = W - pl - pr, ih = H - pt - pb;
    const maxN = Math.max(5, ...data.map((d) => d.n));
    const bw = iw / data.length;
    const showEvery = data.length > 14 ? (W < 520 ? 5 : 3) : 1;
    let s = '';
    for (let k = 0; k <= 4; k++) {
      const y = pt + ih - (ih * k) / 4;
      s += `<line x1="${pl}" x2="${W - pr}" y1="${y}" y2="${y}" stroke="var(--line)"/>`;
      s += `<text x="${pl - 4}" y="${y + 4}" text-anchor="end">${Math.round((maxN * k) / 4)}</text>`;
      s += `<text x="${W - pr + 4}" y="${y + 4}">${25 * k}%</text>`;
    }
    data.forEach((d, i) => {
      const h = (d.n / maxN) * ih;
      const x = pl + i * bw + bw * 0.15;
      if (d.n) s += `<rect x="${x.toFixed(1)}" y="${(pt + ih - h).toFixed(1)}" width="${(bw * 0.7).toFixed(1)}" height="${h.toFixed(1)}" rx="3" fill="var(--brand)" opacity=".35"/>`;
      if (i % showEvery === 0) s += `<text x="${(pl + i * bw + bw / 2).toFixed(1)}" y="${H - 6}" text-anchor="middle">${U.esc(d.label)}</text>`;
    });
    const pts = data.map((d, i) => (d.pct == null ? null : [pl + i * bw + bw / 2, pt + ih - (d.pct / 100) * ih]));
    let path = '', open = false;
    for (const p of pts) { if (!p) { open = false; continue; } path += `${open ? 'L' : 'M'}${p[0].toFixed(1)} ${p[1].toFixed(1)}`; open = true; }
    s += `<path d="${path}" fill="none" stroke="var(--acc)" stroke-width="2.5" stroke-linejoin="round"/>`;
    s += pts.filter(Boolean).map((p) => `<circle cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" r="3.5" fill="var(--acc)"/>`).join('');
    el.innerHTML = s;
    el.setAttribute('viewBox', `0 0 ${W} ${H}`);
  },
  // Líneas por área. series: {area: [pct|null]}, labels: []
  lineasAreas(el, labels, series) {
    const W = el.clientWidth || 320, H = el.clientHeight || 190;
    const pl = 34, pr = 10, pt = 12, pb = 22;
    const iw = W - pl - pr, ih = H - pt - pb;
    const n = labels.length;
    const x = (i) => pl + (n === 1 ? iw / 2 : (iw * i) / (n - 1));
    let s = '';
    for (let k = 0; k <= 4; k++) {
      const y = pt + ih - (ih * k) / 4;
      s += `<line x1="${pl}" x2="${W - pr}" y1="${y}" y2="${y}" stroke="var(--line)"/><text x="${pl - 4}" y="${y + 4}" text-anchor="end">${25 * k}%</text>`;
    }
    labels.forEach((l, i) => { if (n <= 8 || i % 2 === 0) s += `<text x="${x(i).toFixed(1)}" y="${H - 6}" text-anchor="middle">${U.esc(l)}</text>`; });
    for (const [a, vals] of Object.entries(series)) {
      const col = AREAS[a].color;
      let path = '', open = false;
      vals.forEach((v, i) => { if (v == null) { open = false; return; } const y = pt + ih - (v / 100) * ih; path += `${open ? 'L' : 'M'}${x(i).toFixed(1)} ${y.toFixed(1)}`; open = true; s += `<circle cx="${x(i).toFixed(1)}" cy="${y.toFixed(1)}" r="3" fill="${col}"/>`; });
      s += `<path d="${path}" fill="none" stroke="${col}" stroke-width="2.2"/>`;
    }
    el.innerHTML = s;
    el.setAttribute('viewBox', `0 0 ${W} ${H}`);
  },
};
