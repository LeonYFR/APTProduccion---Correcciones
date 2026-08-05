// ──────────────────────────────────────────────────────────
// NOTIFICACIONES.JS
// Notificaciones del flujo productivo y control del panel flotante.
// Funciones clave:
// - renderNotifications
// - toggleNotifications / closeNotifications
// - openNotificationStage
// ──────────────────────────────────────────────────────────

// ── GENERACIÓN DE DATOS ──────────────────────────────────
function getProductionNotifications() {
  const stageOrder = { orden: 0, lib2: 1, lib3: 2 };

  return REGS
    .filter(record => record.flujo === 'prod' && stageOrder[record.etapa] !== undefined)
    .sort((left, right) => {
      const priorityDiff = Number(right.tipo === 'PRIORITARIO') - Number(left.tipo === 'PRIORITARIO');
      if (priorityDiff !== 0) return priorityDiff;

      const stageDiff = stageOrder[left.etapa] - stageOrder[right.etapa];
      if (stageDiff !== 0) return stageDiff;

      return String(left.orden).localeCompare(String(right.orden), 'es', { numeric: true });
    })
    .map(record => ({
      ...record,
      stageLabel: ET[record.etapa]?.label || record.etapa,
      priorityLabel: record.tipo === 'PRIORITARIO' ? 'Prioritario' : 'Estándar',
      icon: record.tipo === 'PRIORITARIO' ? '⚡' : '•'
    }));
}

// ── RENDER DEL PANEL ─────────────────────────────────────
function renderNotifications() {
  const notifButton = document.getElementById('notifButton');
  const notifBadge = document.getElementById('notifBadge');
  const notifSummary = document.getElementById('notifSummary');
  const notifList = document.getElementById('notifList');
  if (!notifButton || !notifBadge || !notifSummary || !notifList) return;

  const notifications = getProductionNotifications();
  notifBadge.textContent = String(notifications.length);
  notifBadge.classList.toggle('hidden', notifications.length === 0);
  notifSummary.textContent = notifications.length
    ? `${notifications.length} órdenes activas en proceso`
    : 'Sin órdenes activas';

  if (!notifications.length) {
    notifList.innerHTML = '<div class="notif-empty">No hay órdenes en Orden de Fabricación, Liberación 2 o Liberación 3.</div>';
    return;
  }

  notifList.innerHTML = notifications.map(notification => `
    <button class="notif-item" type="button" onclick="openNotificationStage('${notification.etapa}')">
      <div class="notif-item-icon ${notification.tipo === 'PRIORITARIO' ? 'prioritario' : 'estandar'}">${notification.icon}</div>
      <div class="notif-item-body">
        <div class="notif-item-title">Orden #${notification.orden} · ${notification.producto}</div>
        <div class="notif-item-text">Este encargo se encuentra en ${notification.stageLabel}.</div>
        <div class="notif-item-meta">
          <span class="notif-stage ${notification.etapa}">${notification.stageLabel}</span>
          ${notification.tipo === 'PRIORITARIO' ? '<span class="notif-priority">Prioritario</span>' : ''}
        </div>
      </div>
      <div class="notif-date">${notification.fecha}</div>
    </button>
  `).join('');
}

// ── CONTROL DE APERTURA Y CIERRE ─────────────────────────
function toggleNotifications(event) {
  if (event) event.stopPropagation();
  const notifButton = document.getElementById('notifButton');
  const notifPanel = document.getElementById('notifPanel');
  if (!notifButton || !notifPanel) return;

  const willOpen = !notifPanel.classList.contains('open');
  notifPanel.classList.toggle('open', willOpen);
  notifButton.classList.toggle('open', willOpen);
  notifButton.setAttribute('aria-expanded', String(willOpen));
}

function closeNotifications() {
  const notifButton = document.getElementById('notifButton');
  const notifPanel = document.getElementById('notifPanel');
  if (!notifButton || !notifPanel) return;

  notifPanel.classList.remove('open');
  notifButton.classList.remove('open');
  notifButton.setAttribute('aria-expanded', 'false');
}

function openNotificationStage(stageId) {
  closeNotifications();
  go(stageId);
}