/**
 * ============================================================================
 * GYM RPG — MÓDULO FRONTEND RPG (ETAPA 4 + CELEBRACIONES ETAPA 5)
 * ============================================================================
 */

import { api } from './api.js';
import { renderRankEmblemSVG, renderRankBadgeHTML } from './art.js';

export const RPG_RANKS_CATALOG = [
  { id: 'cobre',    name: 'Cobre',    min_xp: 0,     min_workouts: 0,   min_level: 1,  color: '#b87333', icon: '🛡️' },
  { id: 'bronce',   name: 'Bronce',   min_xp: 600,   min_workouts: 4,   min_level: 3,  color: '#d97706', icon: '🥉' },
  { id: 'plata',    name: 'Plata',    min_xp: 1800,  min_workouts: 12,  min_level: 6,  color: '#cbd5e1', icon: '⚔️' },
  { id: 'oro',      name: 'Oro',      min_xp: 4200,  min_workouts: 25,  min_level: 10, color: '#facc15', icon: '🏅' },
  { id: 'platino',  name: 'Platino',  min_xp: 8000,  min_workouts: 45,  min_level: 15, color: '#22d3ee', icon: '💠' },
  { id: 'diamante', name: 'Diamante', min_xp: 14000, min_workouts: 75,  min_level: 22, color: '#818cf8', icon: '💎' },
  { id: 'maestro',  name: 'Maestro',  min_xp: 23000, min_workouts: 115, min_level: 30, color: '#c084fc', icon: '🔱' },
  { id: 'elite',    name: 'Élite',    min_xp: 36000, min_workouts: 170, min_level: 40, color: '#fb7185', icon: '🔥' },
  { id: 'leyenda',  name: 'Leyenda',  min_xp: 55000, min_workouts: 240, min_level: 52, color: '#f59e0b', icon: '👑' }
];

export const ACHIEVEMENTS_CATALOG = [
  { id: 'first_workout',   name: 'Primer Paso',           desc: 'Completa tu primer entrenamiento oficial.',         req: '1 entrenamiento',        rarity: 'comun',      xp: 100,  icon: '⚡', title: null },
  { id: 'workouts_5',      name: 'Calentando Motores',    desc: 'Acumula 5 entrenamientos registrados.',             req: '5 entrenamientos',       rarity: 'comun',      xp: 150,  icon: '🔥', title: null },
  { id: 'workouts_10',     name: 'Diez Batallas',         desc: 'Completa 10 entrenamientos en tu historial.',       req: '10 entrenamientos',      rarity: 'raro',       xp: 250,  icon: '🛡️', title: 'Constante' },
  { id: 'workouts_25',     name: 'Forjado en Hierro',     desc: 'Alcanza 25 sesiones completadas.',                  req: '25 entrenamientos',      rarity: 'raro',       xp: 400,  icon: '⚒️', title: 'Disciplina de acero' },
  { id: 'workouts_50',     name: 'Medio Centenar',        desc: 'Llega a 50 entrenamientos completados.',            req: '50 entrenamientos',      rarity: 'epico',      xp: 650,  icon: '🏛️', title: 'Veterano' },
  { id: 'workouts_100',    name: 'Centurión del Gym',     desc: 'Completa 100 entrenamientos verificados.',          req: '100 entrenamientos',     rarity: 'legendario', xp: 1200, icon: '👑', title: 'Imparable' },
  { id: 'first_pr',        name: 'Rompe Límites',         desc: 'Registra tu primer récord personal.',               req: '1 PR registrado',        rarity: 'comun',      xp: 100,  icon: '🏆', title: null },
  { id: 'prs_10',          name: 'Cazador de Marcas',     desc: 'Consigue récords en 10 ejercicios distintos.',      req: '10 ejercicios con PR',   rarity: 'raro',       xp: 300,  icon: '🎯', title: 'Rompe récords' },
  { id: 'vol_25t',         name: '25 Toneladas',          desc: 'Levanta 25,000 kg de volumen acumulado.',           req: '25,000 kg totales',      rarity: 'raro',       xp: 250,  icon: '🪨', title: null },
  { id: 'vol_100t',        name: 'Coloso de Acero',       desc: 'Supera los 100,000 kg de volumen total.',           req: '100,000 kg totales',     rarity: 'epico',      xp: 600,  icon: '🏔️', title: 'Maestro del Hierro' },
  { id: 'muscle_explorer', name: 'Atleta Completo',       desc: 'Entrena al menos 6 grupos musculares distintos.',   req: '6 grupos musculares',    rarity: 'raro',       xp: 200,  icon: '🧭', title: null },
  { id: 'streak_1',        name: 'Primera Semana',        desc: 'Cumple tu meta semanal por primera vez.',           req: '1 semana de racha',      rarity: 'comun',      xp: 150,  icon: '📅', title: null },
  { id: 'streak_4',        name: 'Un Mes Imparable',      desc: 'Mantén 4 semanas consecutivas cumpliendo tu meta.', req: '4 semanas de racha',     rarity: 'epico',      xp: 450,  icon: '🌟', title: null },
  { id: 'streak_10',       name: 'Hábito Inquebrantable', desc: 'Alcanza 10 semanas consecutivas de constancia.',    req: '10 semanas de racha',    rarity: 'legendario', xp: 900,  icon: '☄️', title: null },
  { id: 'rank_oro',        name: 'Ascenso a Oro',         desc: 'Desbloquea el rango competitivo Oro.',              req: 'Alcanzar rango Oro',     rarity: 'epico',      xp: 350,  icon: '🏅', title: null },
  { id: 'rank_leyenda',    name: 'Estatus Leyenda',       desc: 'Alcanza el rango máximo de Gym RPG.',               req: 'Alcanzar rango Leyenda', rarity: 'legendario', xp: 1500, icon: '🐉', title: 'Leyenda' }
];

