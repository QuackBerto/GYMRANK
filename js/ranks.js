/**
 * Motor de fuerza, catálogo de ejercicios y sistema de rangos (Hierro I -> Campeón)
 */

export const GRUPOS_MUSCULARES = [
  { id: 'pecho',   nombre: 'Pecho',   enGlobal: true },
  { id: 'espalda', nombre: 'Espalda', enGlobal: true },
  { id: 'pierna',  nombre: 'Pierna',  enGlobal: true },
  { id: 'hombro',  nombre: 'Hombro',  enGlobal: true },
  { id: 'brazos',  nombre: 'Brazos',  enGlobal: true },
  { id: 'core',    nombre: 'Core',    enGlobal: false }
];

/**
 * Niveles de rango (puntaje normalizado sobre 1000+)
 * color: acento visual de la liga
 */
export const RANK_TIERS = [
  { nombre: 'Hierro I',     liga: 'Hierro',   min: 0,    color: '#6b7280' },
  { nombre: 'Hierro II',    liga: 'Hierro',   min: 80,   color: '#6b7280' },
  { nombre: 'Hierro III',   liga: 'Hierro',   min: 140,  color: '#7c8594' },
  { nombre: 'Bronce I',     liga: 'Bronce',   min: 200,  color: '#b45309' },
  { nombre: 'Bronce II',    liga: 'Bronce',   min: 260,  color: '#c2610c' },
  { nombre: 'Bronce III',   liga: 'Bronce',   min: 320,  color: '#d97706' },
  { nombre: 'Plata I',      liga: 'Plata',    min: 380,  color: '#94a3b8' },
  { nombre: 'Plata II',     liga: 'Plata',    min: 440,  color: '#cbd5e1' },
  { nombre: 'Plata III',    liga: 'Plata',    min: 500,  color: '#e2e8f0' },
  { nombre: 'Oro I',        liga: 'Oro',      min: 560,  color: '#ca8a04' },
  { nombre: 'Oro II',       liga: 'Oro',      min: 620,  color: '#eab308' },
  { nombre: 'Oro III',      liga: 'Oro',      min: 680,  color: '#facc15' },
  { nombre: 'Platino I',    liga: 'Platino',  min: 740,  color: '#06b6d4' },
  { nombre: 'Platino II',   liga: 'Platino',  min: 800,  color: '#22d3ee' },
  { nombre: 'Platino III',  liga: 'Platino',  min: 860,  color: '#67e8f9' },
  { nombre: 'Diamante I',   liga: 'Diamante', min: 910,  color: '#6366f1' },
  { nombre: 'Diamante II',  liga: 'Diamante', min: 955,  color: '#818cf8' },
  { nombre: 'Diamante III', liga: 'Diamante', min: 990,  color: '#a855f7' },
  { nombre: 'Campeón',      liga: 'Campeón',  min: 1030, color: '#f43f5e' }
];

/**
 * Catálogo base de ejercicios.
 * - refM / refF: multiplicador de peso corporal equivalente a 1000 puntos (Diamante III / Campeón).
 * - tipo:
 *     'barra'         -> peso total (barra + discos)
 *     'mancuerna'     -> peso de UNA mancuerna (el que marca la pesa)
 *     'maquina'       -> peso marcado en la máquina / polea
 *     'peso_corporal' -> solo lastre extra (0 = peso corporal puro; internamente suma el peso corporal)
 */
