// ──────────────────────────────────────────────────────────
// PNC.JS
// Seguimiento, filtros, KPIs y reporte imprimible de P-N-C.
// Funciones clave:
// - renderPncTracking
// - applyPncFilters / resetPncFilters
// - generatePncTrackingReport
// ──────────────────────────────────────────────────────────

// ── UTILIDADES DE FECHA Y ESTADO ─────────────────────────
function parsePncDate(value) {
  if (!value || !value.includes('/')) return null;
  const [day, month, year] = value.split('/').map(Number);
  if (!day || !month || !year) return null;
  return new Date(year, month - 1, day, 23, 59, 59);
}

const PNC_STORAGE_KEY = 'apt-pnc-tracking';
const PNC_DISPOSITIONS = ['Retrabajo', 'Uso bajo concesión', 'Scrap', 'Reclasificación'];
const PNC_STATES = ['Abierto', 'En proceso', 'Cerrado'];

// ── PERSISTENCIA ─────────────────────────────────────────
function clonePncRows(rows) {
  return rows.map((row) => ({ ...row }));
}

function getDefaultPncRows() {
  return Array.isArray(window.PNC_TRACKING) ? clonePncRows(window.PNC_TRACKING) : [];
}

function loadPncRowsFromStorage() {
  const raw = localStorage.getItem(PNC_STORAGE_KEY);
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return null;
    return parsed.filter((row) => row && row.folio && row.producto);
  } catch (error) {
    console.warn('No se pudo leer el seguimiento PNC desde localStorage.', error);
    return null;
  }
}

function savePncRowsToStorage(rows) {
  localStorage.setItem(PNC_STORAGE_KEY, JSON.stringify(rows));
}

function initPncRowsStore() {
  if (Array.isArray(window.__pncRows)) return;
  const stored = loadPncRowsFromStorage();
  window.__pncRows = stored && stored.length ? stored : getDefaultPncRows();
  savePncRowsToStorage(window.__pncRows);
}

function getPncRows() {
  initPncRowsStore();
  return window.__pncRows;
}

// ── FILTROS Y EDICIÓN ────────────────────────────────────
function getPncFilters() {
  const q = document.getElementById('pnc-search')?.value?.trim().toLowerCase() || '';
  const state = document.getElementById('pnc-state')?.value || 'all';
  const disposition = document.getElementById('pnc-disposition')?.value || 'all';
  return { q, state, disposition };
}

function filterPncRows() {
  const rows = getPncRows();
  const { q, state, disposition } = getPncFilters();
  return rows.filter((row) => {
    if (state !== 'all' && row.estado !== state) return false;
    if (disposition !== 'all' && row.disposicion !== disposition) return false;
    if (!q) return true;
    const haystack = `${row.folio} ${row.orden} ${row.producto} ${row.hallazgo} ${row.disposicion} ${row.estado} ${row.responsable}`.toLowerCase();
    return haystack.includes(q);
  });
}

function renderPncOptions(options, current) {
  return options.map((option) => `<option value="${escHtml(option)}" ${option === current ? 'selected' : ''}>${escHtml(option)}</option>`).join('');
}

function updatePncRowField(folio, field, value) {
  const editableFields = ['disposicion', 'estado'];
  if (!editableFields.includes(field)) return;

  const rows = getPncRows();
  const target = rows.find((row) => row.folio === folio);
  if (!target) return;

  target[field] = value;
  savePncRowsToStorage(rows);
  renderPncTracking();
}

// ── KPIS Y TABLA ─────────────────────────────────────────
function updatePncKpis(rows) {
  const now = new Date();
  const total = rows.length;
  const open = rows.filter((r) => r.estado !== 'Cerrado').length;
  const closed = rows.filter((r) => r.estado === 'Cerrado').length;
  const overdue = rows.filter((r) => r.estado !== 'Cerrado' && parsePncDate(r.compromiso) && parsePncDate(r.compromiso) < now).length;

  const totalEl = document.getElementById('pnc-kpi-total');
  const openEl = document.getElementById('pnc-kpi-open');
  const closedEl = document.getElementById('pnc-kpi-closed');
  const overdueEl = document.getElementById('pnc-kpi-overdue');

  if (totalEl) totalEl.textContent = String(total);
  if (openEl) openEl.textContent = String(open);
  if (closedEl) closedEl.textContent = String(closed);
  if (overdueEl) overdueEl.textContent = String(overdue);
}