export const ACHIEVEMENT_MAP = Object.fromEntries(ACHIEVEMENTS_CATALOG.map((a) => [a.id, a]));

const RARITY_LABELS = {
  comun: 'Común',
  raro: 'Raro',
  epico: 'Épico',
  legendario: 'Legendario'
};

const SOURCE_LABELS = {
  workout: '🏋️ Entrenamiento',
  pr: '🏆 Récord personal',
  achievement: '🎖️ Logro desbloqueado',
  streak: '🔥 Racha semanal',
  mission: '🎯 Misión semanal',
  challenge: '⚔️ Desafío',
  season: '👑 Temporada',
  admin_adjustment: '⚙️ Ajuste admin'
};

let cbs = {};
let achFilter = 'todos';

export function initRPGModule(callbacks) {
  cbs = callbacks || {};
  bindCelebrationModal();
}

export function computeLevelLocal(totalXP) {
  const xp = Math.max(0, Math.floor(Number(totalXP) || 0));
  let level = 1;
  let floorXP = 0;

  while (level < 200) {
    const needed = 150 + (level - 1) * 50;
    if (xp >= floorXP + needed) {
      floorXP += needed;
      level++;
    } else {
      const current = xp - floorXP;
      return {
        level,
        total_xp: xp,
        current_level_xp: current,
        needed_for_next: needed,
        remaining_xp: needed - current,
        progress_pct: Math.min(100, Math.round((current / needed) * 100))
      };
    }
  }
  return { level: 200, total_xp: xp, current_level_xp: 0, needed_for_next: 1, remaining_xp: 0, progress_pct: 100 };
}

export function getRankCatalogMeta(rankId) {
  return RPG_RANKS_CATALOG.find((r) => r.id === rankId) || RPG_RANKS_CATALOG[0];
}

