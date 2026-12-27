/**
 * ============================================================================
 * GYM RPG — MOTOR VISUAL SVG (EMBLEMAS ESTILO LOL + COMPAÑEROS EVOLUTIVOS)
 * ============================================================================
 * - 9 emblemas heráldicos metálicos con gemas y alas (Cobre -> Leyenda)
 * - 4 sendas de compañero RPG con 5 fases ilustradas y skins visuales reales
 */

let svgUidCounter = 0;
function nextUid(prefix) {
  svgUidCounter += 1;
  return `${prefix}_${svgUidCounter}`;
}

export const PET_STAGE_NAMES = {
  titan_dragon: ['Huevo de Dragón', 'Cría Dracónica', 'Dracón Alado', 'Dragón Titán', 'Dragón Ancestral'],
  iron_knight:  ['Vagabundo', 'Escudero', 'Guerrero de Hierro', 'Paladín', 'Caballero Legendario'],
  iron_wolf:    ['Cachorro Salvaje', 'Lobo Joven', 'Lobo Alfa', 'Lobo Blindado', 'Fenrir Celestial'],
  ember_cub:    ['Huevo Brasa', 'Zorro Chispa', 'Guardián Ígneo', 'León Solar', 'Fénix Estelar']
};

export function getPetStageTitle(species, stage) {
  const list = PET_STAGE_NAMES[species] || PET_STAGE_NAMES.titan_dragon;
  const idx = Math.max(0, Math.min(list.length - 1, (Number(stage) || 1) - 1));
  return list[idx];
}

/* ============================================================================
   1. EMBLEMAS DE RANGO ESTILO LEAGUE OF LEGENDS (SVG METÁLICO + GEMAS)
   ============================================================================ */

const RANK_PALETTES = {
  cobre:    { c1: '#d99058', c2: '#8c4a20', c3: '#4a230c', gem1: '#f6ad7b', gem2: '#9a3412', glow: '#b87333', tier: 1 },
  bronce:   { c1: '#f5b041', c2: '#b45309', c3: '#5a2804', gem1: '#fde68a', gem2: '#d97706', glow: '#d97706', tier: 2 },
  plata:    { c1: '#f8fafc', c2: '#94a3b8', c3: '#334155', gem1: '#e0f2fe', gem2: '#38bdf8', glow: '#cbd5e1', tier: 3 },
  oro:      { c1: '#fef08a', c2: '#eab308', c3: '#854d0e', gem1: '#fffbeb', gem2: '#f59e0b', glow: '#facc15', tier: 4 },
  platino:  { c1: '#a5f3fc', c2: '#06b6d4', c3: '#164e63', gem1: '#ecfeff', gem2: '#22d3ee', glow: '#22d3ee', tier: 5 },
  diamante: { c1: '#c7d2fe', c2: '#6366f1', c3: '#1e1b4b', gem1: '#e0e7ff', gem2: '#38bdf8', glow: '#818cf8', tier: 6 },
  maestro:  { c1: '#f5d0fe', c2: '#a855f7', c3: '#3b0764', gem1: '#fae8ff', gem2: '#d946ef', glow: '#c084fc', tier: 7 },
  elite:    { c1: '#fecdd3', c2: '#e11d48', c3: '#4c0519', gem1: '#fef08a', gem2: '#fb7185', glow: '#fb7185', tier: 8 },
  leyenda:  { c1: '#fef08a', c2: '#f59e0b', c3: '#78350f', gem1: '#e0f2fe', gem2: '#38bdf8', glow: '#f59e0b', tier: 9 }
};

