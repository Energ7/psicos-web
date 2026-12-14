// Tipos de ejercicio adicionales para dar más variedad (todos generados o con bancos propios)
(() => {
  const N = U.fmtNum;
  const add = (area, k, nombre, fn) => { GEN[area].tipos[k] = { nombre, fn }; };
  const cap = (t) => t[0].toUpperCase() + t.slice(1);
  const sinTilde = (t) => t.normalize('NFD').replace(/[̀-ͯ]/g, '');

  // =========================== ATENCIÓN ===========================
  const CH = 'ABCDEFGHJKLMNPRSTUVXYZ23456789';
  const codigo = (n) => Array.from({ length: n }, () => U.pick(CH)).join('');

  add('atencion', 'duplicado', 'Código repetido', (dif) => {
    const n = [8, 12, 16][dif - 1], len = [4, 5, 6][dif - 1];
    const set = new Set();
    while (set.size < n - 1) set.add(codigo(len));
    const lista = [...set];
    const rep = U.pick(lista);
    // parecidos al repetido para despistar
    const parecido = rep.slice(0, -1) + U.pick(CH.replace(rep.slice(-1), ''));
    if (!set.has(parecido)) lista[lista.indexOf(U.pick(lista.filter((x) => x !== rep)))] = parecido;
    const todos = U.shuffle(lista.concat([rep]));
    return U.mkQ({
      area: 'atencion', tipo: 'Código repetido', html: true,
      enunciado: `¿Qué código aparece <b>dos veces</b>?<div class="grid-sim mono" style="grid-template-columns:repeat(${dif === 1 ? 2 : 4},1fr);font-size:17px">${todos.map((c) => `<span>${c}</span>`).join('')}</div>`,
      correct: rep, wrong: U.shuffle(lista.filter((x) => x !== rep)).sort((a, b) => (b === parecido) - (a === parecido)),
      explicacion: `El código repetido es ${rep}. Cuidado con ${parecido}, que solo cambia en la última letra.`,
    });
  });

  const TEXTOS = [
    'La selección de personal requiere paciencia, método y una buena dosis de sentido común.',
    'El candidato llegó puntual a la entrevista y respondió con seguridad a todas las preguntas.',
    'Cada mañana revisamos el correo, ordenamos los expedientes y preparamos las nóminas del mes.',
    'Un buen ambiente de trabajo mejora la productividad y reduce el absentismo laboral.',
    'Las bases de la convocatoria se publicaron en el boletín oficial de la provincia.',
    'El tribunal valorará la experiencia, la formación y el resultado de las pruebas psicotécnicas.',
    'La reunión del comité de empresa se celebrará el próximo martes a las diez y media.',
    'Antes de firmar el contrato conviene leer con atención todas sus cláusulas.',
    'El plan de formación incluye cursos de prevención de riesgos y de atención al público.',
    'Los resultados provisionales podrán consultarse en la sede electrónica durante diez días.',
    'Para mejorar la concentración es útil descansar bien y practicar un poco cada día.',
    'La responsable del departamento presentó el informe anual ante la dirección.',
  ];
  add('atencion', 'letras', 'Contar letras', (dif) => {
    const txt = U.pick(TEXTOS);
    const plano = sinTilde(txt.toLowerCase());
    const cand = [...new Set(plano.replace(/[^a-zñ]/g, '').split(''))].filter((c) => !'aeiou'.includes(c) || dif === 1);
    const obj = U.sample(cand, dif + 1).sort();
    const n = plano.split('').filter((c) => obj.includes(c)).length;
    return U.mkQ({
      area: 'atencion', tipo: 'Contar letras', html: true,
      enunciado: `¿Cuántas veces aparecen en total las letras <b class="mono">${obj.map((c) => c.toUpperCase()).join(', ')}</b> en este texto? <small>(mayúsculas y minúsculas cuentan igual)</small><blockquote>${U.esc(txt)}</blockquote>`,
      correct: n, wrong: U.near(n, { min: 0, spread: 3 }), keepOrder: true,
      explicacion: `Total: ${n} (${obj.map((c) => `${c.toUpperCase()}: ${plano.split('').filter((x) => x === c).length}`).join(', ')}).`,
    });
  });

  const NOMBRES = ['Alonso Pérez, M.', 'Benítez Gil, R.', 'Cano Ruiz, L.', 'Díaz Mora, P.', 'Espinosa Rey, A.', 'Fuentes Gallardo, J.', 'García Lara, E.', 'Herrera Sanz, T.', 'Iglesias Vela, C.', 'Jurado Peña, S.', 'Luque Marín, N.', 'Medina Rojas, B.'];
  const errorCopia = (s) => {
    const i = U.rnd(1, s.length - 1);
    if (/\d/.test(s[i])) return s.slice(0, i) + ((Number(s[i]) + U.rnd(1, 8)) % 10) + s.slice(i + 1);
    if (/[a-záéíóú]/i.test(s[i])) { const j = Math.min(s.length - 2, i); if (s[j] !== s[j + 1] && /[a-z]/i.test(s[j + 1])) return s.slice(0, j) + s[j + 1] + s[j] + s.slice(j + 2); }
    return s.slice(0, i) + s.slice(i + 1);
  };
  add('atencion', 'copia', 'Errores de copia', (dif) => {
    const n = [4, 5, 6][dif - 1];
    const filas = U.sample(NOMBRES, n).map((nm) => { const tel = `9${U.rnd(10, 99)} ${U.rnd(100, 999)} ${U.rnd(100, 999)}`; return [nm, tel]; });
    let err = 0;
    const copia = filas.map(([nm, tel]) => {
      if (Math.random() < 0.45) { err++; return Math.random() < 0.5 ? [errorCopia(nm), tel] : [nm, errorCopia(tel)]; }
      return [nm, tel];
    });
    const tabla = `<table class="pares" style="font-size:15px"><tr><td></td><td><b>Original</b></td><td><b>Copia</b></td></tr>${filas.map((f, i) => `<tr><td class="num">${i + 1}</td><td>${U.esc(f[0])}<br><span class="mono">${f[1]}</span></td><td>${U.esc(copia[i][0])}<br><span class="mono">${copia[i][1]}</span></td></tr>`).join('')}</table>`;
    const opts = []; for (let v = 0; v <= n; v++) if (v !== err) opts.push(v);
    return U.mkQ({
      area: 'atencion', tipo: 'Errores de copia', html: true,
      enunciado: `¿En cuántas filas la copia tiene <b>algún error</b>?${tabla}`,
      correct: err, wrong: opts.sort((a, b) => Math.abs(a - err) - Math.abs(b - err)), keepOrder: true,
      explicacion: `Hay ${err} fila(s) con error: ${copia.map((c, i) => (c[0] !== filas[i][0] || c[1] !== filas[i][1] ? i + 1 : null)).filter(Boolean).join(', ') || 'ninguna'}.`,
    });
  });

  add('atencion', 'posicion', 'Ordenar números', (dif) => {
    const n = [6, 8, 10][dif - 1];
    const set = new Set(); while (set.size < n) set.add(U.rnd(dif === 3 ? 100 : 10, dif === 3 ? 999 : 99));
    const nums = [...set];
    const x = U.pick(nums);
    const asc = Math.random() < 0.5;
    const ord = nums.slice().sort((a, b) => (asc ? a - b : b - a));
    const pos = ord.indexOf(x) + 1;
    const opts = []; for (let v = 1; v <= n; v++) if (v !== pos) opts.push(v);
    return U.mkQ({
      area: 'atencion', tipo: 'Ordenar números', html: true,
      enunciado: `Si ordenas estos números de <b>${asc ? 'menor a mayor' : 'mayor a menor'}</b>, ¿qué posición ocupa el <b>${x}</b>?<div class="serie mono">${nums.map((v) => `<span>${v}</span>`).join('')}</div>`,
      correct: `${pos}.º`, wrong: opts.sort((a, b) => Math.abs(a - pos) - Math.abs(b - pos)).map((v) => `${v}.º`),
      explicacion: `Ordenados: ${ord.join(', ')}. El ${x} está en el puesto ${pos}.`,
    });
  });

  add('atencion', 'reves', 'Serie al revés', (dif) => {
    const s = codigo([6, 8, 10][dif - 1]);
    const r = s.split('').reverse().join('');
    const w = new Set();
    let g = 0;
    while (w.size < 3 && g++ < 100) {
      const a = r.split('');
      const i = U.rnd(0, a.length - 2);
      if (Math.random() < 0.5) [a[i], a[i + 1]] = [a[i + 1], a[i]]; else a[i] = U.pick(CH.replace(a[i], ''));
      const x = a.join(''); if (x !== r) w.add(x);
    }
    return U.mkQ({
      area: 'atencion', tipo: 'Serie al revés', html: true,
      enunciado: `¿Cuál es esta serie escrita <b>al revés</b> (de derecha a izquierda)?<div class="serie mono">${s}</div>`,
      correct: r, wrong: [...w], explicacion: `${s} al revés es ${r}. Truco: lee de dos en dos desde el final.`,
    });
  });

  const PALS = ['mesa', 'lápiz', 'carpeta', 'oficina', 'nómina', 'contrato', 'teclado', 'archivo', 'grapadora', 'informe', 'agenda', 'reunión', 'correo', 'sello', 'factura', 'despacho', 'pantalla', 'cuaderno', 'expediente', 'ventanilla', 'registro', 'firma', 'sobre', 'impresora', 'calendario', 'tijeras', 'estantería', 'buzón', 'carta', 'plazo', 'turno', 'tarea'];
  add('atencion', 'palabras', 'Contar palabras', (dif) => {
    const lista = U.sample(PALS, [10, 14, 18][dif - 1]);
    const modos = [
      () => { const l = U.pick([...new Set(lista.map((w) => sinTilde(w[0])))]); return [`empiezan por <b>${l.toUpperCase()}</b>`, (w) => sinTilde(w[0]) === l]; },
      () => { const l = U.pick(['a', 'o', 'e', 'n', 's', 'r']); return [`terminan en <b>${l.toUpperCase()}</b>`, (w) => sinTilde(w.slice(-1)) === l]; },
      () => { const k = U.rnd(6, 8); return [`tienen <b>más de ${k} letras</b>`, (w) => w.length > k]; },
      () => [`llevan <b>tilde</b>`, (w) => w !== sinTilde(w)],
    ];
    const [txt, f] = U.pick(modos)();
    const n = lista.filter(f).length;
    return U.mkQ({
      area: 'atencion', tipo: 'Contar palabras', html: true,
      enunciado: `¿Cuántas de estas palabras ${txt}?<div class="serie" style="font-size:18px;font-weight:500">${lista.map((w) => `<span>${w}</span>`).join('')}</div>`,
      correct: n, wrong: U.near(n, { min: 0, spread: 2 }), keepOrder: true,
      explicacion: `Son ${n}: ${lista.filter(f).join(', ') || 'ninguna'}.`,
    });
  });

  // =========================== VERBAL ===========================
  const REFRANES = [
    ['A quien madruga', 'Dios le ayuda'], ['Más vale pájaro en mano', 'que ciento volando'], ['No por mucho madrugar', 'amanece más temprano'],
    ['Camarón que se duerme', 'se lo lleva la corriente'], ['En casa de herrero', 'cuchillo de palo'], ['Dime con quién andas', 'y te diré quién eres'],
    ['Perro ladrador', 'poco mordedor'], ['A caballo regalado', 'no le mires el diente'], ['Ojos que no ven', 'corazón que no siente'],
    ['Quien siembra vientos', 'recoge tempestades'], ['El que la sigue', 'la consigue'], ['Agua que no has de beber', 'déjala correr'],
    ['Cría cuervos', 'y te sacarán los ojos'], ['Del dicho al hecho', 'hay mucho trecho'], ['Más vale tarde', 'que nunca'],
    ['A buen entendedor', 'pocas palabras bastan'], ['Cada oveja', 'con su pareja'], ['No hay mal', 'que por bien no venga'],
    ['Quien mucho abarca', 'poco aprieta'], ['Al mal tiempo', 'buena cara'], ['Donde fueres', 'haz lo que vieres'],
    ['El hábito', 'no hace al monje'], ['En boca cerrada', 'no entran moscas'], ['Más sabe el diablo por viejo', 'que por diablo'],
    ['A falta de pan', 'buenas son tortas'], ['Quien bien te quiere', 'te hará llorar'], ['Zapatero', 'a tus zapatos'],
    ['De tal palo', 'tal astilla'], ['Una golondrina', 'no hace verano'], ['Mal de muchos', 'consuelo de tontos'],
    ['Por la boca', 'muere el pez'], ['Haz el bien', 'y no mires a quién'], ['El que avisa', 'no es traidor'],
    ['Las apariencias', 'engañan'], ['Poco a poco', 'se va lejos'], ['Más vale prevenir', 'que curar'],
  ];
  add('verbal', 'refranes', 'Refranes', () => {
    const [a, b] = U.pick(REFRANES);
    return U.mkQ({ area: 'verbal', tipo: 'Refranes', html: true, enunciado: `Completa el refrán: <b>«${U.esc(a)}…»</b>`, correct: b, wrong: U.sample(REFRANES.filter((r) => r[1] !== b), 3).map((r) => r[1]), explicacion: `«${a}, ${b}».` });
  });

  const HOMO = [
    ['Me ___ un vaso de agua, por favor.', 'echas', ['hechas', 'hechos', 'echos'], '«Echar» (servir, tirar) va sin h; «hecho» es de «hacer».'],
    ['Ya he ___ todos los ejercicios.', 'hecho', ['echo', 'hecha', 'echado'], '«Hecho» es participio de «hacer».'],
    ['Espero que ___ suerte en el examen.', 'haya', ['halla', 'aya', 'allá'], '«Haya» es del verbo «haber».'],
    ['El técnico ___ la solución al problema.', 'halla', ['haya', 'aya', 'allá'], '«Halla» es del verbo «hallar» (encontrar).'],
    ['Han puesto una ___ alrededor del solar.', 'valla', ['vaya', 'baya', 'balla'], '«Valla» es una cerca.'],
    ['¡___ sorpresa nos has dado!', 'Vaya', ['Valla', 'Baya', 'Balla'], '«Vaya» es del verbo «ir» o una exclamación.'],
    ['Mañana iremos a ___ en las elecciones.', 'votar', ['botar', 'votear', 'botear'], '«Votar» es emitir un voto; «botar» es saltar o echar un barco al agua.'],
    ['El balón no deja de ___.', 'botar', ['votar', 'botear', 'votear'], '«Botar» es rebotar.'],
    ['El agua circula por un ___ de cobre.', 'tubo', ['tuvo', 'tuvó', 'tubó'], '«Tubo» es un cilindro hueco; «tuvo» es del verbo «tener».'],
    ['Ella ___ que salir antes de la reunión.', 'tuvo', ['tubo', 'tubó', 'tuvó'], '«Tuvo» es del verbo «tener».'],
    ['El testigo decidió ___ el secreto.', 'revelar', ['rebelar', 'revelear', 'rebelear'], '«Revelar» es descubrir; «rebelarse» es sublevarse.'],
    ['Los presos intentaron ___ contra los guardias.', 'rebelarse', ['revelarse', 'rebelase', 'revelase'], '«Rebelarse» es sublevarse.'],
    ['Vamos a ___ la reunión en vídeo.', 'grabar', ['gravar', 'grabbar', 'gravbar'], '«Grabar» es registrar; «gravar» es imponer un impuesto.'],
    ['El Gobierno quiere ___ con un impuesto los envases.', 'gravar', ['grabar', 'gravear', 'grabear'], '«Gravar» es imponer una carga o impuesto.'],
    ['Tiene mucho ___ en los brazos.', 'vello', ['bello', 'veyo', 'beyo'], '«Vello» es pelo corto; «bello» es hermoso.'],
    ['Es un paisaje muy ___.', 'bello', ['vello', 'beyo', 'veyo'], '«Bello» es hermoso.'],
    ['La ___ sube por el tronco del árbol.', 'savia', ['sabia', 'sávia', 'sabía'], '«Savia» es el líquido de las plantas; «sabia» es la que sabe mucho.'],
    ['Mi abuela es una mujer muy ___.', 'sabia', ['savia', 'sávia', 'savía'], '«Sabia» es la que tiene sabiduría.'],
    ['Pon el agua a ___ para la pasta.', 'hervir', ['herbir', 'ervir', 'erbir'], '«Hervir» se escribe con h y v.'],
    ['Cuando ___ el agua, echa la sal.', 'hierva', ['hierba', 'yerva', 'ierva'], '«Hierva» es del verbo «hervir»; «hierba» es la planta.'],
    ['El ganado come ___ en el prado.', 'hierba', ['hierva', 'yerva', 'ierba'], '«Hierba» es la planta.'],
    ['Al ___ del pasillo está el archivo.', 'cabo', ['cavo', 'cábo', 'kabo'], '«Cabo» es extremo o final; «cavo» es del verbo «cavar».'],
    ['Me gusta ir ___ la playa en verano.', 'a', ['ha', 'ah', 'há'], '«A» es preposición; «ha» es del verbo «haber».'],
    ['Ella ___ terminado el informe.', 'ha', ['a', 'ah', 'há'], '«Ha» es del verbo «haber» (ha terminado).'],
    ['No sé ___ vendrá a la reunión.', 'si', ['sí', 'cí', 'ci'], 'El «si» condicional o de duda va sin tilde.'],
    ['Le preguntó y le contestó que ___.', 'sí', ['si', 'ci', 'cí'], 'El «sí» afirmativo lleva tilde.'],
    ['¿___ has guardado los documentos?', 'Dónde', ['Donde', 'Adonde', 'Dondé'], 'Los interrogativos llevan tilde.'],
    ['No entiendo ___ no ha venido.', 'por qué', ['porque', 'porqué', 'por que'], 'En preguntas (también indirectas) se escribe «por qué».'],
  ];
  add('verbal', 'homofonos', 'Palabra correcta', () => {
    const [f, ok, w, ex] = U.pick(HOMO);
    return U.mkQ({ area: 'verbal', tipo: 'Palabra correcta', html: true, enunciado: `Elige la forma correcta para completar la frase:<blockquote>${U.esc(f).replace('___', '<b>_____</b>')}</blockquote>`, correct: ok, wrong: w, explicacion: ex });
  });

  const GENT = [['Almería', 'almeriense'], ['Cádiz', 'gaditano'], ['Córdoba', 'cordobés'], ['Granada', 'granadino'], ['Huelva', 'onubense'], ['Jaén', 'jiennense'], ['Málaga', 'malagueño'], ['Sevilla', 'sevillano'],
    ['Badajoz', 'pacense'], ['Cáceres', 'cacereño'], ['Ciudad Real', 'ciudadrealeño'], ['Toledo', 'toledano'], ['Guadalajara', 'guadalajareño'], ['Cuenca', 'conquense'], ['Albacete', 'albaceteño'],
    ['Salamanca', 'salmantino'], ['Valladolid', 'vallisoletano'], ['Burgos', 'burgalés'], ['León', 'leonés'], ['Zamora', 'zamorano'], ['Ávila', 'abulense'], ['Segovia', 'segoviano'], ['Soria', 'soriano'], ['Palencia', 'palentino'],
    ['Huesca', 'oscense'], ['Zaragoza', 'zaragozano'], ['Teruel', 'turolense'], ['Lleida', 'leridano'], ['Girona', 'gerundense'], ['Tarragona', 'tarraconense'], ['Castellón', 'castellonense'],
    ['Alicante', 'alicantino'], ['Murcia', 'murciano'], ['Santander', 'santanderino'], ['Oviedo', 'ovetense'], ['Lugo', 'lucense'], ['Ourense', 'orensano'], ['Pontevedra', 'pontevedrés'], ['A Coruña', 'coruñés'],
    ['Logroño', 'logroñés'], ['Pamplona', 'pamplonés'], ['Vitoria', 'vitoriano'], ['Bilbao', 'bilbaíno'], ['San Sebastián', 'donostiarra'], ['Madrid', 'madrileño'], ['Ceuta', 'ceutí'], ['Melilla', 'melillense'],
    ['Las Palmas', 'palmense'], ['Santa Cruz de Tenerife', 'tinerfeño'], ['Palma', 'palmesano']];
  add('verbal', 'gentilicios', 'Gentilicios', (dif) => {
    const pool = dif === 1 ? GENT.filter((g) => !/ense$/.test(g[1])) : dif === 3 ? GENT.filter((g) => /ense$|í$|ar$/.test(g[1])) : GENT;
    const [c, g] = U.pick(pool.length >= 4 ? pool : GENT);
    const inv = Math.random() < 0.3;
    if (inv) return U.mkQ({ area: 'verbal', tipo: 'Gentilicios', html: true, enunciado: `¿De dónde es una persona <b>${g}</b>?`, correct: c, wrong: U.sample(GENT.filter((x) => x[0] !== c), 3).map((x) => x[0]), explicacion: `${cap(g)}: de ${c}.` });
    return U.mkQ({ area: 'verbal', tipo: 'Gentilicios', html: true, enunciado: `¿Cuál es el gentilicio de <b>${c}</b>?`, correct: g, wrong: U.sample(GENT.filter((x) => x[1] !== g && (/ense$/.test(x[1]) === /ense$/.test(g) || Math.random() < 0.4)), 3).map((x) => x[1]), explicacion: `Una persona de ${c} es ${g}.` });
  });

  const DEF = [
    ['Que dura poco tiempo', 'efímero', ['eterno', 'eficaz', 'ecuánime']], ['Persona que habla mucho', 'locuaz', ['lacónico', 'locuelo', 'lúcido']],
    ['Que no causa daño', 'inocuo', ['inicuo', 'nocivo', 'ínfimo']], ['Que actúa con imparcialidad', 'ecuánime', ['unánime', 'exánime', 'magnánimo']],
    ['Dinero que se cobra por un trabajo', 'salario', ['subsidio', 'arancel', 'tributo']], ['Ausencia del trabajador en su puesto', 'absentismo', ['abandono', 'despido', 'excedencia']],
    ['Documento que resume la formación y experiencia de una persona', 'currículum', ['expediente', 'certificado', 'informe']], ['Renuncia voluntaria a un empleo', 'dimisión', ['despido', 'jubilación', 'cese']],
    ['Persona que aspira a un puesto', 'candidato', ['becario', 'titular', 'interino']], ['Lugar donde se guardan documentos ordenados', 'archivo', ['almacén', 'registro', 'despacho']],
    ['Que se puede ver o tocar', 'tangible', ['tangente', 'intangible', 'tenaz']], ['Que tiene mucha experiencia', 'veterano', ['novato', 'vetusto', 'venerable']],
    ['Falta de interés o de ánimo', 'apatía', ['empatía', 'simpatía', 'antipatía']], ['Capacidad de ponerse en el lugar del otro', 'empatía', ['apatía', 'simpatía', 'telepatía']],
    ['Que se hace sin querer', 'involuntario', ['voluntario', 'involutivo', 'inverosímil']], ['Que no se puede creer', 'inverosímil', ['verosímil', 'invariable', 'increpable']],
    ['Que dura todo el año', 'perenne', ['caduco', 'perpetuo', 'periódico']], ['Que sucede cada año', 'anual', ['bianual', 'semestral', 'anal']],
    ['Que sucede dos veces al año', 'semestral', ['bienal', 'anual', 'trimestral']], ['Periodo de dos años', 'bienio', ['lustro', 'trienio', 'biénnio']],
    ['Periodo de cinco años', 'lustro', ['década', 'quinquenal', 'bienio']], ['Que no tiene fin', 'infinito', ['finito', 'infame', 'ínfimo']],
    ['Persona que no sabe leer ni escribir', 'analfabeto', ['agnóstico', 'anacrónico', 'iletrado de pago']], ['Que está fuera de su época', 'anacrónico', ['crónico', 'sincrónico', 'anárquico']],
    ['Escrito breve que resume una obra', 'sinopsis', ['sintaxis', 'prólogo', 'epílogo']], ['Parte final de una obra', 'epílogo', ['prólogo', 'preámbulo', 'índice']],
    ['Que se comporta con buena educación', 'cortés', ['corto', 'cortante', 'cortesano']], ['Persona que no come carne ni pescado', 'vegetariano', ['vegetal', 'herbívoro', 'carnívoro']],
    ['Miedo a los lugares cerrados', 'claustrofobia', ['agorafobia', 'acrofobia', 'hidrofobia']], ['Miedo a las alturas', 'acrofobia', ['agorafobia', 'claustrofobia', 'xenofobia']],
    ['Rechazo a los extranjeros', 'xenofobia', ['homofobia', 'acrofobia', 'misantropía']], ['Que obra con prudencia y mesura', 'sensato', ['sensible', 'sensual', 'sensorial']],
    ['Que no se puede evitar', 'inevitable', ['inviable', 'invisible', 'inefable']], ['Que no se puede expresar con palabras', 'inefable', ['inevitable', 'ineficaz', 'inflable']],
    ['Conjunto de trabajadores de una empresa', 'plantilla', ['plantel', 'patronal', 'sindicato']], ['Pago de una deuda en varias partes', 'plazos', ['intereses', 'hipoteca', 'avales']],
  ];
  add('verbal', 'definiciones', 'Definiciones', () => {
    const [d, ok, w] = U.pick(DEF);
    return U.mkQ({ area: 'verbal', tipo: 'Definiciones', html: true, enunciado: `¿Qué palabra corresponde a esta definición?<blockquote>${U.esc(d)}</blockquote>`, correct: ok, wrong: w, explicacion: `${d}: «${ok}».` });
  });

  const ANAG = ['ESCRITORIO', 'CARPETA', 'ARCHIVO', 'NOMINA', 'CONTRATO', 'OFICINA', 'TECLADO', 'INFORME', 'AGENDA', 'REUNION', 'EXAMEN', 'TALENTO', 'EMPRESA', 'SALARIO', 'JORNADA', 'HORARIO', 'TRABAJO', 'DESPACHO', 'FACTURA', 'CORREO', 'MOTIVACION', 'LIDERAZGO', 'EQUIPO', 'PLANTILLA', 'CANDIDATO', 'ENTREVISTA', 'SELECCION', 'FORMACION', 'VACACIONES', 'CALENDARIO', 'PANTALLA', 'IMPRESORA', 'TIJERAS', 'ESTANTERIA', 'SINDICATO', 'CONVENIO', 'BIENESTAR', 'CONTABLE', 'ABOGADO', 'PERSONAL'];
  add('verbal', 'anagramas', 'Anagramas', (dif) => {
    const pool = ANAG.filter((w) => (dif === 1 ? w.length <= 7 : dif === 2 ? w.length <= 9 : w.length >= 8));
    const w = U.pick(pool);
    let m; do m = U.shuffle(w.split('')).join(''); while (m === w);
    const VOC = 'AEIOU', CON = 'BCDFGLMNPRSTVZ';
    const cambia = (x) => { const i = U.rnd(1, x.length - 1); const c = x[i]; const pool = (VOC.includes(c) ? VOC : CON).replace(c, ''); return x.slice(0, i) + U.pick(pool.split('')) + x.slice(i + 1); };
    const fakes = new Set(); let g = 0; while (fakes.size < 2 && g++ < 50) { const f = cambia(w); if (f !== w && !ANAG.includes(f)) fakes.add(f); }
    const otras = [...fakes, ...U.sample(ANAG.filter((x) => x !== w && Math.abs(x.length - w.length) <= 1), 3)];
    return U.mkQ({ area: 'verbal', tipo: 'Anagramas', html: true, enunciado: `¿Qué palabra se forma ordenando estas letras?<div class="serie mono">${m.split('').map((c) => `<span>${c}</span>`).join('')}</div>`, correct: w, wrong: otras, explicacion: `${m} → ${w}. Truco: busca sílabas conocidas y cuenta las letras.` });
  });

  const COMPL = [
    ['La directora ___ la propuesta porque no era viable.', 'rechazó', ['aprobó', 'firmó', 'ratificó'], 'Si no era viable, lo lógico es rechazarla.'],
    ['Aunque estaba cansado, ___ trabajando hasta tarde.', 'siguió', ['dejó', 'abandonó', 'paró'], '«Aunque» indica oposición: a pesar del cansancio, siguió.'],
    ['El informe era tan ___ que nadie lo leyó entero.', 'extenso', ['breve', 'claro', 'conciso'], '«Tan… que nadie lo leyó» indica que era muy largo.'],
    ['Como llovía mucho, el partido se ___.', 'suspendió', ['celebró', 'ganó', 'adelantó'], 'La lluvia es la causa de la suspensión.'],
    ['Es una persona muy ___: nunca llega tarde.', 'puntual', ['impuntual', 'despistada', 'lenta'], 'No llegar tarde es ser puntual.'],
    ['El candidato demostró ser muy ___ al resolver el caso práctico.', 'competente', ['incompetente', 'tímido', 'impuntual'], 'Resolver bien el caso demuestra competencia.'],
    ['Los resultados fueron ___, así que repetiremos la prueba.', 'insuficientes', ['excelentes', 'brillantes', 'definitivos'], 'Se repite la prueba porque no bastaron.'],
    ['El ___ de la empresa ha crecido un 20% este año.', 'beneficio', ['perjuicio', 'déficit', 'despido'], 'Lo que «crece» y es positivo es el beneficio.'],
    ['Para ___ el examen hay que practicar cada día.', 'aprobar', ['suspender', 'olvidar', 'anular'], 'Practicar sirve para aprobar.'],
    ['El acuerdo fue ___ por todos los presentes.', 'aprobado', ['ignorado', 'roto', 'desconocido'], '«Por todos los presentes» indica unanimidad.'],
    ['Su explicación fue tan ___ que todos la entendieron.', 'clara', ['confusa', 'larga', 'aburrida'], 'Si todos la entendieron, era clara.'],
    ['La empresa tuvo que ___ personal por la crisis.', 'reducir', ['contratar', 'premiar', 'ascender'], 'Una crisis lleva a reducir plantilla.'],
    ['El plazo para presentar la solicitud ___ el viernes.', 'vence', ['empieza', 'nace', 'crece'], 'Un plazo «vence» (termina).'],
    ['Si no estudias, ___ tendrás que repetir el examen.', 'probablemente', ['nunca', 'jamás', 'afortunadamente'], 'Es la consecuencia lógica de no estudiar.'],
    ['El testigo dio una versión ___ de los hechos: no coincidía con la de nadie.', 'contradictoria', ['coherente', 'idéntica', 'oficial'], 'Si no coincide, es contradictoria.'],
    ['Antes de ___ el contrato, léelo con atención.', 'firmar', ['romper', 'olvidar', 'imprimir'], 'Se lee antes de firmar.'],
  ];
  add('verbal', 'completar', 'Completar frases', () => {
    const [f, ok, w, ex] = U.pick(COMPL);
    return U.mkQ({ area: 'verbal', tipo: 'Completar frases', html: true, enunciado: `¿Qué palabra completa mejor la frase?<blockquote>${U.esc(f).replace('___', '<b>_____</b>')}</blockquote>`, correct: ok, wrong: w, explicacion: ex });
  });

  // =========================== LÓGICO ===========================
  const hm = (m) => `${String(Math.floor(((m % 1440) + 1440) % 1440 / 60)).padStart(2, '0')}:${String(((m % 60) + 60) % 60).padStart(2, '0')}`;
  add('logico', 'horas', 'Cálculo de horas', (dif) => {
    const ini = U.rnd(6 * 60, 20 * 60) - (U.rnd(0, 59) % 5);
    const dur = dif === 1 ? U.pick([30, 45, 90, 120, 150]) : dif === 2 ? U.rnd(1, 4) * 60 + U.pick([10, 15, 25, 35, 40, 55]) : U.rnd(2, 9) * 60 + U.rnd(1, 59);
    const modo = U.rnd(0, 2);
    const fin = ini + dur;
    const durTxt = `${Math.floor(dur / 60) ? Math.floor(dur / 60) + ' h ' : ''}${dur % 60 ? (dur % 60) + ' min' : ''}`.trim();
    if (modo === 2) {
      return U.mkQ({ area: 'logico', tipo: 'Cálculo de horas', html: true, enunciado: `Una reunión empieza a las <b>${hm(ini)}</b> y termina a las <b>${hm(fin)}</b>. ¿Cuánto dura?`, correct: durTxt, wrong: [dur + 10, dur - 10, dur + 60, dur - 60, dur + 30].filter((x) => x > 0).map((d) => `${Math.floor(d / 60) ? Math.floor(d / 60) + ' h ' : ''}${d % 60 ? (d % 60) + ' min' : ''}`.trim()), explicacion: `De ${hm(ini)} a ${hm(fin)} hay ${durTxt}.` });
    }
    const q = modo === 0 ? `Son las <b>${hm(ini)}</b>. ¿Qué hora será dentro de <b>${durTxt}</b>?` : `Un tren llega a las <b>${hm(fin)}</b> después de un viaje de <b>${durTxt}</b>. ¿A qué hora salió?`;
    const ok = modo === 0 ? fin : ini;
    return U.mkQ({ area: 'logico', tipo: 'Cálculo de horas', html: true, enunciado: q, correct: hm(ok), wrong: [ok + 10, ok - 10, ok + 60, ok - 60, ok + 100].map(hm), explicacion: modo === 0 ? `${hm(ini)} + ${durTxt} = ${hm(fin)}.` : `${hm(fin)} − ${durTxt} = ${hm(ini)}.` });
  });

  add('logico', 'dinero', 'Problemas con dinero', (dif) => {
    const modos = [
      () => { const p = U.rnd(150, 1950) / 100, b = p < 5 ? 5 : p < 10 ? 10 : 20; const c = Math.round((b - p) * 100) / 100; return [`Pagas una compra de ${N(p)} € con un billete de ${b} €. ¿Cuánto te devuelven?`, c, `${b} − ${N(p)} = ${N(c)} €.`]; },
      () => { const u = U.rnd(2, 9), p = U.rnd(105, 495) / 100; const t = Math.round(u * p * 100) / 100; return [`${u} cuadernos a ${N(p)} € cada uno. ¿Cuánto cuestan en total?`, t, `${u} × ${N(p)} = ${N(t)} €.`]; },
      () => { const base = U.rnd(4, 40) * 10, iva = 21; const t = Math.round(base * 1.21 * 100) / 100; return [`Un servicio cuesta ${base} € sin IVA. ¿Cuánto cuesta con un 21% de IVA?`, t, `${base} × 1,21 = ${N(t)} €.`]; },
      () => { const s = U.rnd(12, 30) * 100, g = U.rnd(30, 60); const r = Math.round(s * (1 - g / 100)); return [`Tu sueldo es de ${N(s)} € y gastas el ${g}% en vivienda y comida. ¿Cuánto te queda?`, r, `${N(s)} × ${N(1 - g / 100)} = ${N(r)} €.`]; },
      () => { const pa = U.rnd(2, 6), pb = U.rnd(2, 6), qa = U.rnd(2, 5) * 10, qb = U.rnd(1, 4) * 10; return [`¿Cuánto cuestan ${qa} sellos de ${pa} € y ${qb} sobres de ${pb} €?`, qa * pa + qb * pb, `${qa} × ${pa} + ${qb} × ${pb} = ${qa * pa + qb * pb} €.`]; },
    ];
    const [en, v, ex] = U.pick(modos)();
    const step = Number.isInteger(v) ? Math.max(1, Math.round(v * 0.05)) : 0.1;
    const wrong = [v + step, v - step, v + 2 * step, v + 1, v - 1, v + 3 * step, v + 0.5, v * 2].map((x) => Math.round(x * 100) / 100).filter((x) => x > 0).map((x) => `${N(x)} €`);
    return U.mkQ({ area: 'logico', tipo: 'Problemas con dinero', enunciado: en, correct: `${N(v)} €`, wrong, explicacion: ex });
  });

  add('logico', 'ecuaciones', 'Ecuaciones sencillas', (dif) => {
    const x = U.rnd(2, 15);
    let en, ex;
    if (dif === 1) { const b = U.rnd(3, 30); en = `Si <b>x + ${b} = ${x + b}</b>, ¿cuánto vale x?`; ex = `x = ${x + b} − ${b} = ${x}.`; }
    else if (dif === 2) { const a = U.rnd(2, 9), b = U.rnd(1, 20); en = `Si <b>${a}x ${'+'} ${b} = ${a * x + b}</b>, ¿cuánto vale x?`; ex = `${a}x = ${a * x + b} − ${b} = ${a * x}; x = ${a * x} / ${a} = ${x}.`; }
    else { const a = U.pick([2, 3, 4]), b = U.rnd(2, 12); const tx = { 2: 'El doble', 3: 'El triple', 4: 'El cuádruple' }[a]; en = `${tx} de un número menos ${b} es igual a ${a * x - b}. ¿Cuál es el número?`; ex = `${a}x − ${b} = ${a * x - b} → ${a}x = ${a * x} → x = ${x}.`; }
    return U.mkQ({ area: 'logico', tipo: 'Ecuaciones sencillas', html: true, enunciado: en, correct: x, wrong: U.near(x, { min: 0, spread: 3 }), explicacion: ex });
  });

  const gcd = (a, b) => (b ? gcd(b, a % b) : a);
  add('logico', 'fracciones', 'Fracciones', (dif) => {
    const modo = U.rnd(0, 1);
    if (modo === 0) {
      const fr = new Set(); const arr = [];
      while (arr.length < 4) { const d = U.rnd(2, dif === 3 ? 12 : 9), n = U.rnd(1, d - 1); const v = n / d; const k = v.toFixed(4); if (!fr.has(k)) { fr.add(k); arr.push([n, d, v]); } }
      const mayor = Math.random() < 0.5;
      const best = arr.slice().sort((a, b) => (mayor ? b[2] - a[2] : a[2] - b[2]))[0];
      return U.mkQ({ area: 'logico', tipo: 'Fracciones', html: true, enunciado: `¿Qué fracción es la <b>${mayor ? 'mayor' : 'menor'}</b>?`, correct: `${best[0]}/${best[1]}`, wrong: arr.filter((f) => f !== best).map((f) => `${f[0]}/${f[1]}`), explicacion: `En decimal: ${arr.map((f) => `${f[0]}/${f[1]} = ${N(Math.round(f[2] * 100) / 100)}`).join('; ')}.` });
    }
    const d = U.rnd(2, 9), n = U.rnd(1, d - 1), k = U.rnd(2, dif === 1 ? 4 : 9);
    const g = gcd(n, d), sn = n / g, sd = d / g;
    return U.mkQ({ area: 'logico', tipo: 'Fracciones', html: true, enunciado: `Simplifica la fracción <b>${n * k}/${d * k}</b>`, correct: `${sn}/${sd}`, wrong: [`${sn + 1}/${sd}`, `${sn}/${sd + 1}`, `${sn + 1}/${sd + 1}`, `${sd}/${sn}`, `${sn * 2}/${sd * 3}`], explicacion: `Se dividen numerador y denominador entre ${(n * k) / sn}: ${sn}/${sd}.` });
  });

  const ABC = 'ABCDEFGHIJKLMNÑOPQRSTUVWXYZ';
  add('logico', 'alfanum', 'Series alfanuméricas', (dif) => {
    const a = U.rnd(0, 10), sa = U.rnd(1, dif + 1), n0 = U.rnd(1, 9), sn = U.pick(dif === 1 ? [1, 2, 3] : [2, 3, 4, 5, -1, -2]);
    const L = (i) => ABC[((i % 27) + 27) % 27];
    const t = Array.from({ length: 5 }, (_, i) => `${L(a + sa * i)}${n0 + sn * i + (sn < 0 ? 20 : 0)}`);
    const ok = t.pop();
    const li = a + sa * 4, ni = n0 + sn * 4 + (sn < 0 ? 20 : 0);
    return U.mkQ({ area: 'logico', tipo: 'Series alfanuméricas', html: true, enunciado: `¿Qué sigue en la serie? <small>(alfabeto con Ñ)</small><div class="serie mono">${[...t, '<b>?</b>'].map((x) => `<span>${x}</span>`).join('')}</div>`, correct: ok, wrong: [`${L(li + 1)}${ni}`, `${L(li)}${ni + 1}`, `${L(li - 1)}${ni - 1}`, `${L(li + 1)}${ni + sn}`], explicacion: `La letra avanza ${sa} posiciones y el número ${sn > 0 ? 'suma' : 'resta'} ${Math.abs(sn)}: ${ok}.` });
  });

  const OPS = ['+', '−', '×'];
  const evalOps = (a, o1, b, o2, c) => { const f = (x, o, y) => (o === '+' ? x + y : o === '−' ? x - y : x * y); if (o2 === '×' && o1 !== '×') return f(a, o1, b * c); return f(f(a, o1, b), o2, c); };
  add('logico', 'operadores', 'Signos que faltan', (dif) => {
    for (let g = 0; g < 50; g++) {
      const a = U.rnd(2, 12), b = U.rnd(2, 9), c = U.rnd(2, 9);
      const o1 = U.pick(OPS), o2 = U.pick(OPS);
      const r = evalOps(a, o1, b, o2, c);
      const combos = [];
      for (const x of OPS) for (const y of OPS) combos.push([x, y]);
      const validos = combos.filter(([x, y]) => evalOps(a, x, b, y, c) === r);
      if (validos.length !== 1 || r < 0) continue;
      const wrong = U.shuffle(combos.filter(([x, y]) => !(x === o1 && y === o2))).slice(0, 3).map(([x, y]) => `${x} y ${y}`);
      return U.mkQ({ area: 'logico', tipo: 'Signos que faltan', html: true, enunciado: `¿Qué signos faltan? <small>(primero se multiplica, luego se suma o resta)</small><div class="serie mono">${a} ? ${b} ? ${c} = ${r}</div>`, correct: `${o1} y ${o2}`, wrong, explicacion: `${a} ${o1} ${b} ${o2} ${c} = ${r}.` });
    }
    return GEN.logico.tipos.calculo.fn(dif);
  });

  add('logico', 'matriznum', 'Tablas de números', (dif) => {
    const reglas = [
      ['La tercera columna es la suma de las dos primeras.', (a, b) => a + b],
      ['La tercera columna es la resta de las dos primeras.', (a, b) => a - b],
      ['La tercera columna es el producto de las dos primeras.', (a, b) => a * b],
      ['La tercera columna es el doble de la suma de las dos primeras.', (a, b) => 2 * (a + b)],
      ['La tercera columna es la suma de las dos primeras más 1.', (a, b) => a + b + 1],
    ];
    const [ex, f] = U.pick(dif === 1 ? reglas.slice(0, 2) : dif === 2 ? reglas.slice(0, 4) : reglas);
    let filas;
    for (let g = 0; g < 50; g++) {
      const as = U.sample(Array.from({ length: 16 }, (_, i) => i + 5), 3);
      filas = as.map((a) => { const b = U.rnd(2, a - 1); return [a, b, f(a, b)]; });
      const amb = reglas.some(([e2, f2]) => f2 !== f && filas.slice(0, 2).every((r) => f2(r[0], r[1]) === r[2]));
      if (!amb) break;
    }
    const ok = filas[2][2];
    const html = `<table class="clave" style="max-width:240px">${filas.map((r, i) => `<tr>${r.map((v, j) => `<td>${i === 2 && j === 2 ? '<b>?</b>' : v}</td>`).join('')}</tr>`).join('')}</table>`;
    return U.mkQ({ area: 'logico', tipo: 'Tablas de números', html: true, enunciado: `¿Qué número falta?${html}`, correct: ok, wrong: U.near(ok, { spread: Math.max(2, Math.round(ok * 0.1)) }), explicacion: `${ex} ${filas[2][0]} y ${filas[2][1]} → ${ok}.` });
  });

  add('logico', 'unidades', 'Unidades', (dif) => {
    const M = [
      () => { const h = U.rnd(1, 9) + U.pick([0, 0.5, 0.25, 0.75]); return [`¿Cuántos minutos son ${N(h)} horas?`, h * 60, 'min']; },
      () => { const m = U.rnd(12, 99) * 100; return [`¿Cuántos kilómetros son ${N(m)} metros?`, m / 1000, 'km']; },
      () => { const l = U.rnd(2, 40) / 2; return [`¿Cuántos centilitros son ${N(l)} litros?`, l * 100, 'cl']; },
      () => { const k = U.rnd(2, 30) / 2; return [`¿Cuántos gramos son ${N(k)} kilos?`, k * 1000, 'g']; },
      () => { const d = U.rnd(2, 12); return [`¿Cuántas horas tienen ${d} días?`, d * 24, 'h']; },
      () => { const s = U.rnd(2, 9) * 60 * U.pick([1, 5, 10]); return [`¿Cuántos minutos son ${N(s)} segundos?`, s / 60, 'min']; },
      () => { const c = U.rnd(12, 990); return [`¿Cuántos metros son ${c} centímetros?`, c / 100, 'm']; },
    ];
    const [en, v, ud] = U.pick(M)();
    return U.mkQ({ area: 'logico', tipo: 'Unidades', enunciado: en, correct: `${N(v)} ${ud}`, wrong: [v * 10, v / 10, v + (Number.isInteger(v) ? 10 : 1), v * 100].map((x) => `${N(Math.round(x * 1000) / 1000)} ${ud}`), explicacion: `${en.replace(/^¿Cuánt[oa]s \S+ (son|tienen) /, '').replace('?', '')} = ${N(v)} ${ud}.` });
  });

  add('logico', 'edades', 'Problemas de edades', (dif) => {
    const l = U.rnd(4, 20), k = U.pick([2, 3]), n = U.rnd(2, 10);
    const a = k * l;
    const modos = [
      [`Ana tiene ${k === 2 ? 'el doble' : 'el triple'} de edad que su sobrino Luis, que tiene ${l} años. ¿Cuántos años tendrá Ana dentro de ${n} años?`, a + n, `Ana tiene ${a}; dentro de ${n} años, ${a + n}.`],
      [`Ana tiene ${k === 2 ? 'el doble' : 'el triple'} de edad que Luis. Entre los dos suman ${a + l} años. ¿Cuántos años tiene Luis?`, l, `${k + 1} partes = ${a + l} → una parte = ${l}.`],
      [`Dentro de ${n} años, Marta tendrá ${a + n} años. ¿Cuántos años tenía hace ${l} años?`, a - l, `Ahora tiene ${a}; hace ${l} años tenía ${a - l}.`],
    ];
    const [en, v, ex] = U.pick(dif === 1 ? [modos[0], modos[2]] : modos);
    return U.mkQ({ area: 'logico', tipo: 'Problemas de edades', enunciado: en, correct: v, wrong: U.near(v, { min: 0, spread: 4 }), explicacion: ex });
  });

  // =========================== ABSTRACTO ===========================
  const { figSvg, key } = GEN.abstracto.svg;
  add('abstracto', 'giros', 'Figura girada', (dif) => {
    const shape = U.pick(['bandera', 'efe', 'ele']);
    const base = { shape, rot: U.pick([0, 45, 90]), fill: shape === 'efe' ? 'none' : 'gris', mark: dif > 1 ? U.rnd(0, 7) : null };
    const giro = U.pick([90, 180, 270]);
    const ok = { ...base, rot: base.rot + giro, mark: base.mark == null ? null : base.mark + giro / 45 };
    const wrong = U.sample([45, 90, 135, 180, 225, 270, 315], 3).map((r) => ({ ...base, mirror: true, rot: base.rot + r, mark: base.mark == null ? null : base.mark + r / 45 + (dif === 3 && Math.random() < 0.5 ? 1 : 0) }));
    return U.mkQ({ area: 'abstracto', tipo: 'Figura girada', html: true, opcionesHtml: true,
      enunciado: `¿Qué figura es <b>la misma</b> que el modelo, solo que girada? <small>(las demás están en espejo)</small><div class="figrow" style="grid-template-columns:repeat(5,minmax(0,1fr))"><span></span><span></span>${figSvg(base)}<span></span><span></span></div>`,
      correct: figSvg(ok), wrong: wrong.map((f) => figSvg(f)), explicacion: `La correcta es el modelo girado ${giro}°. Las otras son su imagen en un espejo: por mucho que las gires, no coinciden.` });
  });

  // Recorridos en cuadrícula 4x4: una casilla sombreada y un punto que se mueven
  const ANILLO = [[0, 0], [0, 1], [0, 2], [0, 3], [1, 3], [2, 3], [3, 3], [3, 2], [3, 1], [3, 0], [2, 0], [1, 0]];
  const gridSvg = (cas, pto) => {
    let s = '';
    for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) s += `<rect x="${10 + c * 20}" y="${10 + r * 20}" width="20" height="20" fill="${cas && cas[0] === r && cas[1] === c ? 'var(--fig)' : 'none'}" stroke="var(--fig)" stroke-width="1.5"/>`;
    if (pto) s += `<circle cx="${20 + pto[1] * 20}" cy="${20 + pto[0] * 20}" r="6" fill="var(--fig-acc)"/>`;
    return `<svg class="fig" viewBox="0 0 100 100">${s}</svg>`;
  };
  add('abstracto', 'recorridos', 'Recorridos', (dif) => {
    const s1 = U.pick([1, 2, 3, -1]), i1 = U.rnd(0, 11);
    const s2 = U.pick([1, 2, -1, -2, 3]), i2 = U.rnd(0, 11);
    const conPunto = dif > 1;
    const at = (k) => [ANILLO[(((i1 + s1 * k) % 12) + 12) % 12], conPunto ? ANILLO[(((i2 + s2 * k) % 12) + 12) % 12] : null];
    const frames = [0, 1, 2, 3].map(at);
    const [c, p] = at(4);
    const alt = (k) => ANILLO[((k % 12) + 12) % 12];
    const ks = (a) => ANILLO.findIndex((x) => x[0] === a[0] && x[1] === a[1]);
    const vars = [[alt(ks(c) + 1), p], [alt(ks(c) - 1), p], conPunto ? [c, alt(ks(p) + 1)] : [alt(ks(c) + 2), p], conPunto ? [alt(ks(c) + 1), alt(ks(p) - 1)] : [alt(ks(c) + 6), p], [alt(ks(c) + 3), p]];
    const kk = (x) => JSON.stringify(x);
    const seen = new Set([kk([c, p])]); const w = [];
    for (const v of vars) if (!seen.has(kk(v))) { seen.add(kk(v)); w.push(v); }
    return U.mkQ({ area: 'abstracto', tipo: 'Recorridos', html: true, opcionesHtml: true,
      enunciado: `¿Qué cuadro continúa la serie?<div class="figrow">${frames.map(([a, b]) => gridSvg(a, b)).join('')}<div class="fig q">?</div></div>`,
      correct: gridSvg(c, p), wrong: w.slice(0, 3).map(([a, b]) => gridSvg(a, b)),
      explicacion: `La casilla negra avanza ${Math.abs(s1)} posición(es) por el borde en sentido ${s1 > 0 ? 'horario' : 'antihorario'}${conPunto ? `; el punto avanza ${Math.abs(s2)} en sentido ${s2 > 0 ? 'horario' : 'antihorario'}` : ''}.` });
  });

  const TRANS = {
    giro90: ['gira 90° en sentido horario', (f) => ({ ...f, rot: (f.rot || 0) + 90 })],
    giro180: ['gira 180°', (f) => ({ ...f, rot: (f.rot || 0) + 180 })],
    espejo: ['se refleja en un espejo (izquierda ↔ derecha)', (f) => ({ ...f, mirror: !f.mirror, rot: -(f.rot || 0) })],
    relleno: ['cambia de vacía a rellena (o al revés)', (f) => ({ ...f, fill: f.fill === 'solido' ? 'none' : 'solido' })],
    punto: ['gana un punto interior', (f) => ({ ...f, dots: (f.dots || 0) + 1 })],
  };
  add('abstracto', 'analogiasfig', 'Analogías de figuras', (dif) => {
    const shapes = ['bandera', 'ele'];
    const sa = U.pick(shapes), sc = U.pick(shapes);
    const nt = dif === 3 ? 2 : 1;
    const ts = U.sample(Object.keys(TRANS).filter((t) => !(t === 'relleno' && (sa === 'efe' || sc === 'efe'))), nt);
    const apply = (f, list) => list.reduce((acc, t) => TRANS[t][1](acc), f);
    const A = { shape: sa, rot: 0, fill: 'none', dots: dif > 1 ? 1 : 0 };
    const C = { shape: sc, rot: sa === sc ? U.pick([90, 180, 270]) : U.pick([0, 90, 180]), fill: 'none', dots: dif > 1 ? 1 : 0 };
    const ok = apply(C, ts);
    const otros = Object.keys(TRANS).filter((t) => !ts.includes(t));
    const vars = otros.map((t) => apply(C, [t])).concat([apply(C, ts.slice(0, -1).concat(U.pick(otros)))]).concat([C]);
    const extra = [90, 180, 270].map((r) => ({ ...ok, rot: (ok.rot || 0) + r })).concat([{ ...ok, dots: (ok.dots || 0) + 1 }, { ...ok, mirror: !ok.mirror, dots: (ok.dots || 0) + 1 }]);
    const vk = (f) => key(f.shape === 'efe' ? { ...f, fill: 'none' } : f);
    const seen = new Set([vk(ok)]); const w = [];
    for (const v of U.shuffle(vars).concat(U.shuffle(extra))) { const k2 = vk(v); if (!seen.has(k2)) { seen.add(k2); w.push(v); } }
    // flechas: espejo y giro pueden parecer iguales; se filtran por la clave visual
    return U.mkQ({ area: 'abstracto', tipo: 'Analogías de figuras', html: true, opcionesHtml: true,
      enunciado: `La primera figura es a la segunda como la tercera es a…<div class="figrow">${figSvg(A)}${figSvg(apply(A, ts))}<span style="text-align:center;font-size:22px">::</span>${figSvg(C)}<div class="fig q">?</div></div>`,
      correct: figSvg(ok), wrong: w.slice(0, 3).map((f) => figSvg(f)),
      explicacion: `La figura ${ts.map((t) => TRANS[t][0]).join(' y ')}.` });
  });
})();
