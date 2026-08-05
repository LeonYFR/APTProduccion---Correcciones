// ──────────────────────────────────────────────────────────
// REPORTES.JS
// Filtros, resúmenes y reportes imprimibles del módulo de reportes.
// Funciones clave:
// - initReportFilters
// - updateReportSummary
// - generatePdfReport / generateLeadTimeReport
// ──────────────────────────────────────────────────────────

// ── FILTROS Y FECHAS ─────────────────────────────────────
function parseRegDate(value) {
  if (!value || !value.includes('/')) return null;
  const [day, month, year] = value.split('/').map(Number);
  if (!day || !month || !year) return null;
  return new Date(year, month - 1, day);
}

function toInputDate(dateObj) {
  const y = dateObj.getFullYear();
  const m = String(dateObj.getMonth() + 1).padStart(2, '0');
  const d = String(dateObj.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function getReportFilters() {
  const fromEl = document.getElementById('rp-from');
  const toEl = document.getElementById('rp-to');
  const stageEl = document.getElementById('rp-stage');
  const typeEl = document.getElementById('rp-type');
  const from = fromEl?.value ? new Date(`${fromEl.value}T00:00:00`) : null;
  const to = toEl?.value ? new Date(`${toEl.value}T23:59:59`) : null;
  const stage = stageEl?.value || 'all';
  const type = typeEl?.value || 'all';
  return { from, to, stage, type };
}

function filterRegsForReport() {
  const { from, to, stage, type } = getReportFilters();
  return REGS.filter((reg) => {
    const regDate = parseRegDate(reg.fecha);
    if (from && regDate && regDate < from) return false;
    if (to && regDate && regDate > to) return false;
    if (stage !== 'all' && reg.etapa !== stage) return false;
    if (type !== 'all' && reg.tipo !== type) return false;
    return true;
  });
}

function getLeadTimeRowsFromFilters() {
  const rows = filterRegsForReport().filter((reg) => reg.flujo === 'prod' && reg.orden && reg.orden !== '—');
  const byOrder = new Map();
  rows.forEach((reg) => {
    if (!byOrder.has(reg.orden)) byOrder.set(reg.orden, reg);
  });

  return Array.from(byOrder.values()).map((reg) => {
    const time = Array.isArray(window.LIB_TIMES)
      ? window.LIB_TIMES.find((item) => String(item.orden) === String(reg.orden))
      : null;

    return {
      orden: reg.orden,
      producto: reg.producto,
      etapa: ET[reg.etapa]?.label || reg.etapa,
      ordenDias: time?.ordenDias ?? 0,
      lib2Dias: time?.lib2Dias ?? 0,
      lib3Dias: time?.lib3Dias ?? 0,
      totalDias: time?.totalDias ?? ((time?.ordenDias ?? 0) + (time?.lib2Dias ?? 0) + (time?.lib3Dias ?? 0))
    };
  });
}

// ── CÁLCULO DE LEAD TIME ─────────────────────────────────
function getLeadTimeAverages(rows) {
  if (!rows.length) return { orden: 0, lib2: 0, lib3: 0 };
  const avg = (list) => list.length ? list.reduce((acc, n) => acc + n, 0) / list.length : 0;
  return {
    orden: avg(rows.map((r) => r.ordenDias).filter((v) => v > 0)),
    lib2: avg(rows.map((r) => r.lib2Dias).filter((v) => v > 0)),
    lib3: avg(rows.map((r) => r.lib3Dias).filter((v) => v > 0))
  };
}

// ── KPIS Y CONTADORES ────────────────────────────────────
function updateReportSummary() {
  const rows = filterRegsForReport();
  const leadRows = getLeadTimeRowsFromFilters();
  const leadAvg = getLeadTimeAverages(leadRows);
  const byStage = {
    lib1: rows.filter((r) => r.etapa === 'lib1').length,
    orden: rows.filter((r) => r.etapa === 'orden').length,
    lib2: rows.filter((r) => r.etapa === 'lib2').length,
    lib3: rows.filter((r) => r.etapa === 'lib3').length,
  };

  const totalEl = document.getElementById('rp-total');
  const lib1El = document.getElementById('rp-lib1');
  const ordenEl = document.getElementById('rp-orden');
  const lib2El = document.getElementById('rp-lib2');
  const lib3El = document.getElementById('rp-lib3');
  const countResumenEl = document.getElementById('rp-count-resumen');
  const countOrdenEl = document.getElementById('rp-count-orden');
  const countHallazgosEl = document.getElementById('rp-count-hallazgos');
  const countTiemposEl = document.getElementById('rp-count-tiempos');
  const avgOrdenEl = document.getElementById('rp-avg-orden');
  const avgLib2El = document.getElementById('rp-avg-lib2');
  const avgLib3El = document.getElementById('rp-avg-lib3');

  if (totalEl) totalEl.textContent = String(rows.length);
  if (lib1El) lib1El.textContent = String(byStage.lib1);
  if (ordenEl) ordenEl.textContent = String(byStage.orden);
  if (lib2El) lib2El.textContent = String(byStage.lib2);
  if (lib3El) lib3El.textContent = String(byStage.lib3);
  if (countResumenEl) countResumenEl.textContent = `${rows.length} registros`;
  if (countOrdenEl) countOrdenEl.textContent = `${rows.length} registros`;
  if (countHallazgosEl) countHallazgosEl.textContent = `${byStage.lib2 + byStage.lib3} registros`;
  if (countTiemposEl) countTiemposEl.textContent = `${leadRows.length} órdenes`;
  if (avgOrdenEl) avgOrdenEl.textContent = leadAvg.orden.toFixed(1);
  if (avgLib2El) avgLib2El.textContent = leadAvg.lib2.toFixed(1);
  if (avgLib3El) avgLib3El.textContent = leadAvg.lib3.toFixed(1);
}

function applyReportFilters() {
  const rows = filterRegsForReport();
  updateReportSummary();
  if (typeof notifyApp === 'function') {
    notifyApp(`Filtros aplicados: ${rows.length} registros.`, 'success');
  }
}

function resetReportFilters() {
  const fromEl = document.getElementById('rp-from');
  const toEl = document.getElementById('rp-to');
  const stageEl = document.getElementById('rp-stage');
  const typeEl = document.getElementById('rp-type');
  if (fromEl) fromEl.value = '';
  if (toEl) toEl.value = '';
  if (stageEl) stageEl.value = 'all';
  if (typeEl) typeEl.value = 'all';
  initReportFilters();
}

function initReportFilters() {
  const fromEl = document.getElementById('rp-from');
  const toEl = document.getElementById('rp-to');
  if (!fromEl || !toEl) return;

  const dates = REGS.map((r) => parseRegDate(r.fecha)).filter(Boolean).sort((a, b) => a - b);
  if (dates.length > 0) {
    fromEl.value = toInputDate(dates[0]);
    toEl.value = toInputDate(dates[dates.length - 1]);
  }
  updateReportSummary();
}

function openPrintablePreview({
  windowName,
  title,
  meta,
  summaryHtml,
  headers,
  rowsHtml
}) {
  const win = window.open('', windowName);
  if (!win) {
    if (typeof notifyApp === 'function') {
      notifyApp('No se pudo abrir la vista previa. Revisa el bloqueador de ventanas.', 'error');
    }
    return false;
  }

  const headerHtml = headers.map((text) => `<th>${escHtml(text)}</th>`).join('');

  win.document.write(`
    <html>
      <head>
        <meta charset="utf-8">
        <title>${escHtml(title)}</title>
        <style>
          :root{--navy:#1b3c5e;--ink:#1f2937;--muted:#6b7280;--line:#d9e0e8;--surface:#ffffff;--surface-soft:#f8fbff;--chip:#eef3f8}
          *{box-sizing:border-box}
          body{font-family:'Segoe UI',Arial,sans-serif;margin:0;background:linear-gradient(180deg,#f6f8fb 0%,#eef2f7 100%);color:var(--ink)}
          .page{max-width:1240px;margin:24px auto;padding:0 18px 20px}
          .report-card{background:var(--surface);border:1px solid var(--line);border-radius:14px;padding:18px 18px 16px;box-shadow:0 12px 30px rgba(27,60,94,.08)}
          .topbar{display:flex;justify-content:space-between;align-items:flex-start;gap:12px;margin-bottom:8px}
          h1{font-size:31px;margin:0;color:#13263c;letter-spacing:.2px}
          .actions{display:flex;gap:8px;flex-shrink:0}
          .btn{border:1px solid #cbd5e1;background:#fff;border-radius:10px;padding:8px 12px;font-size:12px;font-weight:700;cursor:pointer;transition:.15s ease all}
          .btn:hover{transform:translateY(-1px)}
          .btn.primary{background:var(--navy);border-color:var(--navy);color:#fff}
          .meta{font-size:12px;color:var(--muted);margin-bottom:12px}
          .sum{display:flex;gap:8px;flex-wrap:wrap;margin-bottom:14px}
          .chip{border:1px solid #d7e1ec;border-radius:999px;padding:5px 11px;font-size:11px;background:var(--chip);font-weight:700;color:#30445a}
          .table-card{border:1px solid var(--line);border-radius:12px;overflow:hidden}
          table{width:100%;border-collapse:separate;border-spacing:0}
          th,td{padding:10px 10px;font-size:12px;text-align:left;border-right:1px solid var(--line);border-bottom:1px solid var(--line)}
          th:last-child,td:last-child{border-right:none}
          th{background:var(--surface-soft);font-size:11px;font-weight:800;color:#31475f;text-transform:uppercase;letter-spacing:.5px}
          tbody tr:nth-child(odd) td{background:#fcfdff}
          tbody tr:nth-child(even) td{background:#f7fafd}
          tbody tr:hover td{background:#eef5ff}

          @media print{
            body{background:#fff}
            .page{max-width:none;margin:0;padding:0}
            .report-card{border:none;box-shadow:none;border-radius:0;padding:0}
            .actions{display:none}
            .chip{background:#fff}
            tbody tr:nth-child(odd) td,tbody tr:nth-child(even) td{background:#fff}
          }
        </style>
      </head>
      <body>
        <div class="page">
          <div class="report-card">
            <div class="topbar">
              <h1>${escHtml(title)}</h1>
              <div class="actions">
                <button class="btn primary" onclick="window.print()">Imprimir / Guardar PDF</button>
                <button class="btn" onclick="window.close()">Cerrar</button>
              </div>
            </div>
            <div class="meta">${meta}</div>
            <div class="sum">${summaryHtml}</div>
            <div class="table-card">
              <table>
                <thead><tr>${headerHtml}</tr></thead>
                <tbody>${rowsHtml}</tbody>
              </table>
            </div>
          </div>
        </div>
      </body>
    </html>
  `);
  win.document.close();
  win.focus();
  return true;
}

// ── REPORTES IMPRIMIBLES ─────────────────────────────────
function generatePdfReport(kind) {
  const rows = filterRegsForReport();
  if (rows.length === 0) {
    if (typeof notifyApp === 'function') {
      notifyApp('No hay datos con los filtros seleccionados.', 'error');
    }
    return;
  }

  const titleByKind = {
    resumen: 'Resumen de Producción y Calidad',
    orden: 'Reporte por Orden de Fabricación',
    hallazgos: 'Reporte de Seguimiento de Hallazgos',
  };
  const title = titleByKind[kind] || 'Reporte PDF';
  const generatedAt = new Date().toLocaleString('es-MX');
  const rowsHtml = rows.map((r) => `
    <tr>
      <td>${escHtml(r.folio)}</td>
      <td>${escHtml(r.orden)}</td>
      <td>${escHtml(r.producto)}</td>
      <td>${escHtml(r.clave)}</td>
      <td>${escHtml(r.tipo)}</td>
      <td>${escHtml(ET[r.etapa]?.label || r.etapa)}</td>
      <td style="font-size:12px;color:var(--g600);font-weight:bold">${escHtml(r.fecha)}</td>
    </tr>
  `).join('');

  const byStage = {
    lib1: rows.filter((r) => r.etapa === 'lib1').length,
    orden: rows.filter((r) => r.etapa === 'orden').length,
    lib2: rows.filter((r) => r.etapa === 'lib2').length,
    lib3: rows.filter((r) => r.etapa === 'lib3').length,
  };

  openPrintablePreview({
    windowName: `apt-report-${kind}`,
    title,
    meta: `Generado: ${escHtml(generatedAt)} · Registros: ${rows.length}`,
    summaryHtml: `
      <div class="chip">Lib-1: ${byStage.lib1}</div>
      <div class="chip">Orden: ${byStage.orden}</div>
      <div class="chip">Lib-2: ${byStage.lib2}</div>
      <div class="chip">Lib-3: ${byStage.lib3}</div>
    `,
    headers: ['Folio', 'Orden', 'Producto', 'Clave', 'Tipo', 'Etapa', 'Fecha'],
    rowsHtml
  });
}

function generateLeadTimeReport() {
  const rows = getLeadTimeRowsFromFilters();
  if (!rows.length) {
    if (typeof notifyApp === 'function') {
      notifyApp('No hay órdenes para calcular tiempos con los filtros seleccionados.', 'error');
    }
    return;
  }

  const leadAvg = getLeadTimeAverages(rows);
  const rowsHtml = rows.map((row) => `
    <tr>
      <td>${escHtml(row.orden)}</td>
      <td>${escHtml(row.producto)}</td>
      <td>${escHtml(row.etapa)}</td>
      <td>${row.ordenDias.toFixed(1)}</td>
      <td>${row.lib2Dias.toFixed(1)}</td>
      <td>${row.lib3Dias.toFixed(1)}</td>
      <td>${row.totalDias.toFixed(1)}</td>
    </tr>
  `).join('');

  openPrintablePreview({
    windowName: 'apt-report-leadtime',
    title: 'Informe de Tiempos por Liberación',
    meta: `Generado: ${escHtml(new Date().toLocaleString('es-MX'))} · Órdenes: ${rows.length}`,
    summaryHtml: `
      <div class="chip">Prom. Orden: ${leadAvg.orden.toFixed(1)} días</div>
      <div class="chip">Prom. Lib-2: ${leadAvg.lib2.toFixed(1)} días</div>
      <div class="chip">Prom. Lib-3: ${leadAvg.lib3.toFixed(1)} días</div>
    `,
    headers: ['Orden', 'Producto', 'Etapa actual', 'Orden (d)', 'Lib-2 (d)', 'Lib-3 (d)', 'Total (d)'],
    rowsHtml
  });
}