export function renderRankEmblemSVG(rankId, size = 32, { glow = false } = {}) {
  const id = RANK_PALETTES[rankId] ? rankId : 'cobre';
  const p = RANK_PALETTES[id];
  const uid = nextUid('rk');

  // Capas progresivas según el prestigio del rango (estilo divisiones LoL)
  const backHalo = p.tier >= 7
    ? `<circle cx="50" cy="52" r="${p.tier === 9 ? 42 : 36}" fill="url(#${uid}_halo)" opacity="${p.tier === 9 ? 0.55 : 0.35}" />`
    : '';

  const outerRing = p.tier === 9
    ? `<circle cx="50" cy="52" r="41" fill="none" stroke="url(#${uid}_metal)" stroke-width="2" stroke-dasharray="6 4" opacity="0.85" />`
    : '';

  // Alas laterales progresivas (Bronce -> Leyenda)
  let wings = '';
  if (p.tier === 2) {
    wings = `
      <path d="M22 36 L8 44 L18 54 L24 48 Z" fill="url(#${uid}_metal)" stroke="${p.c3}" stroke-width="1.5"/>
      <path d="M78 36 L92 44 L82 54 L76 48 Z" fill="url(#${uid}_metal)" stroke="${p.c3}" stroke-width="1.5"/>
    `;
  } else if (p.tier === 3) {
    wings = `
      <path d="M24 34 L6 28 L12 44 L22 50 Z" fill="url(#${uid}_metal)" stroke="${p.c3}" stroke-width="1.5"/>
      <path d="M76 34 L94 28 L88 44 L78 50 Z" fill="url(#${uid}_metal)" stroke="${p.c3}" stroke-width="1.5"/>
      <path d="M22 50 L10 58 L24 64 Z" fill="${p.c2}" stroke="${p.c3}" stroke-width="1.2"/>
      <path d="M78 50 L90 58 L76 64 Z" fill="${p.c2}" stroke="${p.c3}" stroke-width="1.2"/>
    `;
  } else if (p.tier === 4 || p.tier === 5) {
    wings = `
      <path d="M26 36 L4 22 L10 39 L22 47 Z" fill="url(#${uid}_metal)" stroke="${p.c3}" stroke-width="1.5"/>
      <path d="M74 36 L96 22 L90 39 L78 47 Z" fill="url(#${uid}_metal)" stroke="${p.c3}" stroke-width="1.5"/>
      <path d="M22 46 L7 52 L16 63 L27 59 Z" fill="url(#${uid}_dark)" stroke="${p.c3}" stroke-width="1.4"/>
      <path d="M78 46 L93 52 L84 63 L73 59 Z" fill="url(#${uid}_dark)" stroke="${p.c3}" stroke-width="1.4"/>
    `;
  } else if (p.tier === 6 || p.tier === 7) {
    wings = `
      <path d="M27 36 L4 16 L12 36 L24 44 Z" fill="url(#${uid}_metal)" stroke="${p.c3}" stroke-width="1.5"/>
      <path d="M73 36 L96 16 L88 36 L76 44 Z" fill="url(#${uid}_metal)" stroke="${p.c3}" stroke-width="1.5"/>
      <path d="M24 44 L4 44 L14 58 L27 58 Z" fill="url(#${uid}_gem)" stroke="${p.c3}" stroke-width="1.3" opacity="0.92"/>
      <path d="M76 44 L96 44 L86 58 L73 58 Z" fill="url(#${uid}_gem)" stroke="${p.c3}" stroke-width="1.3" opacity="0.92"/>
      <path d="M27 58 L14 70 L30 72 Z" fill="url(#${uid}_metal)" stroke="${p.c3}" stroke-width="1.3"/>
      <path d="M73 58 L86 70 L70 72 Z" fill="url(#${uid}_metal)" stroke="${p.c3}" stroke-width="1.3"/>
    `;
  } else if (p.tier >= 8) {
    const bladeAccent = p.tier === 9 ? `url(#${uid}_gem)` : `url(#${uid}_metal)`;
    wings = `
      <path d="M28 36 L3 12 L10 34 L25 43 Z" fill="url(#${uid}_metal)" stroke="${p.c3}" stroke-width="1.5"/>
      <path d="M72 36 L97 12 L90 34 L75 43 Z" fill="url(#${uid}_metal)" stroke="${p.c3}" stroke-width="1.5"/>
      <path d="M24 43 L2 39 L13 55 L26 57 Z" fill="${bladeAccent}" stroke="${p.c3}" stroke-width="1.4"/>
      <path d="M76 43 L98 39 L87 55 L74 57 Z" fill="${bladeAccent}" stroke="${p.c3}" stroke-width="1.4"/>
      <path d="M26 57 L8 67 L22 76 L32 69 Z" fill="url(#${uid}_metal)" stroke="${p.c3}" stroke-width="1.4"/>
      <path d="M74 57 L92 67 L78 76 L68 69 Z" fill="url(#${uid}_metal)" stroke="${p.c3}" stroke-width="1.4"/>
    `;
  }

  // Corona / cresta superior (Oro en adelante)
  let crown = '';
  if (p.tier === 4 || p.tier === 5) {
    crown = `<path d="M36 22 L50 8 L64 22 L50 18 Z" fill="url(#${uid}_metal)" stroke="${p.c3}" stroke-width="1.5"/>`;
  } else if (p.tier === 6 || p.tier === 7) {
    crown = `
      <path d="M32 24 L37 11 L45 19 L50 6 L55 19 L63 11 L68 24 Z" fill="url(#${uid}_metal)" stroke="${p.c3}" stroke-width="1.5"/>
      <circle cx="50" cy="14" r="3" fill="${p.gem1}"/>
    `;
  } else if (p.tier >= 8) {
    crown = `
      <path d="M28 25 L34 9 L43 18 L50 4 L57 18 L66 9 L72 25 Z" fill="url(#${uid}_metal)" stroke="${p.c3}" stroke-width="1.5"/>
      <polygon points="50,9 54,15 50,21 46,15" fill="url(#${uid}_gem)" stroke="${p.c3}" stroke-width="1"/>
    `;
  }

  // Escudo principal (más afilado y ornamentado en rangos altos)
  const shieldOuter = p.tier <= 2
    ? 'M26 24 L50 18 L74 24 L72 60 L50 84 L28 60 Z'
    : 'M25 24 L50 16 L75 24 L72 60 L50 88 L28 60 Z';

  const shieldInner = p.tier <= 2
    ? 'M32 29 L50 24 L68 29 L66 57 L50 76 L34 57 Z'
    : 'M31 29 L50 23 L69 29 L66 57 L50 79 L34 57 Z';

  // Núcleo central (remache / escudo / gema facetada)
  let core = '';
  if (p.tier === 1) {
    core = `
      <polygon points="50,35 61,48 50,64 39,48" fill="url(#${uid}_gem)" stroke="${p.c3}" stroke-width="1.5"/>
      <circle cx="35" cy="34" r="2.1" fill="${p.c1}"/>
      <circle cx="65" cy="34" r="2.1" fill="${p.c1}"/>
    `;
  } else if (p.tier <= 3) {
    core = `
      <polygon points="50,33 63,48 50,67 37,48" fill="url(#${uid}_gem)" stroke="${p.c3}" stroke-width="1.5"/>
      <polygon points="50,33 63,48 50,49" fill="#ffffff" opacity="0.28"/>
    `;
  } else {
    core = `
      <polygon points="50,30 65,48 50,70 35,48" fill="url(#${uid}_gem)" stroke="${p.c3}" stroke-width="1.6"/>
      <polygon points="50,30 65,48 50,48" fill="#ffffff" opacity="0.38"/>
      <polygon points="50,48 35,48 50,70" fill="#000000" opacity="0.18"/>
      <polygon points="50,38 57,48 50,59 43,48" fill="${p.gem1}" opacity="0.85"/>
    `;
  }

  const dropStyle = glow ? `filter:drop-shadow(0 0 8px ${p.glow}88);` : '';

  return `
    <svg class="rank-emblem-svg rank-tier-${id}" width="${size}" height="${size}" viewBox="0 0 100 100" style="${dropStyle}" aria-hidden="true">
      <defs>
        <linearGradient id="${uid}_metal" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="${p.c1}"/>
          <stop offset="52%" stop-color="${p.c2}"/>
          <stop offset="100%" stop-color="${p.c3}"/>
        </linearGradient>
        <linearGradient id="${uid}_dark" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stop-color="#1e293b"/>
          <stop offset="100%" stop-color="#090d16"/>
        </linearGradient>
        <linearGradient id="${uid}_gem" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="${p.gem1}"/>
          <stop offset="100%" stop-color="${p.gem2}"/>
        </linearGradient>
        <radialGradient id="${uid}_halo" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stop-color="${p.glow}" stop-opacity="0.9"/>
          <stop offset="100%" stop-color="${p.glow}" stop-opacity="0"/>
        </radialGradient>
      </defs>
      ${backHalo}
      ${outerRing}
      ${wings}
      ${crown}
      <path d="${shieldOuter}" fill="url(#${uid}_metal)" stroke="${p.c3}" stroke-width="2"/>
      <path d="${shieldInner}" fill="url(#${uid}_dark)" stroke="${p.c1}" stroke-width="1" opacity="0.95"/>
      <path d="M50 23 L50 79" stroke="${p.c1}" stroke-width="0.9" opacity="0.25"/>
      ${core}
    </svg>
  `;
}

export function renderRankBadgeHTML(rankMeta, { size = 22, extraText = '', large = false } = {}) {
  const r = rankMeta || { id: 'cobre', name: 'Cobre', color: '#b87333' };
  return `
    <span class="rank-badge ${large ? 'rank-badge-lg' : ''}" style="color:${r.color};">
      ${renderRankEmblemSVG(r.id, size, { glow: large })}
      <span>${r.name}${extraText ? ` · ${extraText}` : ''}</span>
    </span>
  `;
}