export const EJERCICIOS = [
  // PECHO
  { id: 'press_banca',          nombre: 'Press de Banca (Barra)',       grupo: 'pecho',   tipo: 'barra',         refM: 1.75, refF: 1.05, nota: 'Peso total barra + discos' },
  { id: 'press_inclinado_bar',  nombre: 'Press Inclinado (Barra)',      grupo: 'pecho',   tipo: 'barra',         refM: 1.45, refF: 0.90, nota: 'Peso total barra + discos' },
  { id: 'press_mancuerna',      nombre: 'Press Plano (Mancuernas)',     grupo: 'pecho',   tipo: 'mancuerna',     refM: 0.72, refF: 0.45, nota: 'Peso por mancuerna' },
  { id: 'press_inclinado_manc', nombre: 'Press Inclinado (Mancuernas)', grupo: 'pecho',   tipo: 'mancuerna',     refM: 0.65, refF: 0.40, nota: 'Peso por mancuerna' },
  { id: 'aperturas_polea',      nombre: 'Aperturas / Pec Deck',         grupo: 'pecho',   tipo: 'maquina',       refM: 1.20, refF: 0.80, nota: 'Peso total en máquina' },
  { id: 'fondos_pecho',         nombre: 'Fondos en Paralelas',          grupo: 'pecho',   tipo: 'peso_corporal', refM: 1.65, refF: 1.25, nota: 'Solo lastre (0 = sin peso extra)' },

  // ESPALDA
  { id: 'peso_muerto',          nombre: 'Peso Muerto Convencional',     grupo: 'espalda', tipo: 'barra',         refM: 2.65, refF: 1.90, nota: 'Peso total barra + discos' },
  { id: 'dominadas',            nombre: 'Dominadas',                    grupo: 'espalda', tipo: 'peso_corporal', refM: 1.55, refF: 1.20, nota: 'Solo lastre (0 = sin peso extra)' },
  { id: 'jalon_pecho',          nombre: 'Jalón al Pecho (Polea)',       grupo: 'espalda', tipo: 'maquina',       refM: 1.35, refF: 0.95, nota: 'Peso total de la torre' },
  { id: 'remo_barra',           nombre: 'Remo con Barra',               grupo: 'espalda', tipo: 'barra',         refM: 1.55, refF: 1.05, nota: 'Peso total barra + discos' },
  { id: 'remo_mancuerna',       nombre: 'Remo con Mancuerna (1 mano)',  grupo: 'espalda', tipo: 'mancuerna',     refM: 0.75, refF: 0.50, nota: 'Peso de la mancuerna' },
  { id: 'remo_polea',           nombre: 'Remo Sentado en Polea',        grupo: 'espalda', tipo: 'maquina',       refM: 1.40, refF: 0.95, nota: 'Peso total de la torre' },

  // PIERNA
  { id: 'sentadilla_libre',     nombre: 'Sentadilla Libre (Barra)',     grupo: 'pierna',  tipo: 'barra',         refM: 2.25, refF: 1.65, nota: 'Peso total barra + discos' },
  { id: 'prensa_pierna',        nombre: 'Prensa de Pierna 45°',         grupo: 'pierna',  tipo: 'maquina',       refM: 4.00, refF: 3.00, nota: 'Peso cargado en discos' },
  { id: 'peso_muerto_rumano',   nombre: 'Peso Muerto Rumano',           grupo: 'pierna',  tipo: 'barra',         refM: 2.00, refF: 1.50, nota: 'Peso total barra + discos' },
  { id: 'hip_thrust',           nombre: 'Hip Thrust (Barra)',           grupo: 'pierna',  tipo: 'barra',         refM: 2.60, refF: 2.40, nota: 'Peso total barra + discos' },
  { id: 'extension_cuadriceps', nombre: 'Extensión de Cuádriceps',      grupo: 'pierna',  tipo: 'maquina',       refM: 1.55, refF: 1.20, nota: 'Peso total de la máquina' },
  { id: 'curl_femoral',         nombre: 'Curl Femoral',                 grupo: 'pierna',  tipo: 'maquina',       refM: 1.20, refF: 0.95, nota: 'Peso total de la máquina' },

  // HOMBRO
  { id: 'press_militar',        nombre: 'Press Militar (Barra)',        grupo: 'hombro',  tipo: 'barra',         refM: 1.10, refF: 0.70, nota: 'Peso total barra + discos' },
  { id: 'press_hombro_manc',    nombre: 'Press de Hombro (Mancuernas)', grupo: 'hombro',  tipo: 'mancuerna',     refM: 0.50, refF: 0.32, nota: 'Peso por mancuerna' },
  { id: 'elevaciones_lat',      nombre: 'Elevaciones Laterales',        grupo: 'hombro',  tipo: 'mancuerna',     refM: 0.25, refF: 0.16, nota: 'Peso por mancuerna' },

  // BRAZOS
  { id: 'curl_barra',           nombre: 'Curl de Bíceps (Barra/Z)',     grupo: 'brazos',  tipo: 'barra',         refM: 0.80, refF: 0.50, nota: 'Peso total barra + discos' },
  { id: 'curl_mancuerna',       nombre: 'Curl Alterno / Martillo',      grupo: 'brazos',  tipo: 'mancuerna',     refM: 0.35, refF: 0.22, nota: 'Peso por mancuerna' },
  { id: 'extension_triceps',    nombre: 'Extensión de Tríceps (Polea)', grupo: 'brazos',  tipo: 'maquina',       refM: 0.90, refF: 0.60, nota: 'Peso total de la polea' },
  { id: 'press_frances',        nombre: 'Press Francés (Barra Z)',      grupo: 'brazos',  tipo: 'barra',         refM: 0.75, refF: 0.45, nota: 'Peso total barra + discos' },

  // CORE
  { id: 'crunch_polea',         nombre: 'Crunch Abdominal en Polea',    grupo: 'core',    tipo: 'maquina',       refM: 1.15, refF: 0.85, nota: 'Peso total de la polea' }
];

