// ──────────────────────────────────────────────────────────
// TABLES.JS
// Helpers de filas y render de tablas principales.
// ──────────────────────────────────────────────────────────

let recordsFiltersBound = false;

function rowHtml(r, full=false) {
  const e = ET[r.etapa];
  const tp = r.tipo==='PRIORITARIO'
    ? `<span class="badge b-pri"><img src="assets/iconos/atencion (1).png" class="badge-icon" alt="" aria-hidden="true"> ${r.tipo}</span>`
    : `<span class="badge b-est">${r.tipo}</span>`;
  const et = `<span class="stag"><span class="sdot ${e.dot}"></span>${e.label}</span>`;
  const nextBtn = e.next ? `<button class="abt go" onclick="go('${e.next}')"><span class="icon-arrow-right" aria-hidden="true"></span> Continuar</button>` : '';
  const actions = `<button class="abt" type="button" onclick='openModal(${JSON.stringify(r)})'><span class="icon-eye" aria-hidden="true"></span> Ver</button><button class="abt red" type="button" onclick='openRecordPdf(${JSON.stringify(r)})'><span class="icon-file" aria-hidden="true"></span> PDF</button>${nextBtn}`;

  if (!full) return `<tr>
    <td><span class="onum"><b>${r.folio}</b></span></td>
    <td>${r.producto}</td>
    <td>${tp}</td>
    <td>${r.piezas.toLocaleString()} pzas</td>
    <td>${et}</td>
    <td style="font-size:12px;color:var(--g600);font-weight:bold">${r.fecha}</td>
    <td>${actions}</td>
  </tr>`;

  return `<tr>
    <td><span class="onum"><b>${r.folio}</b></span><br><span style="font-size:12px;color:var(--g600);font-weight:bold">${r.orden!=='—'?'Ord.#'+r.orden:''}</span></td>
    <td>${r.producto}</td>
    <td><span class="onum"><b>${r.clave}</b></span></td>
    <td>${tp}</td>
    <td>${r.piezas.toLocaleString()}</td>
    <td>${et}</td>
    <td style="font-size:12px;color:var(--g600);font-weight:bold">${r.fecha}</td>
    <td>${actions}</td>
  </tr>`;
}

function getRecordsFilters() {
  const q = document.getElementById('reg-search')?.value?.trim().toLowerCase() || '';
  const stage = document.getElementById('reg-stage-filter')?.value || '';
  const type = document.getElementById('reg-type-filter')?.value || '';
  return { q, stage, type };
}

function filterRegsForTable() {
  const { q, stage, type } = getRecordsFilters();
  return REGS.filter((reg) => {
    if (stage && reg.etapa !== stage) return false;
    if (type && reg.tipo !== type) return false;

    if (!q) return true;
    const haystack = [
      reg.folio,
      reg.orden,
      reg.producto,
      reg.clave,
      reg.tipo,
      ET[reg.etapa]?.label,
      reg.fecha
    ].join(' ').toLowerCase();
    return haystack.includes(q);
  });
}

function bindRecordsFilters() {
  if (recordsFiltersBound) return;

  const searchEl = document.getElementById('reg-search');
  const stageEl = document.getElementById('reg-stage-filter');
  const typeEl = document.getElementById('reg-type-filter');
  if (!searchEl || !stageEl || !typeEl) return;

  searchEl.addEventListener('input', renderTables);
  stageEl.addEventListener('change', renderTables);
  typeEl.addEventListener('change', renderTables);
  recordsFiltersBound = true;
}

function renderTables() {
  bindRecordsFilters();

  const dashTbody = document.getElementById('dash-tbody');
  const regTbody = document.getElementById('reg-tbody');
  if (dashTbody) {
    dashTbody.innerHTML = REGS.map((r) => rowHtml(r)).join('');
  }

  if (!regTbody) return;
  const filteredRows = filterRegsForTable();
  regTbody.innerHTML = filteredRows.length
    ? filteredRows.map((r) => rowHtml(r, true)).join('')
    : '<tr><td colspan="8" style="text-align:center;color:var(--g400)">No hay registros con ese filtro.</td></tr>';
}