/* ============================================================================
   2. COMPAÑERO RPG EVOLUTIVO (4 SENDAS × 5 FASES ILUSTRADAS EN SVG)
   ============================================================================ */

export function renderPetSpriteSVG(species, stage, skin = 'default', size = 88) {
  const sp = PET_STAGE_NAMES[species] ? species : 'titan_dragon';
  const st = Math.max(1, Math.min(5, Number(stage) || 1));
  const uid = nextUid('pet');

  // Fondo / aura según accesorio equipado
  let skinBack = '';
  let skinFront = '';

  if (skin === 'bandana_fuego') {
    skinBack = `
      <circle cx="60" cy="64" r="46" fill="none" stroke="#f97316" stroke-width="2.5" stroke-dasharray="8 6" opacity="0.7"/>
      <path d="M18 84 Q12 64 22 48 Q20 62 28 70 Z" fill="#fb923c" opacity="0.75"/>
      <path d="M102 84 Q108 64 98 48 Q100 62 92 70 Z" fill="#fb923c" opacity="0.75"/>
    `;
  } else if (skin === 'armadura_acero') {
    skinBack = `
      <polygon points="60,14 98,34 92,82 60,104 28,82 22,34" fill="none" stroke="#94a3b8" stroke-width="2.5" opacity="0.65"/>
      <polygon points="60,20 92,37 87,78 60,97 33,78 28,37" fill="#38bdf8" opacity="0.08"/>
    `;
  } else if (skin === 'corona_oro') {
    skinFront = `
      <g transform="translate(42, 4)">
        <path d="M2 16 L6 5 L13 11 L18 2 L23 11 L30 5 L34 16 Z" fill="#facc15" stroke="#854d0e" stroke-width="1.5"/>
        <circle cx="18" cy="11" r="2.2" fill="#38bdf8"/>
      </g>
    `;
  } else if (skin === 'aura_leyenda') {
    skinBack = `
      <circle cx="60" cy="62" r="50" fill="none" stroke="#38bdf8" stroke-width="2" stroke-dasharray="4 6" opacity="0.8"/>
      <circle cx="60" cy="62" r="42" fill="none" stroke="#facc15" stroke-width="1.5" opacity="0.55"/>
      <circle cx="18" cy="28" r="2.5" fill="#fde047"/>
      <circle cx="102" cy="30" r="2" fill="#7dd3fc"/>
      <circle cx="96" cy="96" r="2.5" fill="#fde047"/>
      <circle cx="24" cy="94" r="2" fill="#c084fc"/>
    `;
  }

  let bodySVG = '';
  if (sp === 'titan_dragon') bodySVG = drawDragonStage(st, uid);
  else if (sp === 'iron_knight') bodySVG = drawKnightStage(st, uid);
  else if (sp === 'iron_wolf') bodySVG = drawWolfStage(st, uid);
  else bodySVG = drawEmberStage(st, uid);

  return `
    <svg class="pet-sprite-svg pet-stage-${st}" width="${size}" height="${size}" viewBox="0 0 120 120" aria-hidden="true">
      <defs>
        <radialGradient id="${uid}_bg" cx="50%" cy="55%" r="48%">
          <stop offset="0%" stop-color="#38bdf8" stop-opacity="0.18"/>
          <stop offset="100%" stop-color="#090d16" stop-opacity="0"/>
        </radialGradient>
      </defs>
      <circle cx="60" cy="64" r="52" fill="url(#${uid}_bg)"/>
      <ellipse cx="60" cy="103" rx="30" ry="6" fill="#000000" opacity="0.45"/>
      ${skinBack}
      ${bodySVG}
      ${skinFront}
    </svg>
  `;
}