const EJERCICIOS_MAP = Object.fromEntries(EJERCICIOS.map((e) => [e.id, e]));

export function getEjercicio(ejercicioId) {
  return EJERCICIOS_MAP[ejercicioId] || null;
}

/**
 * Estima el 1RM con fórmula de Epley hasta 12 reps y pendiente suavizada
 * por encima de 12 reps para evitar inflar rangos con series ultra largas.
 */
export function calcular1RM(peso, reps, tipo = 'barra', pesoCorporal = 75) {
  const w = Math.max(0, Number(peso) || 0);
  const r = Math.max(0, Math.floor(Number(reps) || 0));
  if (r === 0) return 0;

  const pesoEfectivo = tipo === 'peso_corporal'
    ? Math.max(30, Number(pesoCorporal) || 75) + w
    : w;

  if (pesoEfectivo <= 0) return 0;
  if (r === 1) return round2(pesoEfectivo);

  const repsBase = Math.min(r, 12);
  const repsExtra = Math.max(0, Math.min(r, 25) - 12);
  const factor = 1 + (repsBase / 30) + (repsExtra * 0.012);

  return round2(pesoEfectivo * factor);
}

/**
 * Obtiene el objeto de liga/rango y el progreso (%) hacia el siguiente nivel.
 */
export function getTierByScore(score) {
  const pts = Math.max(0, Math.round(Number(score) || 0));
  let currentIdx = 0;

  for (let i = 0; i < RANK_TIERS.length; i++) {
    if (pts >= RANK_TIERS[i].min) {
      currentIdx = i;
    } else {
      break;
    }
  }

  const actual = RANK_TIERS[currentIdx];
  const siguiente = RANK_TIERS[currentIdx + 1] || null;

  let progreso = 100;
  let puntosFaltantes = 0;

  if (siguiente) {
    const rangoSpan = Math.max(1, siguiente.min - actual.min);
    progreso = Math.min(100, Math.max(0, Math.round(((pts - actual.min) / rangoSpan) * 100)));
    puntosFaltantes = Math.max(0, siguiente.min - pts);
  }

  return {
    ...actual,
    puntaje: pts,
    siguiente: siguiente ? siguiente.nombre : null,
    progreso,
    puntosFaltantes
  };
}

/**
 * Evalúa una serie concreta de un ejercicio y devuelve 1RM, ratio BW, puntaje y rango.
 */