function renderPncTracking() {
  const tbody = document.getElementById('pnc-tbody');
  if (!tbody) return;

  const rows = filterPncRows();
  tbody.innerHTML = rows.length ? rows.map((row) => `
    <tr>
      <td><span class="onum">${escHtml(row.folio)}</span></td>
      <td>${escHtml(row.orden)}</td>
      <td>${escHtml(row.producto)}</td>
      <td>${escHtml(row.hallazgo)}</td>
      <td>
        <div class="fs-animated">
          <select class="fs pnc-inline-select" onchange="updatePncRowField('${escHtml(row.folio)}','disposicion',this.value)">
            ${renderPncOptions(PNC_DISPOSITIONS, row.disposicion)}
          </select>
        </div>
      </td>
      <td>
        <div class="fs-animated">
          <select class="fs pnc-inline-select" onchange="updatePncRowField('${escHtml(row.folio)}','estado',this.value)">
            ${renderPncOptions(PNC_STATES, row.estado)}
          </select>
        </div>
      </td>
      <td>${escHtml(row.responsable)}</td>
      <td>${escHtml(row.compromiso)}</td>
    </tr>
  `).join('') : '<tr><td colspan="8" style="text-align:center;color:var(--g500)">No hay casos PNC con los filtros actuales.</td></tr>';

  updatePncKpis(rows);
}

function applyPncFilters() {
  renderPncTracking();
}

function resetPncFilters() {
  const search = document.getElementById('pnc-search');
  const state = document.getElementById('pnc-state');
  const disposition = document.getElementById('pnc-disposition');
  if (search) search.value = '';
  if (state) state.value = 'all';
  if (disposition) disposition.value = 'all';
  renderPncTracking();
}

