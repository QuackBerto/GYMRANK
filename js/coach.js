/**
 * ============================================================================
 * GYM RPG — MÓDULO FRONTEND DEL ENTRENADOR INTELIGENTE IA (ETAPA 8)
 * ============================================================================
 */

import { getExerciseById, getMuscleGroupMeta, WEEKDAYS } from './exercises.js';
import { api } from './api.js';

let cbs = {};

const ui = {
  tab: 'analysis',
  loadingOverview: false,
  overview: null,

  chatMessages: [
    {
      role: 'assistant',
      greeting: true,
      text: 'Hola, soy tu Entrenador Inteligente. Reviso tus sesiones, PRs, racha y volumen real. Pregúntame cómo romper un estancamiento, ajustar tu rutina o revisar tu progreso.'
    }
  ],
  lastModelUsed: null,
  lastAIError: null,
  sendingChat: false,

  generatingRoutine: false,
  routineDraft: null,

  reportPeriod: 'weekly',
  generatingReport: false,
  reportData: null
};

export function initCoachModule(callbacks) {
  cbs = callbacks || {};
  bindCoachModalEvents();
}

export function resetCoachState() {
  ui.overview = null;
  ui.routineDraft = null;
  ui.reportData = null;
  ui.lastModelUsed = null;
  ui.lastAIError = null;
  ui.chatMessages = [
    {
      role: 'assistant',
      greeting: true,
      text: 'Hola, soy tu Entrenador Inteligente. Reviso tus sesiones, PRs, racha y volumen real. Pregúntame cómo romper un estancamiento, ajustar tu rutina o revisar tu progreso.'
    }
  ];
}

export async function openCoachModal(initialTab = 'analysis') {
  ui.tab = initialTab;
  const modal = document.getElementById('modal-ai-coach');
  if (!modal) return;

  modal.classList.remove('hidden');
  renderCoachModal();

  if (!ui.overview && !ui.loadingOverview) {
    await refreshCoachOverview({ silent: true });
  }
}

export function buildCoachHomeCardHTML() {
  const ov = ui.overview;
  const an = ov?.analysis;

  let summaryText = 'Analiza tus sesiones, detecta estancamientos, genera rutinas y crea informes semanales con IA.';
  let pillsHTML = `<span class="tag-pill">🤖 Coach IA</span>`;

  if (an) {
    if (an.days_since_last_workout !== null && an.days_since_last_workout >= 5) {
      summaryText = `Llevas ${an.days_since_last_workout} días sin entrenar. Tu coach tiene un plan suave para retomar el ritmo.`;
    } else if (an.plateaus?.length) {
      summaryText = `Posible estancamiento en ${an.plateaus[0].name}. Abre el coach para ajustar series, descanso o rutina.`;
    } else if (an.improving_exercises?.length) {
      summaryText = `Buen avance en ${an.improving_exercises[0].name} (+${an.improving_exercises[0].delta_pct}%). Revisa tu informe o pide una nueva rutina.`;
    } else {
      summaryText = `${an.last_28d.sessions} sesiones en 28 días · ${an.last_28d.sets} series registradas.`;
    }

    const q = ov.quota;
    pillsHTML = `
      <span class="tag-pill">${ov.ai_enabled ? '✨ Gemini activo' : '📐 Análisis local'}</span>
      ${q ? `<span class="tag-pill">Cuota: ${q.remaining}/${q.limit}</span>` : ''}
    `;
  }

  return `
    <div class="card coach-card stack-sm">
      <div class="row-between">
        <span class="section-heading">🤖 Entrenador Inteligente</span>
        <div class="row-center" style="gap:6px;">${pillsHTML}</div>
      </div>
      <p class="text-sm muted">${escapeHtml(summaryText)}</p>
      <div class="row-center" style="flex-wrap:wrap;gap:8px;margin-top:4px;">
        <button type="button" class="btn-primary btn-sm flex-1" data-coach-open="analysis">Abrir análisis</button>
        <button type="button" class="btn-secondary btn-sm" data-coach-open="chat">💬 Chat</button>
        <button type="button" class="btn-ghost btn-sm" data-coach-open="generator">⚡ Rutina IA</button>
      </div>
    </div>
  `;
}