/* ---------- SENDA 1: DRAGÓN (Huevo -> Cría -> Dracón -> Titán -> Ancestral) ---------- */
function drawDragonStage(stage, uid) {
  if (stage === 1) {
    // Fase 1: Huevo de Dragón con grietas de magma
    return `
      <defs>
        <linearGradient id="${uid}_egg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#475569"/>
          <stop offset="55%" stop-color="#1e293b"/>
          <stop offset="100%" stop-color="#0f172a"/>
        </linearGradient>
      </defs>
      <ellipse cx="60" cy="97" rx="34" ry="9" fill="#334155" stroke="#0f172a" stroke-width="2"/>
      <path d="M60 24 C80 24 90 54 88 76 C86 93 74 99 60 99 C46 99 34 93 32 76 C30 54 40 24 60 24 Z"
        fill="url(#${uid}_egg)" stroke="#f97316" stroke-width="2"/>
      <path d="M47 46 L56 54 L51 64 L62 72 L58 84" fill="none" stroke="#fb923c" stroke-width="2.6" stroke-linecap="round"/>
      <path d="M72 52 L64 60 L70 70" fill="none" stroke="#facc15" stroke-width="2.2" stroke-linecap="round"/>
      <circle cx="44" cy="34" r="2.2" fill="#f97316"/>
      <circle cx="80" cy="38" r="1.8" fill="#facc15"/>
    `;
  }
  if (stage === 2) {
    // Fase 2: Cría Dracónica (pequeño dragón recién salido del cascarón)
    return `
      <path d="M38 66 L20 56 L26 74 L40 76 Z" fill="#dc2626" stroke="#450a0a" stroke-width="1.8"/>
      <path d="M82 66 L100 56 L94 74 L80 76 Z" fill="#dc2626" stroke="#450a0a" stroke-width="1.8"/>
      <path d="M74 86 Q96 88 94 74" fill="none" stroke="#ef4444" stroke-width="5" stroke-linecap="round"/>
      <path d="M93 72 L99 65 L97 76 Z" fill="#facc15"/>
      <ellipse cx="60" cy="76" rx="22" ry="20" fill="#ef4444" stroke="#450a0a" stroke-width="2"/>
      <ellipse cx="60" cy="79" rx="13" ry="13" fill="#fde68a"/>
      <circle cx="60" cy="50" r="19" fill="#ef4444" stroke="#450a0a" stroke-width="2"/>
      <path d="M46 36 L40 24 L52 33 Z" fill="#fbbf24" stroke="#78350f" stroke-width="1.4"/>
      <path d="M74 36 L80 24 L68 33 Z" fill="#fbbf24" stroke="#78350f" stroke-width="1.4"/>
      <circle cx="52" cy="49" r="3.6" fill="#fef08a"/>
      <circle cx="68" cy="49" r="3.6" fill="#fef08a"/>
      <circle cx="52.8" cy="49" r="1.8" fill="#0f172a"/>
      <circle cx="67.2" cy="49" r="1.8" fill="#0f172a"/>
      <path d="M54 58 Q60 62 66 58" fill="none" stroke="#450a0a" stroke-width="2" stroke-linecap="round"/>
    `;
  }
  if (stage === 3) {
    // Fase 3: Dracón Alado
    return `
      <path d="M44 64 L10 34 L16 62 L34 74 Z" fill="#b91c1c" stroke="#450a0a" stroke-width="2"/>
      <path d="M76 64 L110 34 L104 62 L86 74 Z" fill="#b91c1c" stroke="#450a0a" stroke-width="2"/>
      <path d="M16 42 L34 62 M104 42 L86 62" stroke="#f59e0b" stroke-width="1.6"/>
      <path d="M40 94 L46 60 L60 54 L74 60 L80 94 Z" fill="#dc2626" stroke="#450a0a" stroke-width="2"/>
      <path d="M50 64 L60 60 L70 64 L68 92 L52 92 Z" fill="#fbbf24"/>
      <path d="M44 48 L60 32 L76 48 L68 62 L52 62 Z" fill="#ef4444" stroke="#450a0a" stroke-width="2"/>
      <path d="M48 38 L36 18 L55 33 Z" fill="#fde047" stroke="#78350f" stroke-width="1.5"/>
      <path d="M72 38 L84 18 L65 33 Z" fill="#fde047" stroke="#78350f" stroke-width="1.5"/>
      <polygon points="50,47 56,49 52,52" fill="#fef08a"/>
      <polygon points="70,47 64,49 68,52" fill="#fef08a"/>
      <circle cx="60" cy="74" r="5" fill="#38bdf8" opacity="0.85"/>
    `;
  }
  if (stage === 4) {
    // Fase 4: Dragón Titán
    return `
      <path d="M42 62 L6 24 L14 58 L30 78 Z" fill="#991b1b" stroke="#fbbf24" stroke-width="2"/>
      <path d="M78 62 L114 24 L106 58 L90 78 Z" fill="#991b1b" stroke="#fbbf24" stroke-width="2"/>
      <path d="M35 96 L42 56 L60 48 L78 56 L85 96 Z" fill="#b91c1c" stroke="#450a0a" stroke-width="2"/>
      <path d="M48 60 L60 55 L72 60 L70 94 L50 94 Z" fill="#f59e0b"/>
      <polygon points="60,64 68,74 60,84 52,74" fill="#fef08a" stroke="#dc2626" stroke-width="1.5"/>
      <path d="M42 46 L60 28 L78 46 L70 61 L50 61 Z" fill="#dc2626" stroke="#fbbf24" stroke-width="1.8"/>
      <path d="M46 34 L30 12 L55 29 Z" fill="#facc15" stroke="#78350f" stroke-width="1.6"/>
      <path d="M74 34 L90 12 L65 29 Z" fill="#facc15" stroke="#78350f" stroke-width="1.6"/>
      <path d="M56 28 L60 16 L64 28 Z" fill="#fb923c"/>
      <polygon points="48,44 57,47 51,51" fill="#38bdf8"/>
      <polygon points="72,44 63,47 69,51" fill="#38bdf8"/>
    `;
  }
  // Fase 5: Dragón Ancestral Legendario
  return `
    <circle cx="60" cy="56" r="44" fill="none" stroke="#facc15" stroke-width="2" opacity="0.65"/>
    <path d="M40 60 L4 18 L12 52 L28 76 Z" fill="#b91c1c" stroke="#fef08a" stroke-width="2"/>
    <path d="M80 60 L116 18 L108 52 L92 76 Z" fill="#b91c1c" stroke="#fef08a" stroke-width="2"/>
    <path d="M12 32 L32 58 M108 32 L88 58" stroke="#38bdf8" stroke-width="2"/>
    <path d="M34 98 L41 56 L60 46 L79 56 L86 98 Z" fill="#7f1d1d" stroke="#facc15" stroke-width="2"/>
    <path d="M46 59 L60 52 L74 59 L71 95 L49 95 Z" fill="#f59e0b"/>
    <polygon points="60,61 70,74 60,88 50,74" fill="#38bdf8" stroke="#fef08a" stroke-width="1.8"/>
    <path d="M41 45 L60 25 L79 45 L70 60 L50 60 Z" fill="#dc2626" stroke="#fef08a" stroke-width="2"/>
    <path d="M45 32 L26 8 L54 27 Z" fill="#fef08a" stroke="#b45309" stroke-width="1.6"/>
    <path d="M75 32 L94 8 L66 27 Z" fill="#fef08a" stroke="#b45309" stroke-width="1.6"/>
    <path d="M54 25 L60 11 L66 25 Z" fill="#38bdf8" stroke="#fef08a" stroke-width="1.2"/>
    <polygon points="48,43 57,46 51,50" fill="#e0f2fe"/>
    <polygon points="72,43 63,46 69,50" fill="#e0f2fe"/>
  `;
}