export function buildRPGProfilePanel(state) {
  const u = state.user;
  if (!u) return '';

  const rpg = state.rpgProfile;
  if (!rpg) {
    return `
      <div class="card stack-sm" style="text-align:center;padding:28px;">
        <div class="spinner" style="margin:0 auto;"></div>
        <p class="text-sm muted">Cargando progresión RPG desde el servidor...</p>
      </div>
    `;
  }

  const levelInfo = rpg.level_info || computeLevelLocal(u.xp_total);
  const rankProg = rpg.rank_progress || { current: getRankCatalogMeta(u.rank_id), next: null, progress_pct: 100 };
  const unlockedMap = Object.fromEntries((rpg.unlocked_achievements || []).map((a) => [a.achievement_id, a]));
  const favBadges = Array.isArray(u.profile_config?.favorite_badges) ? u.profile_config.favorite_badges : [];
  const titles = rpg.unlocked_titles || ['Principiante'];
  const attrs = rpg.attributes_detail || { values: u.attributes || {}, criteria: {} };
  const ledger = rpg.xp_ledger || [];

  const nextRankHTML = rankProg.next && rankProg.requirements
    ? `
      <div class="stack-sm" style="padding-top:10px;border-top:1px solid var(--border);">
        <div class="row-between">
          <span class="text-xs muted row-center" style="gap:5px;">Próximo rango: ${renderRankEmblemSVG(rankProg.next.id, 18)} <strong style="color:${rankProg.next.color};">${escapeHtml(rankProg.next.name)}</strong></span>
          <span class="text-xs font-bold">${rankProg.progress_pct}%</span>
        </div>
        <div class="progress-track">
          <div class="progress-fill" style="width:${rankProg.progress_pct}%;background:${rankProg.next.color};"></div>
        </div>
        <div class="req-grid">
          <span class="req-pill ${rankProg.requirements.xp.met ? 'met' : ''}">
            ${rankProg.requirements.xp.met ? '✓' : '○'} XP: ${rankProg.requirements.xp.current.toLocaleString('es-MX')} / ${rankProg.requirements.xp.target.toLocaleString('es-MX')}
          </span>
          <span class="req-pill ${rankProg.requirements.workouts.met ? 'met' : ''}">
            ${rankProg.requirements.workouts.met ? '✓' : '○'} Entrenos: ${rankProg.requirements.workouts.current} / ${rankProg.requirements.workouts.target}
          </span>
          <span class="req-pill ${rankProg.requirements.level.met ? 'met' : ''}">
            ${rankProg.requirements.level.met ? '✓' : '○'} Nivel: ${rankProg.requirements.level.current} / ${rankProg.requirements.level.target}
          </span>
        </div>
      </div>
    `
    : `<p class="text-xs" style="color:#f59e0b;font-weight:700;">👑 Has alcanzado el rango máximo de Gym RPG.</p>`;

  const currentRankIdx = Math.max(0, RPG_RANKS_CATALOG.findIndex((r) => r.id === u.rank_id));
  const rankHistoryMap = Object.fromEntries((u.rank_history || []).map((h) => [h.rank_id, h.unlocked_at]));

  const ranksLadderHTML = RPG_RANKS_CATALOG.map((r, idx) => {
    const unlocked = idx <= currentRankIdx;
    const isCurrent = idx === currentRankIdx;
    const unlockedDate = rankHistoryMap[r.id];
    return `
      <div class="rank-tier-card ${unlocked ? 'unlocked' : 'locked'} ${isCurrent ? 'current' : ''}" style="--tier-color:${r.color};">
        <div class="rank-tier-emblem">${renderRankEmblemSVG(r.id, isCurrent ? 44 : 36, { glow: isCurrent })}</div>
        <div class="font-bold text-xs" style="color:${unlocked ? r.color : 'var(--text-muted)'};">${escapeHtml(r.name)}</div>
        <div class="text-xs muted" style="font-size:10.5px;">
          ${unlocked
            ? (unlockedDate ? formatShortDate(unlockedDate) : 'Desbloqueado')
            : `${r.min_xp.toLocaleString('es-MX')} XP · Nv.${r.min_level}`}
        </div>
      </div>
    `;
  }).join('');

  const attrMeta = [
    ['fuerza', 'Fuerza', '⚔️', '#f97316'],
    ['resistencia', 'Resistencia', '🫀', '#22c55e'],
    ['constancia', 'Constancia', '🔥', '#38bdf8'],
    ['disciplina', 'Disciplina', '🛡️', '#a855f7']
  ];

  const attrsHTML = attrMeta.map(([key, label, icon, color]) => {
    const val = Number(attrs.values?.[key]) || 10;
    const crit = attrs.criteria?.[key] || 'Calculado a partir de tus entrenamientos reales.';
    return `
      <div class="card stack-sm" style="padding:12px;">
        <div class="row-between">
          <span class="text-sm font-bold">${icon} ${label}</span>
          <span class="font-bold" style="color:${color};font-size:17px;">${val}<span class="text-xs muted">/100</span></span>
        </div>
        <div class="progress-track">
          <div class="progress-fill" style="width:${val}%;background:${color};"></div>
        </div>
        <div class="text-xs muted">${escapeHtml(crit)}</div>
      </div>
    `;
  }).join('');

  const titlesHTML = titles.map((t) => {
    const active = u.title_active === t;
    return `
      <button type="button" class="title-chip ${active ? 'active' : ''}" data-rpg-equip-title="${escapeAttr(t)}">
        ${active ? '✓ ' : ''}${escapeHtml(t)}
      </button>
    `;
  }).join('');

  const filteredAch = ACHIEVEMENTS_CATALOG.filter((a) => {
    const isUnl = Boolean(unlockedMap[a.id]);
    if (achFilter === 'unlocked') return isUnl;
    if (achFilter === 'locked') return !isUnl;
    return true;
  });

  const achCardsHTML = filteredAch.map((a) => {
    const unl = unlockedMap[a.id];
    const isFav = favBadges.includes(a.id);
    return `
      <div class="ach-card rarity-${a.rarity} ${unl ? 'unlocked' : 'locked'}">
        <div class="row-between" style="align-items:flex-start;">
          <div class="ach-icon">${a.icon}</div>
          <div class="row-center" style="gap:6px;">
            <span class="rarity-tag rarity-${a.rarity}">${RARITY_LABELS[a.rarity]}</span>
            ${unl
              ? `<button type="button" class="fav-star ${isFav ? 'active' : ''}" data-rpg-toggle-fav="${a.id}" title="Destacar insignia en tu ficha (máx. 3)">${isFav ? '★' : '☆'}</button>`
              : ''}
          </div>
        </div>
        <div class="font-bold text-sm" style="margin-top:8px;">${escapeHtml(a.name)}</div>
        <p class="text-xs muted" style="margin-top:2px;">${escapeHtml(a.desc)}</p>
        <div class="row-between text-xs" style="margin-top:8px;">
          <span class="muted">${escapeHtml(a.req)}</span>
          <span style="color:var(--accent);font-weight:700;">+${a.xp} XP</span>
        </div>
        ${a.title ? `<div class="text-xs" style="color:#fde047;margin-top:4px;">🏷️ Título: ${escapeHtml(a.title)}</div>` : ''}
        ${unl ? `<div class="text-xs muted" style="margin-top:4px;">✓ Desbloqueado ${formatShortDate(unl.unlocked_at)}</div>` : ''}
      </div>
    `;
  }).join('');

  const ledgerHTML = ledger.length
    ? ledger.slice(0, 12).map((row) => `
        <div class="session-item" style="padding:9px 12px;">
          <div>
            <div class="text-sm font-bold">${SOURCE_LABELS[row.source_type] || escapeHtml(row.source_type)}</div>
            <div class="text-xs muted">${formatFullDate(row.created_at)}</div>
          </div>
          <span class="tag-pill tag-pill-success">${row.amount >= 0 ? '+' : ''}${row.amount} XP</span>
        </div>
      `).join('')
    : `<p class="text-xs muted">Aún no hay movimientos en tu historial de experiencia.</p>`;

  return `
    <div class="stack-md">
      <div class="card-hero stack-md">
        <div class="row-between" style="flex-wrap:wrap;">
          <div class="row-center">
            <div class="brand-emblem brand-emblem-sm">${escapeHtml(u.avatar || '⚔️')}</div>
            <div>
              <span class="eyebrow">${escapeHtml(u.title_active || 'Principiante')}</span>
              <h3 style="font-size:19px;font-weight:900;">${escapeHtml(u.display_name)}</h3>
              <span class="text-xs muted">Nivel ${levelInfo.level} · ${levelInfo.total_xp.toLocaleString('es-MX')} XP acumulados</span>
            </div>
          </div>
          ${renderRankBadgeHTML(rankProg.current, { size: 28, large: true })}
        </div>

        <div>
          <div class="row-between text-xs muted" style="margin-bottom:5px;">
            <span>Progreso al Nivel ${levelInfo.level + 1}</span>
            <span><strong>${levelInfo.current_level_xp}</strong> / ${levelInfo.needed_for_next} XP (${levelInfo.progress_pct}%)</span>
          </div>
          <div class="progress-track">
            <div class="progress-fill" style="width:${levelInfo.progress_pct}%;background:${rankProg.current.color};"></div>
          </div>
        </div>

        ${nextRankHTML}
      </div>

      <div class="stack-sm">
        <div class="row-between">
          <span class="section-heading">Atributos deportivos</span>
          <span class="text-xs muted">Datos reales · Escala 10–100</span>
        </div>
        <div class="grid-2">${attrsHTML}</div>
      </div>

      <div class="card stack-sm">
        <div class="row-between">
          <span class="section-heading">Camino de rangos (nunca disminuyen)</span>
          <span class="text-xs muted">${currentRankIdx + 1} / ${RPG_RANKS_CATALOG.length}</span>
        </div>
        <div class="ranks-ladder">${ranksLadderHTML}</div>
      </div>

      <div class="card stack-sm">
        <div class="row-between">
          <span class="section-heading">Títulos desbloqueados (${titles.length})</span>
          <span class="text-xs muted">Toca uno para equiparlo en tu ficha</span>
        </div>
        <div class="row-center" style="flex-wrap:wrap;gap:8px;">
          ${titlesHTML}
        </div>
      </div>

      <div class="stack-sm">
        <div class="row-between" style="flex-wrap:wrap;">
          <div>
            <span class="section-heading">Logros e insignias (${Object.keys(unlockedMap).length} / ${ACHIEVEMENTS_CATALOG.length})</span>
            <p class="text-xs muted">Marca hasta 3 estrellas (★) para destacar insignias en tu perfil.</p>
          </div>
          <div class="row-center" style="gap:6px;">
            <button type="button" class="subtab-btn ${achFilter === 'todos' ? 'active' : ''}" data-rpg-ach-filter="todos">Todos</button>
            <button type="button" class="subtab-btn ${achFilter === 'unlocked' ? 'active' : ''}" data-rpg-ach-filter="unlocked">Obtenidos</button>
            <button type="button" class="subtab-btn ${achFilter === 'locked' ? 'active' : ''}" data-rpg-ach-filter="locked">Bloqueados</button>
          </div>
        </div>
        <div class="grid-2">${achCardsHTML}</div>
      </div>

      <div class="card stack-sm">
        <span class="section-heading">Historial reciente de experiencia (XPLedger)</span>
        <div class="stack-sm">${ledgerHTML}</div>
      </div>
    </div>
  `;
}