export async function handleCoachHomeClick(target) {
  const btn = target.closest('[data-coach-open]');
  if (!btn) return false;
  await openCoachModal(btn.dataset.coachOpen || 'analysis');
  return true;
}

async function refreshCoachOverview({ silent = false } = {}) {
  ui.loadingOverview = true;
  renderCoachModal();

  const res = await api.getAIOverview();
  ui.loadingOverview = false;

  if (res.ok) {
    ui.overview = res;
    if (typeof cbs.onOverviewUpdated === 'function') cbs.onOverviewUpdated();
    if (!silent) cbs.showToast('Análisis del entrenador actualizado.', 'success');
  } else if (!silent && res.error) {
    cbs.showToast(res.error, 'warning');
  }

  renderCoachModal();
}

function renderCoachModal() {
  const body = document.getElementById('coach-modal-body');
  const badge = document.getElementById('coach-quota-badge');
  if (!body) return;

  const quota = ui.overview?.quota;
  if (badge) {
    badge.textContent = quota ? `${quota.remaining}/${quota.limit} hoy` : 'IA';
  }

  const tabsHTML = `
    <div class="subtabs" style="margin-bottom:12px;">
      <button type="button" class="subtab-btn ${ui.tab === 'analysis' ? 'active' : ''}" data-coach-tab="analysis">📐 Análisis</button>
      <button type="button" class="subtab-btn ${ui.tab === 'chat' ? 'active' : ''}" data-coach-tab="chat">💬 Chat</button>
      <button type="button" class="subtab-btn ${ui.tab === 'generator' ? 'active' : ''}" data-coach-tab="generator">⚡ Rutinas</button>
      <button type="button" class="subtab-btn ${ui.tab === 'reports' ? 'active' : ''}" data-coach-tab="reports">📄 Informes</button>
    </div>
  `;

  let contentHTML = '';
  if (ui.tab === 'analysis') contentHTML = buildAnalysisHTML();
  else if (ui.tab === 'chat') contentHTML = buildChatHTML();
  else if (ui.tab === 'generator') contentHTML = buildGeneratorHTML();
  else contentHTML = buildReportsHTML();

  body.innerHTML = tabsHTML + contentHTML;

  if (ui.tab === 'chat') {
    const log = body.querySelector('#coach-chat-log');
    if (log) log.scrollTop = log.scrollHeight;
  }
}