/* ---------- SENDA 2: CABALLERO (Vagabundo -> Escudero -> Guerrero -> Paladín -> Legendario) ---------- */
function drawKnightStage(stage) {
  if (stage === 1) {
    // Fase 1: Vagabundo (capa gastada y bastón de madera)
    return `
      <line x1="88" y1="28" x2="82" y2="98" stroke="#92400e" stroke-width="4.5" stroke-linecap="round"/>
      <circle cx="88" cy="27" r="4" fill="#f59e0b" opacity="0.85"/>
      <path d="M36 96 L42 54 L60 46 L78 54 L84 96 Z" fill="#475569" stroke="#1e293b" stroke-width="2"/>
      <path d="M44 54 L60 66 L76 54" fill="none" stroke="#94a3b8" stroke-width="2"/>
      <path d="M42 46 C42 26 78 26 78 46 L75 56 L45 56 Z" fill="#334155" stroke="#0f172a" stroke-width="2"/>
      <ellipse cx="60" cy="46" rx="11" ry="9" fill="#0f172a"/>
      <circle cx="55.5" cy="46" r="2.2" fill="#fde047"/>
      <circle cx="64.5" cy="46" r="2.2" fill="#fde047"/>
    `;
  }
  if (stage === 2) {
    // Fase 2: Escudero (yelmo simple, escudo redondo y espada corta)
    return `
      <rect x="86" y="42" width="5" height="36" rx="2" fill="#cbd5e1" stroke="#334155" stroke-width="1.4"/>
      <rect x="81" y="75" width="15" height="4" rx="1.5" fill="#b45309"/>
      <path d="M38 96 L43 56 L60 50 L77 56 L82 96 Z" fill="#3b82f6" stroke="#1e3a8a" stroke-width="2"/>
      <circle cx="37" cy="76" r="16" fill="#92400e" stroke="#cbd5e1" stroke-width="3"/>
      <circle cx="37" cy="76" r="5" fill="#cbd5e1"/>
      <path d="M44 45 C44 26 76 26 76 45 L74 55 L46 55 Z" fill="#94a3b8" stroke="#1e293b" stroke-width="2"/>
      <rect x="50" y="43" width="20" height="5" rx="2" fill="#0f172a"/>
      <circle cx="56" cy="45.5" r="1.7" fill="#38bdf8"/>
      <circle cx="64" cy="45.5" r="1.7" fill="#38bdf8"/>
    `;
  }
  if (stage === 3) {
    // Fase 3: Guerrero de Hierro (armadura de placas, escudo heráldico y espada ancha)
    return `
      <polygon points="90,22 94,30 93,74 87,74 86,30" fill="#e2e8f0" stroke="#334155" stroke-width="1.6"/>
      <rect x="82" y="72" width="16" height="4.5" rx="2" fill="#94a3b8" stroke="#1e293b" stroke-width="1.2"/>
      <path d="M34 96 L40 54 L60 48 L80 54 L86 96 Z" fill="#64748b" stroke="#0f172a" stroke-width="2"/>
      <path d="M46 56 L60 52 L74 56 L72 88 L48 88 Z" fill="#94a3b8" stroke="#1e293b" stroke-width="1.5"/>
      <path d="M24 62 L39 58 L50 62 L48 84 L37 94 L26 84 Z" fill="#334155" stroke="#cbd5e1" stroke-width="2"/>
      <path d="M37 64 L37 86 M30 74 L44 74" stroke="#38bdf8" stroke-width="2.5"/>
      <path d="M44 46 L46 28 L60 22 L74 28 L76 46 L68 56 L52 56 Z" fill="#cbd5e1" stroke="#1e293b" stroke-width="2"/>
      <path d="M50 42 L70 42 L60 47 Z" fill="#0f172a"/>
      <path d="M60 22 L56 12 L64 16 Z" fill="#ef4444"/>
    `;
  }
  if (stage === 4) {
    // Fase 4: Paladín (armadura plata-oro, capa carmesí y espada radiante)
    return `
      <path d="M32 54 L20 96 L100 96 L88 54 Z" fill="#991b1b" stroke="#450a0a" stroke-width="2"/>
      <polygon points="94,16 99,28 97,74 91,74 89,28" fill="#38bdf8" stroke="#e0f2fe" stroke-width="1.6"/>
      <rect x="85" y="72" width="18" height="5" rx="2" fill="#facc15" stroke="#854d0e" stroke-width="1.3"/>
      <path d="M36 96 L41 53 L60 46 L79 53 L84 96 Z" fill="#cbd5e1" stroke="#334155" stroke-width="2"/>
      <path d="M46 56 L60 51 L74 56 L70 86 L50 86 Z" fill="#f8fafc" stroke="#eab308" stroke-width="2"/>
      <polygon points="60,60 66,70 60,80 54,70" fill="#38bdf8"/>
      <path d="M44 44 L46 26 L60 20 L74 26 L76 44 L68 54 L52 54 Z" fill="#f8fafc" stroke="#eab308" stroke-width="2"/>
      <path d="M45 32 L34 20 L46 26 Z" fill="#facc15"/>
      <path d="M75 32 L86 20 L74 26 Z" fill="#facc15"/>
      <rect x="51" y="39" width="18" height="4.5" rx="2" fill="#0f172a"/>
      <rect x="54" y="40.5" width="12" height="1.8" fill="#38bdf8"/>
    `;
  }
  // Fase 5: Caballero Legendario (armadura dorada, alas de luz, mandoble rúnico y corona)
  return `
    <path d="M42 56 L10 24 L18 58 L38 72 Z" fill="#38bdf8" opacity="0.55" stroke="#e0f2fe" stroke-width="1.5"/>
    <path d="M78 56 L110 24 L102 58 L82 72 Z" fill="#38bdf8" opacity="0.55" stroke="#e0f2fe" stroke-width="1.5"/>
    <path d="M34 54 L24 98 L96 98 L86 54 Z" fill="#1e3a8a" stroke="#facc15" stroke-width="1.8"/>
    <polygon points="96,12 102,26 99,74 93,74 90,26" fill="#e0f2fe" stroke="#38bdf8" stroke-width="2"/>
    <rect x="86" y="72" width="20" height="5" rx="2" fill="#facc15" stroke="#854d0e" stroke-width="1.5"/>
    <path d="M36 98 L41 53 L60 45 L79 53 L84 98 Z" fill="#eab308" stroke="#78350f" stroke-width="2"/>
    <path d="M46 56 L60 50 L74 56 L70 88 L50 88 Z" fill="#fef08a" stroke="#b45309" stroke-width="1.6"/>
    <polygon points="60,59 68,71 60,83 52,71" fill="#38bdf8" stroke="#0284c7" stroke-width="1.5"/>
    <path d="M43 44 L46 25 L60 18 L74 25 L77 44 L68 54 L52 54 Z" fill="#fef08a" stroke="#b45309" stroke-width="2"/>
    <path d="M46 23 L50 11 L56 19 L60 8 L64 19 L70 11 L74 23 Z" fill="#facc15" stroke="#854d0e" stroke-width="1.4"/>
    <rect x="50" y="38" width="20" height="5" rx="2" fill="#0f172a"/>
    <rect x="53" y="39.5" width="14" height="2" fill="#38bdf8"/>
  `;
}

/* ---------- SENDA 3: LOBO DE HIERRO ---------- */
function drawWolfStage(stage) {
  const armor = stage >= 4
    ? `<path d="M38 66 L60 56 L82 66 L78 92 L42 92 Z" fill="#94a3b8" stroke="#1e293b" stroke-width="2"/><polygon points="60,64 66,74 60,84 54,74" fill="#38bdf8"/>`
    : `<ellipse cx="60" cy="78" rx="14" ry="15" fill="#cbd5e1"/>`;
  const aura = stage === 5
    ? `<path d="M22 44 L36 32 M98 44 L84 32 M18 68 L32 62 M102 68 L88 62" stroke="#38bdf8" stroke-width="3" stroke-linecap="round"/>`
    : '';
  const scale = stage === 1 ? 'transform="translate(12,16) scale(0.8)"' : '';
  const fur = stage >= 4 ? '#334155' : (stage === 3 ? '#475569' : '#64748b');

  return `
    ${aura}
    <g ${scale}>
      <path d="M36 96 L42 60 L60 52 L78 60 L84 96 Z" fill="${fur}" stroke="#0f172a" stroke-width="2"/>
      ${armor}
      <polygon points="44,38 38,16 55,30" fill="${fur}" stroke="#0f172a" stroke-width="2"/>
      <polygon points="76,38 82,16 65,30" fill="${fur}" stroke="#0f172a" stroke-width="2"/>
      <path d="M40 46 L60 28 L80 46 L72 62 L60 66 L48 62 Z" fill="${fur}" stroke="#0f172a" stroke-width="2"/>
      <polygon points="50,45 56,47 52,50" fill="${stage >= 3 ? '#38bdf8' : '#fef08a'}"/>
      <polygon points="70,45 64,47 68,50" fill="${stage >= 3 ? '#38bdf8' : '#fef08a'}"/>
      <polygon points="57,56 63,56 60,60" fill="#0f172a"/>
    </g>
  `;
}

