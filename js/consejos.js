// Consejos por área y tipo de ejercicio. Se pueden editar libremente.
const CONSEJOS = {
  general: {
    titulo: 'Estrategia para el examen',
    puntos: [
      'Lee bien las instrucciones de cada prueba: el tiempo, si los fallos restan y cuánto.',
      'Si los fallos restan, no respondas al azar. Responde solo si puedes descartar al menos una o dos opciones.',
      'No te atasques: si una pregunta te lleva más del doble del tiempo medio, déjala y vuelve al final si sobra tiempo.',
      'Haz primero las que veas claras. Una pregunta difícil vale lo mismo que una fácil.',
      'Entrena con tiempo, pero también algún día sin tiempo para entender bien los tipos que más fallas.',
      'Repasa siempre las preguntas falladas: ahí está la mejora más rápida.',
      'La semana del examen, haz simulacros completos a la misma hora que el examen real.',
      'Duerme bien la noche anterior: la atención y el razonamiento dependen mucho del descanso.',
    ],
  },
  atencion: {
    intro: 'Mide la rapidez y la precisión. La clave es un método fijo que repitas siempre igual, sin saltarte nada.',
    tipos: {
      comparar: ['Compara por bloques de 2 o 3 caracteres, no la serie entera de golpe.', 'Fíjate en los pares que se confunden: O/0, I/1, B/8, S/5, E/F, M/N, P/R, C/G, 6/9.', 'Marca mentalmente cada par que ya has revisado para no repetir.', 'Si dudas, vuelve a leer solo el bloque dudoso, no la serie completa.'],
      contar: ['Recorre la cuadrícula fila a fila, siempre en el mismo sentido.', 'Cuenta por filas y suma al final; si te pierdes, solo repites una fila.', 'Usa el dedo como guía en la pantalla para no saltarte símbolos.', 'Ojo con los símbolos girados o en espejo (p/q, b/d): son la trampa habitual.'],
      localizar: ['No leas carácter a carácter: mira la cuadrícula entera y busca la "mancha" distinta.', 'Si no lo ves en 3 segundos, barre por filas de arriba abajo.', 'Cuenta filas y columnas desde 1, empezando arriba a la izquierda.'],
      diferencias: ['Compara posición por posición, recorriendo los dos cuadros en paralelo.', 'Ve fila a fila y anota cuántas diferencias llevas.', 'Puede haber 0 diferencias: no te obligues a encontrar alguna.'],
      codpal: ['Escribe (o piensa) la clave letra=número en el orden en que aparecen las letras.', 'Las letras repetidas de la palabra conservan su número: no cuentan como letra nueva.', 'Traduce el número cifra a cifra y compara con las opciones: suelen diferir en una letra o en dos letras cambiadas de sitio.'],
      sumas: ['Recorre cada fila de izquierda a derecha sumando cada número con el siguiente.', 'Memoriza las parejas que dan el resultado (por ejemplo, para 10: 1+9, 2+8, 3+7, 4+6, 5+5).', 'Cuenta fila a fila y suma al final.'],
      tachar: ['Busca todos los números objetivo a la vez, recorriendo fila a fila.', 'Mantén el ritmo constante: esta prueba mide también la resistencia a la fatiga.', 'Usa el dedo como guía para no saltarte ninguna fila.'],
      memoria: ['Lee todos los datos una vez y repásalos mentalmente en voz baja.', 'Agrupa: nombre y edad juntos, vehículo y matrícula juntos, lugar y hora juntos.', 'Para números y matrículas, divídelos en bloques (6 12 345 678).', 'Inventa una pequeña historia que una los datos: se recuerda mucho mejor.'],
      clave: ['Antes de mirar las opciones, traduce tú la palabra con la clave.', 'Luego busca la opción que coincide: suele haber opciones con dos cifras cambiadas de orden.', 'Comprueba la primera y la última cifra: descartan muchas opciones rápido.'],
    },
  },
  verbal: {
    intro: 'Depende del vocabulario y de leer con cuidado. Se mejora mucho leyendo y repasando las palabras que fallas.',
    tipos: {
      sinonimos: ['Piensa una frase con la palabra y prueba a sustituirla por cada opción.', 'Cuidado con las palabras que se parecen en la forma pero no en el significado (prolijo/prolífico).', 'Descarta primero los antónimos: suelen estar entre las opciones como trampa.'],
      antonimos: ['Busca lo contrario, no algo distinto: la opción debe ser el extremo opuesto.', 'Descarta primero los sinónimos, que suelen aparecer como trampa.', 'Si no conoces la palabra, fíjate en prefijos: in-, des-, a- suelen indicar negación.'],
      analogias: ['Formula la relación en una frase: «el médico trabaja en el hospital».', 'Aplica exactamente la misma frase a la segunda pareja.', 'Si varias opciones encajan, afina la relación (lugar, herramienta, parte-todo, opuesto, función).'],
      intrusas: ['Busca qué tienen en común la mayoría de las palabras (categoría, significado, tipo).', 'Si encuentras dos criterios posibles, elige el más preciso.', 'A veces la intrusa es un antónimo de las demás.'],
      series: ['Identifica el tipo de orden: días, meses, tamaños, etapas, números escritos…', 'Comprueba si va de uno en uno, saltando, o hacia atrás.', 'Escribe mentalmente la serie completa hasta la palabra pedida.'],
      textos: ['Lee primero la pregunta y luego el texto: sabrás qué buscar.', 'Responde solo con lo que dice el texto, no con lo que tú sabes del tema.', 'Desconfía de opciones con «siempre», «nunca», «todos»: suelen exagerar el texto.', 'En preguntas de «NO aparece», comprueba una a una las otras opciones en el texto.'],
      ortografia: ['Repasa las reglas de b/v, g/j, h, ll/y y x/s: son las más preguntadas.', 'Cuidado con las palabras con h intercalada (exhausto, cohibir, deshacer, enhorabuena).', 'Si dudas, piensa en palabras de la misma familia (hervir → hirviendo, absorber → absorbente).'],
      alfabetico: ['Compara letra a letra hasta encontrar la primera distinta.', 'Las tildes no cuentan para ordenar; la ñ va después de la n.', 'Revisa solo el orden de cada pareja de palabras seguidas: si una falla, la serie es incorrecta.'],
      analogiasdobles: ['Prueba cada opción en la frase completa y quédate con la que mantiene la misma relación en las dos partes.', 'Identifica primero la relación de la pareja más clara (por ejemplo, material, origen o función).'],
      sinintruso: ['Busca la palabra que tiene un significado distinto o contrario.', 'Cuidado con palabras de sonido parecido pero significado distinto.', 'Si no conoces una palabra, decide con las que sí conoces: tres de ellas significan lo mismo.'],
      frases: ['Busca primero el sujeto (suele empezar con mayúscula: «El…», «Los…»).', 'Después busca el verbo y lo que le sigue de forma natural.', 'Los fragmentos que terminan en preposición o «y» necesitan algo detrás.', 'Lee la frase completa al final para comprobar que suena natural.'],
    },
  },
  logico: {
    intro: 'Se basa en encontrar reglas y hacer cálculos rápidos. Practicar el cálculo mental marca la diferencia.',
    tipos: {
      serienum: ['Calcula las diferencias entre términos seguidos; si no hay patrón, calcula las diferencias de las diferencias.', 'Si los números crecen muy rápido, prueba multiplicaciones (×2, ×3) o cuadrados.', 'Si suben y bajan, puede haber dos series intercaladas: mira posiciones pares e impares por separado.', 'Conoce de memoria los cuadrados hasta 20 y los cubos hasta 10.'],
      serielet: ['Ten a mano el abecedario con Ñ y la posición de cada letra (A=1, M=13, Ñ=15, Z=27).', 'Cuenta los saltos entre letras y busca el patrón como en las series de números.', 'Recuerda que al llegar a la Z se vuelve a la A.'],
      porcentajes: ['El 10% es dividir entre 10; el 5% es la mitad del 10%; el 25% es dividir entre 4.', 'Subida y bajada sucesivas no se compensan: multiplica los factores (1,10 × 0,90 = 0,99).', 'Para hallar el precio original tras una subida, divide (no restes el porcentaje).', 'En regla de tres inversa (más trabajadores, menos días), multiplica en línea.', 'Estima antes de calcular para descartar opciones imposibles.'],
      calculo: ['En «bien o mal», comprueba primero la última cifra y después estima el tamaño del resultado.', 'Multiplicar por 11: suma las dos cifras y ponlas en medio (43 × 11 = 4 7 3).', 'Multiplicar por 99: multiplica por 100 y resta una vez el número.', 'Dividir entre 0,5 es multiplicar por 2; multiplicar por 0,25 es dividir entre 4.', 'Para sumar en columna, agrupa números que den decenas redondas.'],
      problemas: ['Lee la pregunta final antes que los datos: así sabes qué buscas.', 'Identifica la operación: reparto (dividir), total (sumar o multiplicar), diferencia (restar).', 'Comprueba que la respuesta tiene sentido (las unidades, el tamaño).', 'Cuidado con los datos de relleno que no hacen falta para resolver.'],
      silogismos: ['Razona la forma, no si es verdad en la vida real.', 'Dibuja círculos (diagramas de Venn) para cada grupo.', 'Con dos premisas con «algunos» no se puede concluir nada.', '«Algunos A no son B» no es lo mismo que «ningún A es B».'],
      ordenacion: ['Dibuja una línea y coloca a cada persona según las pistas.', 'Empieza por la pista que relaciona a la persona que ya tienes colocada.', 'Comprueba al final que todas las pistas se cumplen.'],
      calendario: ['Convierte todo a días respecto a «hoy»: ayer = −1, anteayer = −2, pasado mañana = +2.', 'Calcula primero qué día es hoy y luego avanza o retrocede.', 'Para saltos largos, usa que cada 7 días se repite el mismo día de la semana.'],
    },
  },
  abstracto: {
    intro: 'No necesita conocimientos: se trata de detectar qué cambia entre figuras. Revisa siempre los mismos aspectos en el mismo orden.',
    tipos: {
      series: ['Revisa uno a uno: forma, giro, posición de los elementos, número de elementos y relleno.', 'Para los giros, sigue un detalle concreto (una punta, un punto) de figura en figura.', 'Puede haber dos o tres reglas a la vez: comprueba la respuesta con todas.', 'Descarta opciones que fallan en una sola regla.'],
      matrices: ['Mira primero las filas y luego las columnas.', 'Suele haber una regla de «cada elemento aparece una vez por fila y columna», como un sudoku.', 'Separa los aspectos: qué forma, qué relleno y cuántos elementos faltan.'],
      dominos: ['Analiza por separado la parte de arriba y la de abajo.', 'Los valores van de 0 a 6 y después del 6 viene el 0.', 'Si no hay patrón vertical, prueba cruzado: abajo de una ficha con arriba de la siguiente.'],
      intrusa: ['Busca lo que comparten casi todas: número de lados, relleno, puntos, giro.', 'Si todas parecen iguales pero giradas, una puede ser su imagen en el espejo.', 'Para detectar el espejo, fíjate hacia qué lado queda un detalle asimétrico.'],
    },
  },
};