function buildAnalysisHTML() {
  if (ui.loadingOverview && !ui.overview) {
    return `<div style="text-align:center;padding:28px;"><div class="spinner" style="margin:0 auto;"></div><p class="text-xs muted" style="margin-top:10px;">Calculando métricas reales...</p></div>`;
  }

  const ov = ui.overview;
  const an = ov?.analysis;
  if (!an) {
    return `<div class="stage-notice"><p class="text-sm muted">No se pudo cargar el análisis.</p><button type="button" class="btn-primary btn-sm" data-coach-act="refresh">Reintentar</button></div>`;
  }

  const trend = an.last_28d?.volume_trend_pct || 0;
  const trendLabel = trend >= 0 ? `+${trend}%` : `${trend}%`;

  const improvingHTML = (an.improving_exercises || []).length
    ? an.improving_exercises.map((e) => `<span class="tag-pill tag-pill-success">↗ ${escapeHtml(e.name)} (+${e.delta_pct}%)</span>`).join('')
    : `<span class="text-xs muted">Registra al menos 3 sesiones por ejercicio para ver tendencia.</span>`;

  const plateausHTML = (an.plateaus || []).length
    ? an.plateaus.map((p) => `<span class="tag-pill" style="border-color:rgba(245,158,11,0.45);color:#fde68a;">⏸ ${escapeHtml(p.name)} (${p.current_1rm} kg 1RM)</span>`).join('')
    : `<span class="text-xs muted">Sin estancamientos detectados en tus últimas sesiones.</span>`;

  const missionsHTML = (ov.personalized_missions || []).map((m) => `
    <div class="session-item" style="flex-direction:column;align-items:stretch;gap:4px;">
      <div class="row-between">
        <strong class="text-sm">${m.icon} ${escapeHtml(m.title)}</strong>
        <span class="tag-pill">${escapeHtml(m.category)}</span>
      </div>
      <p class="text-xs muted">${escapeHtml(m.reason)}</p>
    </div>
  `).join('');

  return `
    <div class="stack-md">
      <div class="row-between">
        <span class="tag-pill">${ov.ai_enabled ? '✨ Gemini conectado' : '📐 Motor local activo'}</span>
        <button type="button" class="btn-ghost btn-sm" data-coach-act="refresh">↻ Recalcular</button>
      </div>

      <div class="grid-4">
        <div class="attr-box"><span class="text-xs muted">Sesiones (28d)</span><strong class="attr-val">${an.last_28d.sessions}</strong></div>
        <div class="attr-box"><span class="text-xs muted">Series (28d)</span><strong class="attr-val">${an.last_28d.sets}</strong></div>
        <div class="attr-box"><span class="text-xs muted">Volumen (28d)</span><strong class="attr-val">${Math.round(an.last_28d.volume / 1000)}t</strong></div>
        <div class="attr-box"><span class="text-xs muted">Tendencia vol.</span><strong class="attr-val" style="color:${trend >= 0 ? 'var(--success)' : 'var(--warning)'};">${trendLabel}</strong></div>
      </div>

      <div class="card stack-sm" style="padding:12px;">
        <span class="section-heading">Ejercicios en progreso</span>
        <div class="row-center" style="flex-wrap:wrap;gap:6px;">${improvingHTML}</div>
      </div>

      <div class="card stack-sm" style="padding:12px;">
        <span class="section-heading">Posibles estancamientos</span>
        <div class="row-center" style="flex-wrap:wrap;gap:6px;">${plateausHTML}</div>
      </div>

      <div class="card stack-sm" style="padding:12px;">
        <span class="section-heading">Misiones personalizadas recomendadas</span>
        <div class="stack-sm">${missionsHTML}</div>
      </div>
    </div>
  `;
}

function buildChatHTML() {
  const msgsHTML = ui.chatMessages.map((m) => `
    <div class="chat-msg ${m.role === 'user' ? 'is-user' : 'is-assistant'}">
      <div class="chat-bubble">${escapeHtml(m.text).replaceAll('\n', '<br />')}</div>
    </div>
  `).join('');

  const modelPill = ui.lastModelUsed
    ? (ui.lastModelUsed === 'local_coach'
        ? `<span class="tag-pill sev-media">📐 Modo local${ui.lastAIError ? ` (${escapeHtml(ui.lastAIError.slice(0, 60))})` : ''}</span>`
        : `<span class="tag-pill tag-pill-success">✨ Modelo: ${escapeHtml(ui.lastModelUsed)}</span>`)
    : `<span class="tag-pill">⚡ Auto: Gemini Lite (baja saturación)</span>`;

  return `
    <div class="stack-sm" style="height:100%;">
      <div class="row-between">${modelPill}</div>
      <div id="coach-chat-log" class="coach-chat-log">
        ${msgsHTML}
        ${ui.sendingChat ? `<div class="chat-msg is-assistant"><div class="chat-bubble muted">Analizando tus datos...</div></div>` : ''}
      </div>

      <div class="row-center" style="flex-wrap:wrap;gap:6px;">
        <button type="button" class="tag-pill" style="cursor:pointer;" data-coach-prompt="¿Cómo voy de progreso y qué debo mejorar?">¿Cómo voy?</button>
        <button type="button" class="tag-pill" style="cursor:pointer;" data-coach-prompt="¿Qué ajustes me recomiendas para mis estancamientos?">Romper estancamiento</button>
        <button type="button" class="tag-pill" style="cursor:pointer;" data-coach-prompt="¿Qué grupos musculares tengo descuidados?">Balance muscular</button>
      </div>

      <form id="form-coach-chat" class="row-center" style="margin-top:4px;">
        <input type="text" id="coach-chat-input" class="input-field flex-1" maxlength="500"
          placeholder="Pregunta sobre tu rutina, PRs o descanso..." ${ui.sendingChat ? 'disabled' : ''} required />
        <button type="submit" class="btn-primary btn-sm" ${ui.sendingChat ? 'disabled' : ''}>Enviar</button>
      </form>
    </div>
  `;
}