/* ---------- SENDA 4: ESPÍRITU BRASA (compatibilidad total) ---------- */
function drawEmberStage(stage) {
  if (stage === 1) {
    return `
      <path d="M60 28 C78 28 86 56 84 78 C82 94 72 98 60 98 C48 98 38 94 36 78 C34 56 42 28 60 28 Z"
        fill="#ea580c" stroke="#fef08a" stroke-width="2"/>
      <path d="M52 54 Q60 40 68 54 Q60 68 52 54 Z" fill="#fef08a"/>
    `;
  }
  const wingSVG = stage >= 4
    ? `<path d="M40 62 L10 30 L18 62 L34 74 Z" fill="#f97316" stroke="#fef08a" stroke-width="1.8"/><path d="M80 62 L110 30 L102 62 L86 74 Z" fill="#f97316" stroke="#fef08a" stroke-width="1.8"/>`
    : '';
  return `
    ${wingSVG}
    <path d="M38 96 L44 58 L60 48 L76 58 L82 96 Z" fill="#ea580c" stroke="#7c2d12" stroke-width="2"/>
    <path d="M48 64 L60 56 L72 64 L68 92 L52 92 Z" fill="#fde047"/>
    <path d="M44 46 L38 22 L56 34 L60 20 L64 34 L82 22 L76 46 L68 58 L52 58 Z" fill="#f97316" stroke="#fef08a" stroke-width="1.8"/>
    <circle cx="53" cy="46" r="3" fill="#fef08a"/>
    <circle cx="67" cy="46" r="3" fill="#fef08a"/>
    <circle cx="53" cy="46" r="1.4" fill="#0f172a"/>
    <circle cx="67" cy="46" r="1.4" fill="#0f172a"/>
  `;
}

/* ============================================================================
   3. MAPA MUSCULAR ANATÓMICO (FRENTE Y ESPALDA) PARA FICHA DE EJERCICIO (v3.2)
   ============================================================================ */