// Consejos de los tipos añadidos en diciembre de 2026
Object.assign(CONSEJOS.atencion.tipos, {
  duplicado: ['Fíjate primero en el inicio de cada código y agrupa los que empiezan igual.', 'Cuando encuentres dos parecidos, compáralos carácter a carácter hasta el final: suele haber uno que solo cambia en la última letra.'],
  letras: ['Busca una letra cada vez, de principio a fin, y anota la cuenta.', 'No olvides las mayúsculas y las letras con tilde (á, é…).', 'Suma al final las cuentas parciales.'],
  copia: ['Compara por columnas: primero nombres, luego números.', 'Busca letras cambiadas de orden, números distintos y espacios que faltan.', 'Marca cada fila revisada para no contarla dos veces.'],
  posicion: ['Ordena mentalmente solo los números mayores (o menores) que el que te piden: su cantidad + 1 es la posición.', 'Así no necesitas ordenar toda la lista.'],
  reves: ['Lee la serie desde el final de dos en dos caracteres.', 'Compara las opciones solo en los bloques donde difieren.'],
  palabras: ['Recorre la lista una sola vez fijándote solo en la letra inicial o final que piden.', 'Cuenta con los dedos o marcando mentalmente cada acierto.'],
});
Object.assign(CONSEJOS.verbal.tipos, {
  refranes: ['Lee refranes en voz alta: el ritmo y la rima ayudan a recordar el final.', 'Descarta finales que pertenecen claramente a otro refrán.'],
  homofonos: ['Repasa pares típicos: vaca/baca, grabar/gravar, hecho/echo, haya/halla/aya, tubo/tuvo, vello/bello.', 'Piensa en el significado de la frase y en una palabra de la misma familia (gravar → gravamen).'],
  gentilicios: ['Repasa los gentilicios de las capitales de provincia, sobre todo los que no se parecen al nombre: onubense, gaditano, jiennense, abulense, ilerdense, gerundense.', 'Haz una lista con los que fallas y repásala unos minutos al día.'],
  definiciones: ['Busca en la definición la palabra clave (periodo, persona, conjunto…).', 'Desconfía de opciones muy parecidas: bienio/trienio, plantilla/plantel.'],
  anagramas: ['Busca sílabas habituales (CION, MEN, TRA, CON) y la terminación de la palabra.', 'Comprueba letra a letra la opción elegida: algunas cambian solo una letra.'],
  completar: ['Fíjate en los conectores: «aunque», «porque», «como», «sin embargo» indican la relación entre las ideas.', 'Lee la frase completa con la palabra elegida para ver si tiene sentido.'],
});
Object.assign(CONSEJOS.logico.tipos, {
  horas: ['Pasa a minutos o cuenta hasta la hora en punto: de 10:55 a 11:00 son 5 min y de ahí sumas horas.', 'Si cruzas la medianoche, recuerda sumar o restar 24 h.'],
  dinero: ['Redondea primero para estimar y descartar opciones.', 'Para el IVA del 21%, multiplica por 1,21 (o suma el 20% y el 1%).'],
  ecuaciones: ['Lo que suma pasa restando y lo que multiplica pasa dividiendo.', 'Comprueba sustituyendo la solución en la ecuación.'],
  fracciones: ['Para comparar, pasa a decimal aproximado o compara con 1/2.', 'Para simplificar, divide por el mayor número que divida a los dos.'],
  alfanum: ['Separa la serie en dos: una de letras y otra de números, y resuelve cada una.', 'Escribe el abecedario con Ñ si dudas de la posición de una letra.'],
  operadores: ['Recuerda que se multiplica antes de sumar o restar.', 'Prueba primero la opción con multiplicación si el resultado es grande.'],
  matriznum: ['Prueba con las dos primeras filas: suma, resta, producto…', 'La regla tiene que funcionar en todas las filas, no solo en una.'],
  unidades: ['Para pasar a una unidad más pequeña se multiplica; a una más grande, se divide.', '1 h = 60 min, 1 km = 1000 m, 1 l = 100 cl, 1 kg = 1000 g, 1 m = 100 cm.'],
  edades: ['La diferencia de edad entre dos personas no cambia nunca.', 'Calcula primero la edad actual y luego suma o resta los años.'],
});
Object.assign(CONSEJOS.abstracto.tipos, {
  giros: ['Fíjate en un detalle asimétrico (la pata más larga, el punto) y comprueba hacia dónde queda tras girar.', 'Una figura girada nunca coincide con su imagen en el espejo (salvo que sea simétrica).'],
  recorridos: ['Sigue cada elemento por separado: primero la casilla negra, luego el punto.', 'Cuenta cuántas posiciones avanza y en qué sentido (horario o antihorario).'],
  analogiasfig: ['Mira qué cambia de la primera a la segunda figura: giro, espejo, relleno o puntos.', 'Aplica exactamente el mismo cambio a la tercera, y nada más.'],
});