export async function handleRPGProfileClick(target, state) {
  const filterBtn = target.closest('[data-rpg-ach-filter]');
  if (filterBtn) {
    achFilter = filterBtn.dataset.rpgAchFilter;
    cbs.rerenderProfile();
    return true;
  }

  const titleBtn = target.closest('[data-rpg-equip-title]');
  if (titleBtn) {
    const title = titleBtn.dataset.rpgEquipTitle;
    if (state.user?.title_active === title) return true;
    titleBtn.disabled = true;
    const res = await api.equipTitle(title);
    if (res.ok && res.user) {
      cbs.updateUser(res.user);
      cbs.showToast(`Título "${title}" equipado en tu personaje.`, 'success');
    } else {
      cbs.showToast(res.error || 'No se pudo equipar el título.', 'error');
      titleBtn.disabled = false;
    }
    return true;
  }

  const favBtn = target.closest('[data-rpg-toggle-fav]');
  if (favBtn) {
    const achId = favBtn.dataset.rpgToggleFav;
    const current = Array.isArray(state.user?.profile_config?.favorite_badges)
      ? [...state.user.profile_config.favorite_badges]
      : [];

    const idx = current.indexOf(achId);
    if (idx >= 0) {
      current.splice(idx, 1);
    } else {
      if (current.length >= 3) {
        cbs.showToast('Solo puedes destacar hasta 3 insignias favoritas.', 'warning');
        return true;
      }
      current.push(achId);
    }

    favBtn.disabled = true;
    const res = await api.equipFavoriteBadges(current);
    if (res.ok && res.user) {
      cbs.updateUser(res.user);
      cbs.showToast('Insignias favoritas actualizadas.', 'success');
    } else {
      cbs.showToast(res.error || 'No se pudieron actualizar las insignias.', 'error');
      favBtn.disabled = false;
    }
    return true;
  }

  return false;
}