export function renderExerciseMuscleMapSVG(primaryList = [], secondaryList = []) {
  const prim = new Set(Array.isArray(primaryList) ? primaryList : []);
  const sec = new Set(Array.isArray(secondaryList) ? secondaryList : []);

  const fillFor = (key) => {
    if (prim.has(key)) return '#f97316';
    if (sec.has(key)) return '#38bdf8';
    return '#26334d';
  };

  const opFor = (key) => (prim.has(key) ? '0.96' : (sec.has(key) ? '0.82' : '0.68'));
  const isCardio = prim.has('cardio');

  const cardioBadge = isCardio
    ? `<circle cx="52" cy="54" r="7" fill="#ef4444" stroke="#fecaca" stroke-width="1.5"/>`
    : '';

  return `
    <div class="muscle-map-card">
      <svg class="muscle-map-svg" viewBox="0 0 220 170" role="img" aria-label="Mapa de músculos trabajados">
        <!-- Etiquetas -->
        <text x="55" y="13" text-anchor="middle" fill="#94a3b8" font-size="9.5" font-weight="800">FRENTE</text>
        <text x="165" y="13" text-anchor="middle" fill="#94a3b8" font-size="9.5" font-weight="800">ESPALDA</text>

        <!-- ===== SILUETA FRONTAL ===== -->
        <g transform="translate(0, 4)">
          <circle cx="55" cy="24" r="9.5" fill="#1e293b" stroke="#475569" stroke-width="1.2"/>
          <rect x="51" y="33" width="8" height="6" rx="2" fill="#1e293b"/>
          <!-- Trapecio -->
          <path d="M44 39 L51 36 L59 36 L66 39 L63 44 L47 44 Z" fill="${fillFor('traps')}" opacity="${opFor('traps')}"/>
          <!-- Deltoides front/side -->
          <ellipse cx="36" cy="48" rx="6.5" ry="8" fill="${fillFor('front_delts') !== '#26334d' ? fillFor('front_delts') : fillFor('side_delts')}" opacity="${opFor('front_delts') === '0.68' ? opFor('side_delts') : opFor('front_delts')}"/>
          <ellipse cx="74" cy="48" rx="6.5" ry="8" fill="${fillFor('front_delts') !== '#26334d' ? fillFor('front_delts') : fillFor('side_delts')}" opacity="${opFor('front_delts') === '0.68' ? opFor('side_delts') : opFor('front_delts')}"/>
          <!-- Pecho -->
          <path d="M41 44 L54 44 L54 58 C47 59 42 56 41 49 Z" fill="${fillFor('chest')}" opacity="${opFor('chest')}"/>
          <path d="M69 44 L56 44 L56 58 C63 59 68 56 69 49 Z" fill="${fillFor('chest')}" opacity="${opFor('chest')}"/>
          ${cardioBadge}
          <!-- Bíceps -->
          <rect x="29" y="55" width="9" height="19" rx="4.5" fill="${fillFor('biceps')}" opacity="${opFor('biceps')}"/>
          <rect x="72" y="55" width="9" height="19" rx="4.5" fill="${fillFor('biceps')}" opacity="${opFor('biceps')}"/>
          <!-- Antebrazos -->
          <rect x="27" y="75" width="8" height="20" rx="4" fill="${fillFor('forearms')}" opacity="${opFor('forearms')}"/>
          <rect x="75" y="75" width="8" height="20" rx="4" fill="${fillFor('forearms')}" opacity="${opFor('forearms')}"/>
          <!-- Abdomen y Oblicuos -->
          <rect x="48" y="60" width="14" height="28" rx="4" fill="${fillFor('abs')}" opacity="${opFor('abs')}"/>
          <path d="M42 60 L47 61 L47 86 L43 84 Z" fill="${fillFor('obliques')}" opacity="${opFor('obliques')}"/>
          <path d="M68 60 L63 61 L63 86 L67 84 Z" fill="${fillFor('obliques')}" opacity="${opFor('obliques')}"/>
          <!-- Aductores -->
          <path d="M50 91 L54.5 91 L54 119 L49 116 Z" fill="${fillFor('adductors')}" opacity="${opFor('adductors')}"/>
          <path d="M60 91 L55.5 91 L56 119 L61 116 Z" fill="${fillFor('adductors')}" opacity="${opFor('adductors')}"/>
          <!-- Cuádriceps -->
          <path d="M41 90 L50 91 L49 124 L42 124 Z" fill="${fillFor('quads')}" opacity="${opFor('quads')}"/>
          <path d="M69 90 L60 91 L61 124 L68 124 Z" fill="${fillFor('quads')}" opacity="${opFor('quads')}"/>
          <!-- Gemelos front -->
          <rect x="42" y="128" width="9" height="26" rx="4.5" fill="${fillFor('calves')}" opacity="${opFor('calves')}"/>
          <rect x="59" y="128" width="9" height="26" rx="4.5" fill="${fillFor('calves')}" opacity="${opFor('calves')}"/>
        </g>

        <!-- ===== SILUETA TRASERA ===== -->
        <g transform="translate(110, 4)">
          <circle cx="55" cy="24" r="9.5" fill="#1e293b" stroke="#475569" stroke-width="1.2"/>
          <rect x="51" y="33" width="8" height="6" rx="2" fill="#1e293b"/>
          <!-- Trapecio -->
          <path d="M43 39 L55 35 L67 39 L61 52 L55 56 L49 52 Z" fill="${fillFor('traps')}" opacity="${opFor('traps')}"/>
          <!-- Deltoides posterior -->
          <ellipse cx="36" cy="48" rx="6.5" ry="8" fill="${fillFor('rear_delts') !== '#26334d' ? fillFor('rear_delts') : fillFor('side_delts')}" opacity="${opFor('rear_delts') === '0.68' ? opFor('side_delts') : opFor('rear_delts')}"/>
          <ellipse cx="74" cy="48" rx="6.5" ry="8" fill="${fillFor('rear_delts') !== '#26334d' ? fillFor('rear_delts') : fillFor('side_delts')}" opacity="${opFor('rear_delts') === '0.68' ? opFor('side_delts') : opFor('rear_delts')}"/>
          <!-- Espalda alta / romboides -->
          <path d="M46 47 L64 47 L62 61 L48 61 Z" fill="${fillFor('upper_back')}" opacity="${opFor('upper_back')}"/>
          <!-- Dorsales (Lats) -->
          <path d="M40 50 L47 54 L48 75 L42 70 Z" fill="${fillFor('lats')}" opacity="${opFor('lats')}"/>
          <path d="M70 50 L63 54 L62 75 L68 70 Z" fill="${fillFor('lats')}" opacity="${opFor('lats')}"/>
          <!-- Espalda baja -->
          <rect x="48" y="63" width="14" height="19" rx="4" fill="${fillFor('lower_back')}" opacity="${opFor('lower_back')}"/>
          <!-- Tríceps -->
          <rect x="29" y="55" width="9" height="19" rx="4.5" fill="${fillFor('triceps')}" opacity="${opFor('triceps')}"/>
          <rect x="72" y="55" width="9" height="19" rx="4.5" fill="${fillFor('triceps')}" opacity="${opFor('triceps')}"/>
          <!-- Antebrazos -->
          <rect x="27" y="75" width="8" height="20" rx="4" fill="${fillFor('forearms')}" opacity="${opFor('forearms')}"/>
          <rect x="75" y="75" width="8" height="20" rx="4" fill="${fillFor('forearms')}" opacity="${opFor('forearms')}"/>
          <!-- Glúteos -->
          <path d="M41 84 L54.5 84 L54.5 101 C47 102 41 97 41 90 Z" fill="${fillFor('glutes')}" opacity="${opFor('glutes')}"/>
          <path d="M69 84 L55.5 84 L55.5 101 C63 102 69 97 69 90 Z" fill="${fillFor('glutes')}" opacity="${opFor('glutes')}"/>
          <!-- Isquiotibiales -->
          <rect x="41" y="102" width="12" height="24" rx="5" fill="${fillFor('hamstrings')}" opacity="${opFor('hamstrings')}"/>
          <rect x="57" y="102" width="12" height="24" rx="5" fill="${fillFor('hamstrings')}" opacity="${opFor('hamstrings')}"/>
          <!-- Gemelos -->
          <rect x="42" y="128" width="9.5" height="26" rx="4.5" fill="${fillFor('calves')}" opacity="${opFor('calves')}"/>
          <rect x="58.5" y="128" width="9.5" height="26" rx="4.5" fill="${fillFor('calves')}" opacity="${opFor('calves')}"/>
        </g>
      </svg>
      <div class="muscle-map-legend">
        <span><i class="mm-dot mm-prim"></i> Principal</span>
        <span><i class="mm-dot mm-sec"></i> Secundario</span>
      </div>
    </div>
  `;
}

/* ============================================================================
   4. MAPA DE CALOR MUSCULAR SEMANAL (PROGRESO -> GRÁFICAS · v3.3)
   ============================================================================ */

export const MUSCLE_HEAT_LABELS = {
  chest:       'Pecho',
  lats:        'Dorsales',
  upper_back:  'Espalda media',
  traps:       'Trapecio',
  lower_back:  'Lumbar',
  front_delts: 'Hombro frontal',
  side_delts:  'Hombro lateral',
  rear_delts:  'Hombro posterior',
  biceps:      'Bíceps',
  triceps:     'Tríceps',
  forearms:    'Antebrazos',
  abs:         'Abdomen',
  obliques:    'Oblicuos',
  quads:       'Cuádriceps',
  hamstrings:  'Femorales',
  glutes:      'Glúteos',
  adductors:   'Aductores',
  calves:      'Gemelos'
};

export function getHeatColorForSets(effectiveSets, windowDays = 7) {
  const val = Number(effectiveSets) || 0;
  if (val <= 0) return { fill: '#1e293b', opacity: '0.72', level: 0, label: 'Descansado' };
  const weeklyRate = val / Math.max(1, windowDays / 7);
  if (weeklyRate < 4)  return { fill: '#0284c7', opacity: '0.92', level: 1, label: 'Ligero' };
  if (weeklyRate < 10) return { fill: '#22c55e', opacity: '0.94', level: 2, label: 'Óptimo' };
  if (weeklyRate < 16) return { fill: '#f59e0b', opacity: '0.96', level: 3, label: 'Alto' };
  return { fill: '#ef4444', opacity: '0.98', level: 4, label: 'Intenso' };
}

