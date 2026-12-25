// Carrera a los Refugios — Fecha 1: Refugio Frey (@bonacera_)
// Spec del juego. Los nombres de campo NO están confirmados contra race.tpl.js
// (la plantilla del motor no está en esta sesión): hay que mapearlos a los de la plantilla.
// Todo lo marcado VERIFICAR sale de OpenStreetMap antes del render.

module.exports = {
  id: 'refugios-f1-frey',
  serie: 'Carrera a los Refugios',
  fecha: 1,
  titulo: 'Refugio Frey',
  formato: { ancho: 1080, alto: 1920, fps: 30, duracion_s: 45 },

  // ── Escenario ────────────────────────────────────────────────
  escenario: {
    tipo: 'montaña',                 // NUEVO: el motor tiene que soportar relieve (hasta ahora era llano)
    largada: { nombre: 'Base Villa Catedral', lat: -41.168, lon: -71.439 },   // VERIFICAR
    llegada: { nombre: 'Refugio Frey', lat: -41.176, lon: -71.481 },          // VERIFICAR
    sendero_osm: 'Sendero Villa Catedral → Refugio Frey (path, sac_scale)',    // traer la vía de OSM
    puntos_de_paso: [
      { nombre: 'Ladera del Catedral, vista al lago', t: 10 },
      { nombre: 'Cruce del arroyo Van Titter', t: 16 },
      { nombre: 'Subida final', t: 26 },
      { nombre: 'Laguna Tonček', t: 30 },
    ],
    relieve: {
      fuente: 'DEM abierto (SRTM 30 m o similar)', // VERIFICAR fuente accesible
      exageracion_vertical: 1.3,                   // que la subida se note en el celular
    },
    elementos: ['agujas del Catedral', 'Laguna Tonček', 'refugio de piedra', 'lago Nahuel Huapi al fondo'],
    clima: { viento_tramo_final: true, nubes: 'pocas' },
  },

  // ── Competidores ─────────────────────────────────────────────
  competidores: {
    cantidad: 31,
    etiqueta: d => String(d),        // número grande en la espalda y etiqueta arriba
    modelo: 'montañista con mochila',
    colores: 'paleta pareja de 31, sin repetir cerca',
  },

  // ── Simulación: el orden final lo decide el motor, no el guion ─
  simulacion: {
    semilla: 'aleatoria-guardada',   // guardar la semilla para poder re-renderizar igual
    velocidad_base: { min: 0.92, max: 1.08 },
    pendiente_afecta: true,          // más lento en subida
    // Eventos de guion: pierden tiempo, pero sin fijar el puesto final
    eventos: [
      { dia: 25, t: 7,  tipo: 'accesorio', detalle: 'gorro de Papá Noel + pan dulce en la mochila', penalidad_s: 0 },
      { dia: 14, t: 10, tipo: 'frena', detalle: 'saca foto al lago', penalidad_s: 1.5 },
      { dia: 3,  t: 16, tipo: 'se_moja', detalle: 'pisa la piedra equivocada en el arroyo', penalidad_s: 1.0 },
      { dia: 22, t: 16, tipo: 'se_moja', detalle: 'pisa la piedra equivocada en el arroyo', penalidad_s: 1.0 },
      { dia: 8,  t: 21, tipo: 'se_sienta', detalle: 'toma mate', penalidad_s: 3.0 },
      { tramo: 'final', t: 26, tipo: 'viento', detalle: 'empuja hacia atrás a varios', afectados: 'aleatorio 5', penalidad_s: 0.6 },
    ],
  },

  // ── Cámara ───────────────────────────────────────────────────
  camara: [
    { t: [0, 3],   toma: 'aérea de las agujas del Catedral' },
    { t: [3, 7],   toma: 'mapa OSM plano que se pliega a 3D, fila de largada' },
    { t: [7, 10],  toma: 'largada + zoom al 25' },
    { t: [10, 16], toma: 'seguimiento por la ladera, lago de fondo; corte al 14' },
    { t: [16, 21], toma: 'cruce del arroyo, cerca' },
    { t: [21, 26], toma: 'pelotón + el 8 sentado con mate' },
    { t: [26, 30], toma: 'subida final, viento (partículas)' },
    { t: [30, 34], toma: 'aparece la laguna con las agujas' },
    { t: [34, 38], toma: 'llegada, podio top 3 + lista completa de los 31 (mínimo 3 s quieta)' },
    { t: [38, 45], toma: 'pantalla de puntos + tabla del campeonato en 0' },
  ],

  // ── Textos en pantalla ───────────────────────────────────────
  textos: [
    { t: [0, 3], texto: '¿En qué puesto llega tu día de cumple al Frey?' },
    { t: [3, 7], texto: 'Buscá el tuyo' },
    { t: [38, 45], texto: 'Comentá tu día +1 · Mandáselo a quien subió con vos +5 · Seguinos +10' },
  ],

  // ── Voz (ElevenLabs, ~40 s) ──────────────────────────────────
  voz: [
    { t: 0,  texto: '¿En qué puesto llega tu día de cumple al Refugio Frey?' },
    { t: 3,  texto: 'Treinta y un montañistas, uno por día. Buscá el tuyo.' },
    { t: 7,  texto: 'Largan. El 25 sube con el pan dulce en la mochila.' },
    { t: 10, texto: 'El 14 ya frenó a sacarle foto al lago. Primera de doscientas.' },
    { t: 16, texto: 'Cruce del arroyo: el 3 y el 22 eligieron la piedra equivocada.' },
    { t: 21, texto: 'El 8 se sentó a tomar mate. "Ya los alcanzo", dijo. No los alcanza.' },
    { t: 26, texto: 'Última subida. Viento de frente: bienvenidos a Bariloche.' },
    { t: 30, texto: 'Y ahí está el Frey, a orillas del Nahuel Huapi.' }, // error a propósito: es la Laguna Tonček
    { t: 34, texto: 'Así llegaron. Buscá tu día en la lista.' },
    { t: 38, texto: 'Esta carrera no se gana en el sendero: comentá tu día, más uno. Mandáselo a quien subió con vos, más cinco. Seguinos, más diez. En el próximo refugio vemos quién lidera.' },
  ],

  // ── Puntos (para la Fecha 2) ─────────────────────────────────
  puntos: {
    conteo: 'check-ig-media.yml media_id=<id> contar_numeros=1-31',
    reglas: { comentario: 1, compartido: 5, seguidor: 10 },
    nota: 'compartidos y seguidores no se atribuyen por persona en la API: solo totales',
    tabla_inicial: 'todos en 0',
  },

  // ── Créditos / caption ───────────────────────────────────────
  creditos: {
    mapa: '© colaboradores de OpenStreetMap',
    musica: '[título y autor], CC-BY, archive.org', // completar
  },
  caption: [
    '🏔️ Carrera a los Refugios, Fecha 1: Refugio Frey',
    '¿En qué puesto llegó tu día de cumple?',
    '',
    'Comentá tu día (+1), mandáselo a quien subió con vos (+5) y seguinos (+10). Los puntos se cuentan de verdad y en la Fecha 2 mostramos la tabla.',
    '',
    'Próximo refugio: Jakob 🥾',
    '',
    'Mapa: © colaboradores de OpenStreetMap · Música: [título y autor], CC-BY, archive.org',
  ].join('\n'),

  // ── Pendientes antes del render ──────────────────────────────
  pendientes: [
    'Mapear los campos de este spec a los de race.tpl.js',
    'Traer de OSM las coordenadas reales del refugio, la base y la vía del sendero',
    'Elegir fuente de relieve (DEM) y probar que el motor haga subida/bajada',
    'Si se publica después de Año Nuevo, cambiar el chiste del 25',
    'Elegir música CC-BY y completar el crédito',
  ],
};