function bindCelebrationModal() {
  document.getElementById('btn-close-celebration')?.addEventListener('click', () => {
    document.getElementById('modal-rpg-celebration')?.classList.add('hidden');
  });
}

export function showRPGCelebrationIfNeeded(rpgSummary) {
  if (!rpgSummary) return false;
  const hasBigEvent = rpgSummary.ranked_up
    || rpgSummary.leveled_up
    || rpgSummary.streak_completed_now
    || rpgSummary.pet_evolved
    || (rpgSummary.achievements_unlocked || []).length > 0;
  if (!hasBigEvent) return false;

  const modal = document.getElementById('modal-rpg-celebration');
  const content = document.getElementById('rpg-celebration-content');
  if (!modal || !content) return false;

  const newRank = rpgSummary.new_rank || getRankCatalogMeta('cobre');
  const accent = rpgSummary.ranked_up ? newRank.color : (rpgSummary.streak_completed_now ? '#f97316' : '#38bdf8');

  const heroVisual = rpgSummary.ranked_up
    ? renderRankEmblemSVG(newRank.id, 80, { glow: true })
    : (rpgSummary.streak_completed_now ? '🔥' : (rpgSummary.pet_evolved ? '🐉' : (rpgSummary.leveled_up ? '⚡' : '🎖️')));

  const heroTitle = rpgSummary.ranked_up
    ? `¡Ascendiste a ${newRank.name}!`
    : (rpgSummary.streak_completed_now
        ? `¡Racha semanal: ${rpgSummary.streak_current} sem.!`
        : (rpgSummary.pet_evolved
            ? `¡Tu compañero evolucionó a Fase ${rpgSummary.pet_stage}!`
            : (rpgSummary.leveled_up ? `¡Subiste al Nivel ${rpgSummary.new_level}!` : '¡Nuevo logro desbloqueado!')));

  const subMsg = rpgSummary.ranked_up && rpgSummary.leveled_up
    ? `Además alcanzaste el Nivel ${rpgSummary.new_level} (+${rpgSummary.xp_gained} XP)`
    : `+${rpgSummary.xp_gained} XP validados por el servidor`;

  const achHTML = (rpgSummary.achievements_unlocked || []).length
    ? `
      <div class="stack-sm" style="margin-top:16px;text-align:left;">
        <span class="section-heading" style="text-align:center;">Logros desbloqueados</span>
        ${rpgSummary.achievements_unlocked.map((a) => `
          <div class="session-item" style="border-color:rgba(250,204,21,0.35);">
            <div class="row-center">
              <span style="font-size:22px;">${a.icon}</span>
              <div>
                <div class="font-bold text-sm">${escapeHtml(a.name)}</div>
                <div class="text-xs muted">${a.title ? `Título desbloqueado: ${escapeHtml(a.title)}` : escapeHtml(a.desc)}</div>
              </div>
            </div>
            <span class="tag-pill tag-pill-success">+${a.xp} XP</span>
          </div>
        `).join('')}
      </div>
    `
    : '';

  content.innerHTML = `
    <div class="celebration-aura" style="--cel-color:${accent};">
      <div class="celebration-emblem">${heroVisual}</div>
    </div>
    <span class="eyebrow" style="color:${accent};margin-top:10px;">PROGRESIÓN RPG</span>
    <h2 style="font-size:23px;font-weight:900;margin-top:4px;">${escapeHtml(heroTitle)}</h2>
    <p class="text-sm muted" style="margin-top:4px;">${escapeHtml(subMsg)}</p>
    ${achHTML}
  `;

  modal.classList.remove('hidden');
  return true;
}

function formatShortDate(iso) {
  if (!iso) return '—';
  const d = new Date(iso);
  return Number.isNaN(d.getTime()) ? '—' : d.toLocaleDateString('es-MX', { day: '2-digit', month: 'short', year: 'numeric' });
}

function formatFullDate(iso) {
  if (!iso) return '—';
  const d = new Date(iso);
  return Number.isNaN(d.getTime()) ? '—' : d.toLocaleDateString('es-MX', {
    day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit'
  });
}

function escapeHtml(str) {
  return String(str ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

function escapeAttr(str) {
  return escapeHtml(str);
}