export function renderWeeklyMuscleHeatmapSVG(muscleLoadMap = {}, { windowDays = 7 } = {}) {
  const info = (key) => {
    const entry = muscleLoadMap[key] || { sets: 0 };
    const sets = Math.round((Number(entry.sets) || 0) * 10) / 10;
    const h = getHeatColorForSets(sets, windowDays);
    const title = `${MUSCLE_HEAT_LABELS[key] || key}: ${sets} series efectivas (${h.label})`;
    return { ...h, sets, title };
  };

  const frontDelt = () => {
    const f = info('front_delts');
    const s = info('side_delts');
    return s.sets > f.sets ? s : f;
  };

  const rearDelt = () => {
    const r = info('rear_delts');
    const s = info('side_delts');
    return r.sets >= s.sets ? r : s;
  };

  const m = {
    traps: info('traps'),
    fdelt: frontDelt(),
    rdelt: rearDelt(),
    chest: info('chest'),
    biceps: info('biceps'),
    triceps: info('triceps'),
    forearms: info('forearms'),
    abs: info('abs'),
    obliques: info('obliques'),
    adductors: info('adductors'),
    quads: info('quads'),
    calves: info('calves'),
    upper_back: info('upper_back'),
    lats: info('lats'),
    lower_back: info('lower_back'),
    glutes: info('glutes'),
    hamstrings: info('hamstrings')
  };

  const part = (tag, attrs, metric) =>
    `<${tag} ${attrs} fill="${metric.fill}" opacity="${metric.opacity}"><title>${metric.title}</title></${tag}>`;

  return `
    <div class="heatmap-svg-box">
      <svg class="heatmap-svg" viewBox="0 0 220 170" role="img" aria-label="Mapa de calor muscular semanal">
        <text x="55" y="13" text-anchor="middle" fill="#94a3b8" font-size="9.5" font-weight="800">FRENTE</text>
        <text x="165" y="13" text-anchor="middle" fill="#94a3b8" font-size="9.5" font-weight="800">ESPALDA</text>

        <!-- SILUETA FRONTAL -->
        <g transform="translate(0, 4)">
          <circle cx="55" cy="24" r="9.5" fill="#172033" stroke="#475569" stroke-width="1.2"/>
          <rect x="51" y="33" width="8" height="6" rx="2" fill="#172033"/>
          ${part('path', 'd="M44 39 L51 36 L59 36 L66 39 L63 44 L47 44 Z"', m.traps)}
          ${part('ellipse', 'cx="36" cy="48" rx="6.5" ry="8"', m.fdelt)}
          ${part('ellipse', 'cx="74" cy="48" rx="6.5" ry="8"', m.fdelt)}
          ${part('path', 'd="M41 44 L54 44 L54 58 C47 59 42 56 41 49 Z"', m.chest)}
          ${part('path', 'd="M69 44 L56 44 L56 58 C63 59 68 56 69 49 Z"', m.chest)}
          ${part('rect', 'x="29" y="55" width="9" height="19" rx="4.5"', m.biceps)}
          ${part('rect', 'x="72" y="55" width="9" height="19" rx="4.5"', m.biceps)}
          ${part('rect', 'x="27" y="75" width="8" height="20" rx="4"', m.forearms)}
          ${part('rect', 'x="75" y="75" width="8" height="20" rx="4"', m.forearms)}
          ${part('rect', 'x="48" y="60" width="14" height="28" rx="4"', m.abs)}
          ${part('path', 'd="M42 60 L47 61 L47 86 L43 84 Z"', m.obliques)}
          ${part('path', 'd="M68 60 L63 61 L63 86 L67 84 Z"', m.obliques)}
          ${part('path', 'd="M50 91 L54.5 91 L54 119 L49 116 Z"', m.adductors)}
          ${part('path', 'd="M60 91 L55.5 91 L56 119 L61 116 Z"', m.adductors)}
          ${part('path', 'd="M41 90 L50 91 L49 124 L42 124 Z"', m.quads)}
          ${part('path', 'd="M69 90 L60 91 L61 124 L68 124 Z"', m.quads)}
          ${part('rect', 'x="42" y="128" width="9" height="26" rx="4.5"', m.calves)}
          ${part('rect', 'x="59" y="128" width="9" height="26" rx="4.5"', m.calves)}
        </g>

        <!-- SILUETA TRASERA -->
        <g transform="translate(110, 4)">
          <circle cx="55" cy="24" r="9.5" fill="#172033" stroke="#475569" stroke-width="1.2"/>
          <rect x="51" y="33" width="8" height="6" rx="2" fill="#172033"/>
          ${part('path', 'd="M43 39 L55 35 L67 39 L61 52 L55 56 L49 52 Z"', m.traps)}
          ${part('ellipse', 'cx="36" cy="48" rx="6.5" ry="8"', m.rdelt)}
          ${part('ellipse', 'cx="74" cy="48" rx="6.5" ry="8"', m.rdelt)}
          ${part('path', 'd="M46 47 L64 47 L62 61 L48 61 Z"', m.upper_back)}
          ${part('path', 'd="M40 50 L47 54 L48 75 L42 70 Z"', m.lats)}
          ${part('path', 'd="M70 50 L63 54 L62 75 L68 70 Z"', m.lats)}
          ${part('rect', 'x="48" y="63" width="14" height="19" rx="4"', m.lower_back)}
          ${part('rect', 'x="29" y="55" width="9" height="19" rx="4.5"', m.triceps)}
          ${part('rect', 'x="72" y="55" width="9" height="19" rx="4.5"', m.triceps)}
          ${part('rect', 'x="27" y="75" width="8" height="20" rx="4"', m.forearms)}
          ${part('rect', 'x="75" y="75" width="8" height="20" rx="4"', m.forearms)}
          ${part('path', 'd="M41 84 L54.5 84 L54.5 101 C47 102 41 97 41 90 Z"', m.glutes)}
          ${part('path', 'd="M69 84 L55.5 84 L55.5 101 C63 102 69 97 69 90 Z"', m.glutes)}
          ${part('rect', 'x="41" y="102" width="12" height="24" rx="5"', m.hamstrings)}
          ${part('rect', 'x="57" y="102" width="12" height="24" rx="5"', m.hamstrings)}
          ${part('rect', 'x="42" y="128" width="9.5" height="26" rx="4.5"', m.calves)}
          ${part('rect', 'x="58.5" y="128" width="9.5" height="26" rx="4.5"', m.calves)}
        </g>
      </svg>

      <div class="heatmap-legend">
        <span><i class="hm-swatch" style="background:#1e293b;"></i>0</span>
        <span><i class="hm-swatch" style="background:#0284c7;"></i>1–3</span>
        <span><i class="hm-swatch" style="background:#22c55e;"></i>4–9</span>
        <span><i class="hm-swatch" style="background:#f59e0b;"></i>10–15</span>
        <span><i class="hm-swatch" style="background:#ef4444;"></i>16+</span>
      </div>
    </div>
  `;
}