// ── REPORTE IMPRIMIBLE ───────────────────────────────────
function generatePncTrackingReport() {
  const rows = filterPncRows();
  const primary = rows[0] || {};
  const today = new Date().toLocaleDateString('es-MX');
  const logoUrl = new URL('assets/LOGO_ANDAMIOS_02.png', window.location.href).href;
  const reportNo = primary.folio || '';
  const detectionDate = primary.compromiso || today;
  const closeDate = primary.estado === 'Cerrado' ? today : '';
  const hasStatus = Boolean(primary.estado);
  const isClosed = primary.estado === 'Cerrado';
  const actionRows = rows.length ? rows.slice(0, 4) : [{}, {}, {}, {}];
  const trackingRows = rows.length ? rows.slice(0, 6) : [{}, {}, {}, {}, {}, {}];

  while (actionRows.length < 4) actionRows.push({});
  while (trackingRows.length < 6) trackingRows.push({});

  const actionRowsHtml = actionRows.map((row) => `
    <tr>
      <td>${escHtml(row.hallazgo || '')}</td>
      <td>${escHtml(row.responsable || '')}</td>
      <td>${escHtml(row.folio ? detectionDate : '')}</td>
      <td>${escHtml(row.compromiso || '')}</td>
    </tr>
  `).join('');

  const trackingRowsHtml = trackingRows.map((row) => `
    <tr>
      <td>${escHtml(row.compromiso || '')}</td>
      <td>${escHtml(row.responsable || '')}</td>
      <td>${escHtml(row.estado ? `${row.folio || ''} ${row.estado}`.trim() : '')}</td>
    </tr>
  `).join('');

  const win = window.open('', 'apt-report-pnc');
  if (!win) {
    if (typeof notifyApp === 'function') {
      notifyApp('No se pudo abrir la vista previa. Revisa el bloqueador de ventanas.', 'error');
    }
    return;
  }

  win.document.write(`<!doctype html>
    <html lang="es">
      <head>
        <meta charset="utf-8">
        <title>Reporte de Acción Correctiva</title>
        <style>
          *{box-sizing:border-box}
          body{font-family:Arial,Helvetica,sans-serif;margin:0;background:#ececec;color:#000}
          .print-actions{position:sticky;top:0;z-index:2;display:flex;justify-content:flex-end;gap:8px;padding:10px 16px;background:#fff;border-bottom:1px solid #d1d5db}
          .btn{border:1px solid #d1d5db;background:#fff;border-radius:8px;padding:8px 12px;font-size:12px;font-weight:700;cursor:pointer}
          .btn.primary{background:#1B3C5E;border-color:#1B3C5E;color:#fff}
          .page{width:216mm;min-height:279mm;margin:0 auto 16px;background:#fff;padding:11mm 8.5mm;page-break-after:always}
          .rac-table{width:100%;border-collapse:collapse;table-layout:fixed}
          .rac-table th,.rac-table td{border:1px solid #000;padding:3px 5px;vertical-align:middle}
          .header td{height:15mm;text-align:center;color:#777;font-size:10px;font-weight:800}
          .header .logo-cell{width:29%;padding:2px}.header .system-cell{width:50%}.header .code-cell{width:21%}
          .logo{max-width:50mm;max-height:17mm;object-fit:contain}
          .header-title td{height:6.5mm;text-align:center;color:#777;font-size:11px;font-weight:900}
          .doc-line{display:grid;grid-template-columns:1fr 54mm;gap:10mm;align-items:end;margin:12px 8mm 18px}
          .date-line{font-size:16px;font-weight:800;margin:0 8mm}
          .date-line span,.number-line span{display:inline-block;border-bottom:1px solid #000;min-width:128mm;height:18px;margin-left:18px;font-weight:400}
          .number-line{font-size:14px}.number-line span{min-width:42mm;margin-left:5px}
          .section-title{background:#1f3f6d;color:#fff;border:1px solid #000;font-size:15px;font-weight:900;text-align:center;padding:3px 7px;text-transform:uppercase}
          .section-title.left{text-align:left}
          .detect-table th,.detect-table td{text-align:center;font-size:12px;height:5.5mm}
          .blank-box{height:16mm;border:1px solid #000;border-top:0;padding:5px;font-size:12px}
          .cause-table td{height:18.5mm;font-size:9px}
          .cause-label{width:19%;text-align:center;font-weight:800}.cause-label b{display:block;font-size:9px}.cause-label span{display:block;font-size:8px}
          .footer{margin-top:6mm}.footer td{height:13mm;color:#777;font-size:9px;vertical-align:bottom}
          .footer .rev{width:9%;text-align:center;vertical-align:middle}.footer-date{text-align:center;font-size:13px!important;height:5mm!important;padding:0!important}
          .wide-table th{background:#1f3f6d;color:#fff;font-size:16px;height:12mm;text-align:center}.wide-table td{height:9.5mm;font-size:11px}
          .date-head{padding:0!important}.date-split{display:grid;grid-template-rows:1fr 1fr;height:100%}
          .date-split div:first-child{background:#1f3f6d;color:#fff;border-bottom:1px solid #000;font-size:16px;font-weight:900}
          .date-split div:last-child{display:grid;grid-template-columns:1fr 1fr}.date-split span{display:flex;align-items:center;justify-content:center;font-size:16px;font-weight:900}.date-split span:first-child{border-right:1px solid #000}
          .follow-table{width:92%;margin:9mm auto 0}.follow-table th{font-size:16px;text-align:center;height:11mm}.follow-table td{height:7mm;font-size:11px}
          .close-table{width:92%;margin:9mm auto 0}.close-table th{font-size:16px;text-align:center}.close-table td{text-align:center;font-size:15px;font-weight:800;height:6mm}
          .validation{margin:12mm auto 8mm;width:86%;text-align:center}.validation h2{font-size:17px;margin:0 0 10px}
          .sign-grid{display:grid;grid-template-columns:1fr 1fr;gap:11mm}.sign-box{height:34mm;display:flex;flex-direction:column;justify-content:space-between;font-size:11px;font-weight:800}.sign-line{border-top:1px solid #000;padding-top:3px}
          @media print{body{background:#fff}.print-actions{display:none}.page{margin:0;padding:11mm 8.5mm;page-break-after:always}}
        </style>
      </head>
      <body>
        <div class="print-actions">
          <button class="btn primary" onclick="window.print()">Imprimir / Guardar PDF</button>
          <button class="btn" onclick="window.close()">Cerrar</button>
        </div>
        <section class="page">
          <table class="rac-table header">
            <tr><td class="logo-cell" rowspan="2"><img class="logo" src="${escHtml(logoUrl)}" alt="Andamios Torres"></td><td class="system-cell">SISTEMA DE GESTIÓN DE CALIDAD ISO 9001: 2015</td><td class="code-cell">FRH03-02</td></tr>
            <tr class="header-title"><td>REPORTE DE ACCIÓN CORRECTIVA</td><td>PAGINA 1</td></tr>
          </table>
          <div class="doc-line"><div></div><div class="number-line">No.<span>${escHtml(reportNo)}</span></div></div>
          <div class="date-line">FECHA DE DETECCIÓN:<span>${escHtml(detectionDate)}</span></div>
          <div style="height:6mm"></div>
          <div class="section-title left">DETECTADA EN:</div>
          <table class="rac-table detect-table">
            <tr><td>AUDITORIA</td><td>PROCESO</td><td>SGC</td><td>PNC</td><td>QUEJAS</td></tr>
            <tr><td>INT&nbsp;&nbsp;(&nbsp;&nbsp;&nbsp;&nbsp;)&nbsp;&nbsp;&nbsp;&nbsp;EXT&nbsp;&nbsp;(&nbsp;&nbsp;&nbsp;&nbsp;)</td><td>(&nbsp;&nbsp;&nbsp;&nbsp;)</td><td>(&nbsp;&nbsp;&nbsp;&nbsp;)</td><td>(&nbsp;&nbsp;X&nbsp;&nbsp;)</td><td>(&nbsp;&nbsp;&nbsp;&nbsp;)</td></tr>
          </table>
          <div style="height:4mm"></div>
          <div class="section-title">DESCRIPCIÓN DEL PROBLEMA/NO CONFORMIDAD /INCUMPLIMIENTO:</div>
          <div class="blank-box">${escHtml(primary.hallazgo || '')}</div>
          <div class="section-title">IDENTIFICACIÓN DE LAS CAUSAS QUE ORIGINARON LA NO CONFORMIDAD</div>
          <table class="rac-table cause-table">
            <tr><td class="cause-label"><b>1. Qué?</b><span>Sucedió?</span></td><td></td></tr>
            <tr><td class="cause-label"><b>2. Cuándo?</b><span>Sucedió?</span></td><td></td></tr>
            <tr><td class="cause-label"><b>3. Dónde?</b><span>Sucedió?</span></td><td></td></tr>
            <tr><td class="cause-label"><b>4. Quién?</b><span>A quién le sucede?</span></td><td></td></tr>
            <tr><td class="cause-label"><b>5. Por qué?</b><span>Sucede el problema?</span></td><td></td></tr>
            <tr><td class="cause-label"><b>6. Cómo?</b><span>Sucede el problema?</span></td><td></td></tr>
            <tr><td class="cause-label"><b>7. Cuánto?</b><span>Frecuencia en la que se presenta</span></td><td></td></tr>
          </table>
          <table class="rac-table footer"><tr><td class="rev" rowspan="2">REVISIÓN<br>02</td><td>EMITE: COORDINADORA DE GESTIÓN DE CALIDAD</td><td></td><td>REVISA Y APRUEBA: DIRECTOR GENERAL</td></tr><tr><td class="footer-date" colspan="3">Fecha: 12/03/2020</td></tr></table>
        </section>
        <section class="page">
          <table class="rac-table header">
            <tr><td class="logo-cell" rowspan="2"><img class="logo" src="${escHtml(logoUrl)}" alt="Andamios Torres"></td><td class="system-cell">SISTEMA DE GESTIÓN DE CALIDAD ISO 9001: 2015</td><td class="code-cell">FRH03-02</td></tr>
            <tr class="header-title"><td>REPORTE DE ACCIÓN CORRECTIVA</td><td>PAGINA 2</td></tr>
          </table>
          <div style="height:7mm"></div>
          <table class="rac-table wide-table">
            <tr><th style="width:49%">ACCIONES INMEDIATAS/CONTENEDORAS</th><th style="width:26%">RESPONSABLE</th><th class="date-head" style="width:25%" colspan="2"><div class="date-split"><div>FECHA</div><div><span>INICIO</span><span>FINAL</span></div></div></th></tr>
            ${actionRowsHtml}
          </table>
          <table class="rac-table follow-table">
            <tr><th colspan="3" class="section-title">SEGUIMIENTO DE LA ACCIÓN (ES)</th></tr>
            <tr><th style="width:22%;background:#fff;color:#000">FECHA</th><th style="width:33%;background:#fff;color:#000">RESPONSABLE DEL<br>SEGUIMIENTO</th><th style="background:#fff;color:#000">AVANCES</th></tr>
            ${trackingRowsHtml}
          </table>
          <table class="rac-table close-table">
            <tr><th colspan="4" class="section-title">CIERRE DE LA ACCIÓN</th></tr>
            <tr><td style="width:22%">FECHA</td><td rowspan="2" style="width:23%">ESTADO DE LA<br>ACCIÓN:</td><td colspan="2">STATUS</td></tr>
            <tr><td>${escHtml(closeDate)}</td><td>ABIERTA&nbsp;&nbsp;(&nbsp;${hasStatus && !isClosed ? 'X' : '&nbsp;'}&nbsp;)</td><td>CERRADA&nbsp;&nbsp;(&nbsp;${isClosed ? 'X' : '&nbsp;'}&nbsp;)</td></tr>
          </table>
          <div class="validation"><h2>VALIDACIÓN DEL CIERRE</h2><div class="sign-grid"><div class="sign-box"><div>Responsable de la (s) acción (es)</div><div class="sign-line">Nombre/Fecha /Firma</div></div><div class="sign-box"><div>Responsable del seguimiento</div><div class="sign-line">Nombre/Fecha/ Firma</div></div></div></div>
          <table class="rac-table footer"><tr><td class="rev" rowspan="2">REVISIÓN<br>02</td><td>EMITE: COORDINADORA DE GESTIÓN DE CALIDAD</td><td></td><td>REVISA Y APRUEBA: DIRECTOR GENERAL</td></tr><tr><td class="footer-date" colspan="3">Fecha: 12/03/2020</td></tr></table>
        </section>
      </body>
    </html>`);
  win.document.close();
  win.focus();
}
