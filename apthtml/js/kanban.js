// ──────────────────────────────────────────────────────────
// KANBAN.JS
// Render del tablero Kanban y chips de lead time.
// ──────────────────────────────────────────────────────────

function renderKanban() {
  const columns = [
    { id: 'col-orden', etapa: 'orden', countId: 'cnt-orden' },
    { id: 'col-lib2', etapa: 'lib2', countId: 'cnt-lib2' },
    { id: 'col-lib3', etapa: 'lib3', countId: 'cnt-lib3' },
    { id: 'col-done', etapa: 'done', countId: 'cnt-done' }
  ];

  const getProgress = etapa => {
    switch (etapa) {
      case 'orden': return 25;
      case 'lib2': return 55;
      case 'lib3': return 85;
      case 'done': return 100;
      default: return 20;
    }
  };

  const getLeadDays = (row) => {
    const time = Array.isArray(window.LIB_TIMES)
      ? window.LIB_TIMES.find((item) => String(item.orden) === String(row.orden))
      : null;
    if (!time) return null;
    if (row.etapa === 'orden') return time.ordenDias;
    if (row.etapa === 'lib2') return time.lib2Dias;
    if (row.etapa === 'lib3') return time.lib3Dias;
    if (row.etapa === 'done') return time.totalDias;
    return null;
  };

  columns.forEach(({ id, etapa, countId }) => {
    const col = document.getElementById(id);
    const countEl = document.getElementById(countId);
    const rows = REGS.filter(r => r.etapa === etapa);
    if (!col) return;

    col.innerHTML = rows.map(r => {
      const statusLabel = r.tipo === 'PRIORITARIO' ? 'PRIOR.' : 'ESTÁNDAR';
      const statusClass = r.tipo === 'PRIORITARIO' ? 'pri' : 'est';
      const progress = getProgress(r.etapa);
      const leadDays = getLeadDays(r);
      return `<div class="kb-card" onclick='openModal(${JSON.stringify(r)})'>
        <div class="kb-card-top">
          <div class="kb-card-num">${r.folio}</div>
          <div class="kb-card-badge ${statusClass}">${statusLabel}</div>
        </div>
        <div class="kb-card-name">${r.producto}</div>
        <div class="kb-card-meta">
          <span class="kb-card-pzas">${r.piezas.toLocaleString()} pzas</span>
          ${leadDays !== null ? `<span class="kb-card-time">${leadDays.toFixed(1)} d</span>` : ''}
          <span class="kb-card-date" style="color:var(--g600);font-weight:bold">${r.fecha}</span>
        </div>
        <div class="kb-card-bar"><div class="kb-card-fill" style="width:${progress}%"></div></div>
      </div>`;
    }).join('');

    if (countEl) {
      countEl.textContent = rows.length;
    }
  });

  if (typeof renderNotifications === 'function') {
    renderNotifications();
  }
}