function buildGeneratorHTML() {
  let draftHTML = '';
  if (ui.routineDraft) {
    const d = ui.routineDraft;
    const daysTxt = (d.scheduled_days || []).map((id) => WEEKDAYS.find((w) => w.id === id)?.short).filter(Boolean).join(' ');
    draftHTML = `
      <div class="card stack-sm" style="border-color:rgba(56,189,248,0.45);">
        <div class="row-between">
          <div>
            <strong class="text-sm" style="color:var(--accent);">${escapeHtml(d.name)}</strong>
            <div class="text-xs muted">${escapeHtml(d.description || '')}</div>
          </div>
          ${daysTxt ? `<span class="tag-pill">📅 ${daysTxt}</span>` : ''}
        </div>
        <div class="stack-sm">
          ${(d.exercises || []).map((ex, i) => {
            const meta = getExerciseById(ex.exercise_id);
            const g = getMuscleGroupMeta(meta?.group || 'pecho');
            return `
              <div class="session-item" style="padding:8px 10px;">
                <div>
                  <strong class="text-xs">${i + 1}. ${escapeHtml(meta ? meta.name : ex.exercise_id)}</strong>
                  <div class="text-xs muted">${ex.target_sets} series · ${escapeHtml(ex.target_reps)} reps · Desc. ${ex.rest_sec}s</div>
                </div>
                <span class="tag-pill">${g.icon} ${escapeHtml(g.name)}</span>
              </div>
            `;
          }).join('')}
        </div>
        <button type="button" id="btn-save-ai-routine" class="btn-primary btn-block">
          💾 Guardar en Mis Rutinas (editable)
        </button>
      </div>
    `;
  }

  return `
    <div class="stack-md">
      <form id="form-coach-generator" class="card stack-sm" style="padding:14px;">
        <span class="section-heading">Configurar rutina con IA</span>

        <div class="grid-2">
          <div>
            <label class="field-label" for="ai-gen-goal">Objetivo</label>
            <select id="ai-gen-goal" class="input-field">
              <option value="hipertrofia">Hipertrofia / Masa</option>
              <option value="fuerza">Fuerza</option>
              <option value="resistencia">Resistencia y acondicionamiento</option>
              <option value="recomposicion">Recomposición corporal</option>
            </select>
          </div>
          <div>
            <label class="field-label" for="ai-gen-exp">Experiencia</label>
            <select id="ai-gen-exp" class="input-field">
              <option value="principiante">Principiante</option>
              <option value="intermedio" selected>Intermedio</option>
              <option value="avanzado">Avanzado</option>
            </select>
          </div>
        </div>

        <div class="grid-2">
          <div>
            <label class="field-label" for="ai-gen-days">Días / semana</label>
            <select id="ai-gen-days" class="input-field">
              <option value="2">2 días</option>
              <option value="3" selected>3 días</option>
              <option value="4">4 días</option>
              <option value="5">5 días</option>
            </select>
          </div>
          <div>
            <label class="field-label" for="ai-gen-dur">Duración (min)</label>
            <select id="ai-gen-dur" class="input-field">
              <option value="40">40 min</option>
              <option value="60" selected>60 min</option>
              <option value="75">75 min</option>
              <option value="90">90 min</option>
            </select>
          </div>
        </div>

        <div class="grid-2">
          <div>
            <label class="field-label" for="ai-gen-focus">Enfoque</label>
            <select id="ai-gen-focus" class="input-field">
              <option value="equilibrado" selected>Equilibrado (Cuerpo completo)</option>
              <option value="tren_superior">Tren superior</option>
              <option value="tren_inferior">Tren inferior</option>
              <option value="fuerza">Básicos de fuerza</option>
            </select>
          </div>
          <div>
            <label class="field-label" for="ai-gen-eq">Equipamiento</label>
            <input type="text" id="ai-gen-eq" class="input-field" maxlength="60" value="gimnasio completo" />
          </div>
        </div>

        <button type="submit" id="btn-ai-gen-submit" class="btn-secondary btn-block" ${ui.generatingRoutine ? 'disabled' : ''}>
          ${ui.generatingRoutine ? 'Generando rutina...' : '⚡ Generar borrador de rutina'}
        </button>
      </form>

      ${draftHTML}
    </div>
  `;
}