export function evaluarEjercicio(ejercicioId, peso, reps, pesoCorporal, sexo = 'M') {
  const ej = getEjercicio(ejercicioId);
  const bw = Math.max(35, Number(pesoCorporal) || 75);
  const esMujer = String(sexo).toUpperCase() === 'F';

  const tipo = ej ? ej.tipo : 'barra';
  const refTarget = ej ? (esMujer ? ej.refF : ej.refM) : (esMujer ? 1.0 : 1.5);

  const oneRM = calcular1RM(peso, reps, tipo, bw);
  const ratioBW = oneRM > 0 ? round3(oneRM / bw) : 0;
  const puntaje = refTarget > 0 ? Math.round((ratioBW / refTarget) * 1000) : 0;
  const tier = getTierByScore(puntaje);

  return {
    ejercicio_id: ejercicioId,
    grupo_muscular: ej ? ej.grupo : 'otros',
    mejor_peso: Number(peso) || 0,
    reps: Math.floor(Number(reps) || 0),
    '1rm_est': oneRM,
    ratio_bw: ratioBW,
    puntaje,
    rango_ej: tier.nombre,
    tier
  };
}

/**
 * Calcula el puntaje y rango de un PR ya guardado (útil al mostrar tablas o cambiar peso corporal).
 */
export function evaluarPRGuardado(pr, pesoCorporal, sexo = 'M') {
  return evaluarEjercicio(
    pr.ejercicio_id,
    pr.mejor_peso,
    pr.reps,
    pesoCorporal,
    sexo
  );
}

/**
 * Calcula el desglose por grupo muscular y el rango global del usuario.
 */
export function calcularResumenUsuario(userPRs = [], pesoCorporal = 75, sexo = 'M') {
  const scoresPorGrupo = {};
  GRUPOS_MUSCULARES.forEach((g) => {
    scoresPorGrupo[g.id] = [];
  });

  userPRs.forEach((pr) => {
    const evalPR = evaluarPRGuardado(pr, pesoCorporal, sexo);
    if (evalPR.puntaje > 0 && scoresPorGrupo[evalPR.grupo_muscular]) {
      scoresPorGrupo[evalPR.grupo_muscular].push(evalPR.puntaje);
    }
  });

  const detalleGrupos = {};
  let sumaGlobal = 0;
  let totalGruposGlobales = 0;

  GRUPOS_MUSCULARES.forEach((g) => {
    const lista = scoresPorGrupo[g.id].sort((a, b) => b - a);
    let puntajeGrupo = 0;

    if (lista.length === 1) {
      puntajeGrupo = lista[0];
    } else if (lista.length >= 2) {
      puntajeGrupo = Math.round((lista[0] + lista[1]) / 2);
    }

    detalleGrupos[g.id] = {
      id: g.id,
      nombre: g.nombre,
      ejerciciosRegistrados: lista.length,
      ...getTierByScore(puntajeGrupo)
    };

    if (g.enGlobal) {
      sumaGlobal += puntajeGrupo;
      totalGruposGlobales++;
    }
  });

  const puntajeGlobal = totalGruposGlobales > 0
    ? Math.round(sumaGlobal / totalGruposGlobales)
    : 0;

  return {
    puntaje_total: puntajeGlobal,
    rango: getTierByScore(puntajeGlobal).nombre,
    tier: getTierByScore(puntajeGlobal),
    grupos: detalleGrupos
  };
}

/**
 * Calcula la racha semanal (semanas consecutivas con al menos 1 entrenamiento).
 */
export function calcularRachaSemanal(fechasISO = []) {
  if (!fechasISO.length) return 0;

  const getWeekKey = (date) => {
    const d = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));
    const dayNum = d.getUTCDay() || 7;
    d.setUTCDate(d.getUTCDate() + 4 - dayNum);
    const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
    const weekNo = Math.ceil((((d - yearStart) / 86400000) + 1) / 7);
    return `${d.getUTCFullYear()}-W${String(weekNo).padStart(2, '0')}`;
  };

  const semanasUnicas = new Set(
    fechasISO
      .map((f) => new Date(f))
      .filter((d) => !Number.isNaN(d.getTime()))
      .map(getWeekKey)
  );

  let racha = 0;
  const cursor = new Date();

  if (!semanasUnicas.has(getWeekKey(cursor))) {
    cursor.setDate(cursor.getDate() - 7);
  }

  while (semanasUnicas.has(getWeekKey(cursor))) {
    racha++;
    cursor.setDate(cursor.getDate() - 7);
  }

  return racha;
}

function round2(n) {
  return Math.round(n * 100) / 100;
}

function round3(n) {
  return Math.round(n * 1000) / 1000;
}