function buildReportsHTML() {
  let reportCard = '';
  if (ui.generatingReport) {
    reportCard = `<div class="card" style="text-align:center;padding:24px;"><div class="spinner" style="margin:0 auto;"></div><p class="text-xs muted" style="margin-top:8px;">Redactando informe con tus métricas...</p></div>`;
  } else if (ui.reportData) {
    const m = ui.reportData.metrics || {};
    reportCard = `
      <div class="card stack-sm" style="padding:14px;">
        <div class="row-between">
          <span class="section-heading">${ui.reportData.period === 'monthly' ? 'Informe mensual (30 días)' : 'Informe semanal (7 días)'}</span>
          <span class="tag-pill">${ui.reportData.source === 'gemini' ? `✨ ${escapeHtml(ui.reportData.model_used || 'Gemini')}` : '📐 Local'}</span>
        </div>
        <div class="grid-4">
          <div class="attr-box" style="padding:8px;"><span class="text-xs muted">Sesiones</span><strong>${m.sessions || 0}</strong></div>
          <div class="attr-box" style="padding:8px;"><span class="text-xs muted">Series</span><strong>${m.total_sets || 0}</strong></div>
          <div class="attr-box" style="padding:8px;"><span class="text-xs muted">Volumen</span><strong>${Math.round((m.total_volume || 0) / 1000)}t</strong></div>
          <div class="attr-box" style="padding:8px;"><span class="text-xs muted">PRs</span><strong>${m.prs_achieved || 0}</strong></div>
        </div>
        <div class="report-text">${escapeHtml(ui.reportData.report_text || '').replaceAll('\n', '<br />')}</div>
      </div>
    `;
  }

  return `
    <div class="stack-md">
      <div class="card row-between" style="flex-wrap:wrap;gap:10px;">
        <div class="segmented" style="max-width:260px;grid-template-columns:1fr 1fr;">
          <button type="button" class="seg-btn ${ui.reportPeriod === 'weekly' ? 'active' : ''}" data-rep-period="weekly">Semanal (7d)</button>
          <button type="button" class="seg-btn ${ui.reportPeriod === 'monthly' ? 'active' : ''}" data-rep-period="monthly">Mensual (30d)</button>
        </div>
        <button type="button" class="btn-primary btn-sm" data-coach-act="gen-report">📄 Generar informe</button>
      </div>
      ${reportCard}
    </div>
  `;
}

function bindCoachModalEvents() {
  const modal = document.getElementById('modal-ai-coach');
  if (!modal) return;

  modal.addEventListener('click', async (e) => {
    if (e.target === modal || e.target.closest('[data-close-coach-modal]')) {
      modal.classList.add('hidden');
      return;
    }

    const tabBtn = e.target.closest('[data-coach-tab]');
    if (tabBtn) {
      ui.tab = tabBtn.dataset.coachTab;
      renderCoachModal();
      return;
    }

    const periodBtn = e.target.closest('[data-rep-period]');
    if (periodBtn) {
      ui.reportPeriod = periodBtn.dataset.repPeriod;
      renderCoachModal();
      return;
    }

    const promptBtn = e.target.closest('[data-coach-prompt]');
    if (promptBtn) {
      await sendChatMessage(promptBtn.dataset.coachPrompt);
      return;
    }

    const actBtn = e.target.closest('[data-coach-act]');
    if (actBtn) {
      const act = actBtn.dataset.coachAct;
      if (act === 'refresh') await refreshCoachOverview({ silent: false });
      else if (act === 'gen-report') await generateReport();
      return;
    }

    if (e.target.closest('#btn-save-ai-routine')) {
      await saveDraftRoutineToGym();
    }
  });

  modal.addEventListener('submit', async (e) => {
    e.preventDefault();

    if (e.target.id === 'form-coach-chat') {
      const input = modal.querySelector('#coach-chat-input');
      const text = (input?.value || '').trim();
      if (!text) return;
      if (input) input.value = '';
      await sendChatMessage(text);
      return;
    }

    if (e.target.id === 'form-coach-generator') {
      ui.generatingRoutine = true;
      renderCoachModal();

      const prefs = {
        goal: modal.querySelector('#ai-gen-goal')?.value || 'hipertrofia',
        experience: modal.querySelector('#ai-gen-exp')?.value || 'intermedio',
        days_per_week: Number(modal.querySelector('#ai-gen-days')?.value) || 3,
        duration_min: Number(modal.querySelector('#ai-gen-dur')?.value) || 60,
        focus: modal.querySelector('#ai-gen-focus')?.value || 'equilibrado',
        equipment: modal.querySelector('#ai-gen-eq')?.value.trim() || 'gimnasio completo'
      };

      const res = await api.aiGenerateRoutine(prefs);
      ui.generatingRoutine = false;

      if (res.ok && res.routine_draft) {
        ui.routineDraft = res.routine_draft;
        ui.lastModelUsed = res.model_used || res.source;
        ui.lastAIError = res.ai_error || null;
        if (ui.overview && res.quota) ui.overview.quota = res.quota;
        cbs.showToast(`Rutina generada (${res.model_used || res.source}).`, 'success');
      } else {
        cbs.showToast(res.error || 'No se pudo generar la rutina.', 'error');
      }
      renderCoachModal();
    }
  });
}

async function sendChatMessage(text) {
  if (ui.sendingChat) return;
  // Excluir el saludo inicial del asistente para cumplir la alternancia estricta user/model
  const historySnapshot = ui.chatMessages.filter((m) => !m.greeting).slice(-6);
  ui.chatMessages.push({ role: 'user', text });
  ui.sendingChat = true;
  renderCoachModal();

  const res = await api.aiChat(text, historySnapshot);
  ui.sendingChat = false;

  if (res.ok) {
    ui.lastModelUsed = res.model_used || (res.source === 'gemini' ? 'gemini' : 'local_coach');
    ui.lastAIError = res.ai_error || null;
    ui.chatMessages.push({ role: 'assistant', text: res.reply, meta: res.model_used || res.source });
    if (ui.overview && res.quota) ui.overview.quota = res.quota;
  } else {
    ui.lastAIError = res.error || 'Error de conexión';
    ui.chatMessages.push({ role: 'assistant', text: res.error || 'No pude responder en este momento.' });
  }
  renderCoachModal();
}

async function generateReport() {
  if (ui.generatingReport) return;
  ui.generatingReport = true;
  renderCoachModal();

  const res = await api.aiGenerateReport(ui.reportPeriod);
  ui.generatingReport = false;

  if (res.ok) {
    ui.reportData = res;
    if (ui.overview && res.quota) ui.overview.quota = res.quota;
    cbs.showToast('Informe generado.', 'success');
  } else {
    cbs.showToast(res.error || 'No se pudo generar el informe.', 'error');
  }
  renderCoachModal();
}

async function saveDraftRoutineToGym() {
  const draft = ui.routineDraft;
  if (!draft) return;

  const btn = document.getElementById('btn-save-ai-routine');
  if (btn) { btn.disabled = true; btn.textContent = 'Guardando...'; }

  const exercises = (draft.exercises || []).map((ex) => {
    const meta = getExerciseById(ex.exercise_id);
    return {
      exercise_id: ex.exercise_id,
      name: meta ? meta.name : ex.exercise_id,
      muscle_group: meta ? meta.group : 'pecho',
      type: meta ? meta.type : 'barra',
      target_sets: ex.target_sets || 3,
      target_reps: ex.target_reps || '8-12',
      rest_sec: ex.rest_sec || 90,
      notes: ex.notes || ''
    };
  });

  const res = await api.saveRoutine({
    name: draft.name,
    description: draft.description || 'Rutina generada por Entrenador IA',
    scheduled_days: draft.scheduled_days || [],
    exercises,
    is_template: false
  });

  if (res.ok) {
    document.getElementById('modal-ai-coach')?.classList.add('hidden');
    if (typeof cbs.onRoutineSaved === 'function') await cbs.onRoutineSaved();
    cbs.showToast('Rutina guardada en Mis Rutinas. Ya puedes editarla.', 'success');
  } else {
    if (btn) { btn.disabled = false; btn.textContent = '💾 Guardar en Mis Rutinas (editable)'; }
    cbs.showToast(res.error || 'No se pudo guardar la rutina.', 'error');
  }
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
