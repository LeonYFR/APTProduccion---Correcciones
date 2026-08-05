// ──────────────────────────────────────────────────────────
// MAIN.JS
// Orquestación principal de la app, utilidades compartidas y
// comportamiento global del shell.
// Funciones clave:
// - init
// - go (en navigation.js)
// - renderNotifications
// - validateLib1BeforeSave
// ──────────────────────────────────────────────────────────

function notifyApp(message, type = 'error') {
  if (typeof showAlert === 'function') {
    showAlert(message, type);
    return;
  }

  let alertEl = document.getElementById('appAlert');
  if (!alertEl) {
    alertEl = document.createElement('div');
    alertEl.id = 'appAlert';
    alertEl.className = 'app-alert';
    document.body.appendChild(alertEl);
  }

  alertEl.textContent = message;
  alertEl.setAttribute('role', 'status');
  alertEl.setAttribute('aria-live', 'polite');
  alertEl.className = `app-alert visible ${type === 'success' ? 'success' : 'error'}`;
  clearTimeout(alertEl._timeout);
  alertEl._timeout = window.setTimeout(() => {
    alertEl.classList.remove('visible');
  }, 3000);
}

function enhanceInteractiveNavigation() {
  document.querySelectorAll('.nav, .flow-nav').forEach((item) => {
    item.setAttribute('role', 'button');
    item.setAttribute('tabindex', '0');
  });
}

// ── MODAL GENERAL ────────────────────────────────────────
function openModal(r) {
  const titleEl = document.getElementById('m-title');
  const bodyEl = document.getElementById('m-body');
  const modalEl = document.getElementById('modal');
  const pdfBtn = document.getElementById('m-pdf');
  const ctaBtn = document.getElementById('m-cta');
  const etapa = ET[r.etapa] || {};
  const etapaLabel = ET[r.etapa]?.label || r.etapa || 'Sin etapa';

  if (titleEl) titleEl.textContent = `Registro #${r.folio}`;
  if (bodyEl) {
    bodyEl.innerHTML = `
      <div class="mi2"><div class="mi2-lbl">Producto</div><div class="mi2-val">${escHtml(r.producto)}</div></div>
      <div class="mi2"><div class="mi2-lbl">Clave</div><div class="mi2-val mono">${escHtml(r.clave)}</div></div>
      <div class="mi2"><div class="mi2-lbl">Tipo</div><div class="mi2-val">${escHtml(r.tipo)}</div></div>
      <div class="mi2"><div class="mi2-lbl">Piezas</div><div class="mi2-val mono">${Number(r.piezas || 0).toLocaleString()} pzas</div></div>
      <div class="mi2"><div class="mi2-lbl">Etapa</div><div class="mi2-val">${escHtml(etapaLabel)}</div></div>
      <div class="mi2"><div class="mi2-lbl">Fecha</div><div class="mi2-val mono" style="color:var(--g600);font-weight:bold">${escHtml(r.fecha)}</div></div>
      <div class="mi2"><div class="mi2-lbl">Orden</div><div class="mi2-val mono">${escHtml(r.orden || '—')}</div></div>
      <div class="mi2"><div class="mi2-lbl">Folio</div><div class="mi2-val mono">${escHtml(r.folio)}</div></div>
    `;
  }

  if (pdfBtn) {
    pdfBtn.onclick = () => openRecordPdf(r);
  }

  if (ctaBtn) {
    const nextStage = etapa.next;
    if (nextStage && ET[nextStage]) {
      ctaBtn.innerHTML = `Continuar a ${escHtml(ET[nextStage].label)} <span class="icon-arrow-right" aria-hidden="true"></span>`;
      ctaBtn.onclick = () => {
        closeModal();
        go(nextStage);
      };
    } else if (r.flujo === 'indep') {
      ctaBtn.innerHTML = `Ir a Registros <span class="icon-arrow-right" aria-hidden="true"></span>`;
      ctaBtn.onclick = () => {
        closeModal();
        go('registros');
      };
    } else {
      ctaBtn.innerHTML = 'Proceso completo';
      ctaBtn.onclick = () => closeModal();
    }
  }

  if (modalEl) {
    modalEl.classList.add('open');
    modalEl.focus();
  }
}

function closeModal(event) {
  const modalEl = document.getElementById('modal');
  if (event && event.target !== event.currentTarget) return;
  if (modalEl) modalEl.classList.remove('open');
}

function openRecordPdf(r) {
  const etapaLabel = ET[r.etapa]?.label || r.etapa || 'Sin etapa';
  const printWindow = window.open('', 'apt-record-pdf');
  if (!printWindow) {
    alert('No se pudo abrir la ventana para generar PDF. Habilita ventanas emergentes.');
    return;
  }

  const html = `<!doctype html>
  <html lang="es">
  <head>
    <meta charset="utf-8">
    <title>Registro ${escHtml(r.folio)} - PDF</title>
    <style>
      body { font-family: Arial, sans-serif; margin: 28px; color: #0d1b2a; }
      .topbar { display: flex; align-items: center; justify-content: space-between; gap: 12px; margin-bottom: 14px; }
      .actions { display: flex; gap: 8px; }
      .btn { border: 1px solid #d0d7de; background: #fff; color: #0d1b2a; border-radius: 8px; padding: 8px 12px; font-size: 12px; font-weight: 700; cursor: pointer; }
      .btn.primary { background: #1B3C5E; color: #fff; border-color: #1B3C5E; }
      h1 { margin: 0 0 12px; font-size: 22px; }
      .sub { color: #5f6b7a; margin-bottom: 18px; }
      .grid { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }
      .card { border: 1px solid #d0d7de; border-radius: 8px; padding: 10px 12px; }
      .lbl { font-size: 11px; text-transform: uppercase; letter-spacing: .5px; color: #5f6b7a; margin-bottom: 4px; }
      .val { font-size: 14px; font-weight: 600; }
      .mono { font-family: "JetBrains Mono", Consolas, monospace; }
    </style>
  </head>
  <body>
    <div class="topbar">
      <h1>Registro #${escHtml(r.folio)}</h1>
      <div class="actions">
        <button class="btn primary" onclick="window.print()">Imprimir / Guardar PDF</button>
        <button class="btn" onclick="window.close()">Cerrar</button>
      </div>
    </div>
    <div class="sub">Sistema de Producción - Andamios Torres</div>
    <div class="grid">
      <div class="card"><div class="lbl">Producto</div><div class="val">${escHtml(r.producto)}</div></div>
      <div class="card"><div class="lbl">Clave</div><div class="val mono">${escHtml(r.clave)}</div></div>
      <div class="card"><div class="lbl">Tipo</div><div class="val">${escHtml(r.tipo)}</div></div>
      <div class="card"><div class="lbl">Piezas</div><div class="val mono">${Number(r.piezas || 0).toLocaleString()} pzas</div></div>
      <div class="card"><div class="lbl">Etapa</div><div class="val">${escHtml(etapaLabel)}</div></div>
      <div class="card"><div class="lbl">Fecha</div><div class="val mono" style="color:var(--g600);font-weight:bold">${escHtml(r.fecha)}</div></div>
      <div class="card"><div class="lbl">Orden</div><div class="val mono">${escHtml(r.orden || '—')}</div></div>
      <div class="card"><div class="lbl">Folio</div><div class="val mono">${escHtml(r.folio)}</div></div>
    </div>
  </body>
  </html>`;

  printWindow.document.open();
  printWindow.document.write(html);
  printWindow.document.close();
}

const FORM_PDF_TITLES = {
  lib1: 'Control de Liberación 1 - Recepción de Material',
  orden: 'Orden de Fabricación',
  lib2: 'Control de Liberación 2 - Soldadura y Métrica',
  lib3: 'Control de Liberación 3 - Recubrimiento y Ensamble'
};

function getControlPrintValue(control) {
  if (!control) return '—';
  if (control.tagName === 'SELECT') {
    return control.options[control.selectedIndex]?.text || control.value || '—';
  }
  return control.value || control.getAttribute('placeholder') || '—';
}

function staticTextEl(text, className = 'print-value') {
  const span = document.createElement('span');
  span.className = className;
  span.textContent = text || '—';
  return span;
}

function prepareFormCloneForPdf(clone) {
  clone.querySelectorAll('.abar, .add-btn, .del-btn, .skip-link').forEach(el => el.remove());

  clone.querySelectorAll('textarea').forEach((control) => {
    control.replaceWith(staticTextEl(getControlPrintValue(control), 'print-value print-block'));
  });

  clone.querySelectorAll('select').forEach((control) => {
    control.replaceWith(staticTextEl(getControlPrintValue(control)));
  });

  clone.querySelectorAll('input').forEach((control) => {
    const type = (control.getAttribute('type') || 'text').toLowerCase();
    if (type === 'checkbox') {
      control.replaceWith(staticTextEl(control.checked ? 'Sí' : 'No', control.checked ? 'print-check yes' : 'print-check'));
      return;
    }

    if (type === 'radio') {
      control.replaceWith(staticTextEl(control.checked ? '●' : '○', control.checked ? 'print-radio yes' : 'print-radio'));
      return;
    }

    control.replaceWith(staticTextEl(getControlPrintValue(control)));
  });

  clone.querySelectorAll('button.seg').forEach((button) => {
    const selected = ['asi', 'ano', 'ana', 'arep', 'areu', 'arec'].some(cls => button.classList.contains(cls));
    const segment = staticTextEl(button.textContent.trim(), selected ? 'print-seg selected' : 'print-seg');
    button.replaceWith(segment);
  });
}

function openFormPdf(viewId) {
  const view = document.getElementById(`view-${viewId}`);
  if (!view) {
    notifyApp('No se encontró el módulo para generar el PDF.');
    return;
  }

  const printWindow = window.open('', `apt-${viewId}-pdf`);
  if (!printWindow) {
    alert('No se pudo abrir la ventana para generar PDF. Habilita ventanas emergentes.');
    return;
  }

  const clone = view.cloneNode(true);
  clone.classList.add('print-view');
  clone.classList.remove('active');
  prepareFormCloneForPdf(clone);

  const title = FORM_PDF_TITLES[viewId] || 'Reporte PDF';
  const html = `<!doctype html>
  <html lang="es">
  <head>
    <meta charset="utf-8">
    <title>${escHtml(title)} - PDF</title>
    <style>
      * { box-sizing: border-box; }
      body { font-family: Arial, sans-serif; margin: 24px; color: #0d1b2a; background: #fff; }
      .pdf-topbar { display: flex; justify-content: space-between; align-items: flex-start; gap: 16px; margin-bottom: 18px; border-bottom: 2px solid #1B3C5E; padding-bottom: 12px; }
      h1 { margin: 0; font-size: 22px; color: #1B3C5E; }
      .pdf-sub { margin-top: 4px; font-size: 12px; color: #5f6b7a; }
      .pdf-actions { display: flex; gap: 8px; }
      .btn { border: 1px solid #d0d7de; background: #fff; color: #0d1b2a; border-radius: 8px; padding: 8px 12px; font-size: 12px; font-weight: 700; cursor: pointer; }
      .btn.primary { background: #1B3C5E; color: #fff; border-color: #1B3C5E; }
      .view { display: block; }
      .fl { display: grid; grid-template-columns: minmax(0, 1fr) 260px; gap: 14px; align-items: start; }
      .fc, .ic, .indep-note { border: 1px solid #d0d7de; border-radius: 8px; margin-bottom: 12px; overflow: hidden; page-break-inside: avoid; }
      .fc-hdr, .ic-hdr { display: flex; align-items: center; gap: 8px; padding: 9px 11px; background: #eef3f8; border-bottom: 1px solid #d0d7de; font-weight: 700; font-size: 12px; text-transform: uppercase; }
      .fc-title { font-weight: 800; }
      .fc-badge, .fc-tag, .nav-tag-indep { margin-left: auto; font-size: 10px; border: 1px solid #aab7c4; border-radius: 999px; padding: 2px 7px; color: #31445a; }
      .fc-body, .ic-body, .indep-note { padding: 11px; }
      .fr { display: grid; gap: 10px; margin-bottom: 10px; }
      .c1 { grid-template-columns: 1fr; }
      .c2 { grid-template-columns: repeat(2, 1fr); }
      .c3 { grid-template-columns: repeat(3, 1fr); }
      .c4 { grid-template-columns: repeat(4, 1fr); }
      .fg label { display: block; margin-bottom: 4px; font-size: 10px; font-weight: 700; color: #5f6b7a; text-transform: uppercase; }
      .print-value { display: block; min-height: 28px; border: 1px solid #d0d7de; border-radius: 6px; padding: 6px 8px; font-size: 12px; background: #fff; color: #0d1b2a; }
      .print-block { min-height: 54px; white-space: pre-wrap; }
      .pt-hdr, .pt-row { display: grid; grid-template-columns: 34px 1.5fr .7fr .7fr 1fr .8fr .6fr; gap: 6px; align-items: center; }
      .ct-hdr, .ct-row { display: grid; grid-template-columns: 1.2fr 1.1fr .7fr .7fr; gap: 6px; align-items: center; }
      .pt-hdr, .ct-hdr { font-size: 10px; font-weight: 700; color: #5f6b7a; margin-bottom: 6px; text-transform: uppercase; }
      .pt-row, .ct-row, .cr-row, .ir, .si { border-top: 1px solid #edf0f3; padding: 7px 0; }
      .cr-row { display: flex; justify-content: space-between; gap: 12px; align-items: center; }
      .cr-txt { font-size: 12px; }
      .segs, .radio-row, .vbar { display: flex; flex-wrap: wrap; gap: 5px; align-items: center; }
      .print-seg, .print-check, .print-radio { display: inline-flex; min-height: 22px; align-items: center; border: 1px solid #d0d7de; border-radius: 999px; padding: 3px 7px; font-size: 10px; font-weight: 700; color: #5f6b7a; }
      .print-seg.selected, .print-check.yes, .print-radio.yes { background: #1B3C5E; border-color: #1B3C5E; color: #fff; }
      .ir, .si { display: flex; justify-content: space-between; gap: 8px; font-size: 12px; }
      .fnote, .pdf-date { color: #5f6b7a; font-size: 10px; }
      @media print {
        body { margin: 14mm; }
        .pdf-actions { display: none; }
        .fl { grid-template-columns: 1fr; }
      }
    </style>
  </head>
  <body>
    <div class="pdf-topbar">
      <div>
        <h1>${escHtml(title)}</h1>
        <div class="pdf-sub">Sistema de Producción - Andamios Torres</div>
        <div class="pdf-date">Generado: ${escHtml(new Date().toLocaleString('es-MX'))}</div>
      </div>
      <div class="pdf-actions">
        <button class="btn primary" onclick="window.print()">Imprimir / Guardar PDF</button>
        <button class="btn" onclick="window.close()">Cerrar</button>
      </div>
    </div>
    ${clone.outerHTML}
  </body>
  </html>`;

  printWindow.document.open();
  printWindow.document.write(html);
  printWindow.document.close();
}

function bindFormPdfButtons() {
  [
    ['btn-lib1-pdf', 'lib1'],
    ['btn-orden-pdf', 'orden'],
    ['btn-lib2-pdf', 'lib2'],
    ['btn-lib3-pdf', 'lib3']
  ].forEach(([buttonId, viewId]) => {
    const button = document.getElementById(buttonId);
    if (button) button.onclick = () => openFormPdf(viewId);
  });
}

// ── FECHA Y HORA DEL TOPBAR ──────────────────────────────
function formatRealtimeDateTime(date) {
  const datePart = date.toLocaleDateString('es-MX', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric'
  });
  const timePart = date.toLocaleTimeString('es-MX', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit'
  });

  return `${datePart} ${timePart}`;
}

function updateRealtimeDates() {
  const now = new Date();
  const topbarDate = document.getElementById('tb-date');
  const lib1Date = document.getElementById('l1-fecha');
  const orderDate = document.getElementById('o-fecha');

  if (topbarDate) {
    topbarDate.textContent = now.toLocaleString('es-MX', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit'
    });
  }

  if (lib1Date) lib1Date.value = formatRealtimeDateTime(now);
  if (orderDate) orderDate.value = formatRealtimeDateTime(now);
}

// ── INICIALIZACIÓN GLOBAL ────────────────────────────────
function init() {
  initSettings();
  loadUserInfo();
  updateRealtimeDates();
  window.setInterval(updateRealtimeDates, 1000);
  setupAlphanumericFolioInput();
  renderNotifications();
  document.getElementById('editPhoto').addEventListener('change', (event) => {
    const file = event.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = () => setPhotoPreview(reader.result);
      reader.readAsDataURL(file);
    } else {
      setPhotoPreview(getCurrentUser()?.photo);
    }
  });
  renderTables();
  renderKanban();
  renderCharts();
  seedInitialDynamicRows();

  if (typeof renderCriteria === 'function') {
    try {
      renderCriteria();
    } catch (error) {
      console.warn('No se pudieron renderizar los criterios durante la inicializacion.', error);
    }
  }

  bindFormPdfButtons();

  initReportFilters();
  renderPncTracking();
  renderMaterials();
  if (typeof initProveedores === 'function') initProveedores();
  if (typeof initChat === 'function') initChat();
  enhanceInteractiveNavigation();
  const pncSearchEl = document.getElementById('pnc-search');
  const pncStateEl = document.getElementById('pnc-state');
  const pncDispositionEl = document.getElementById('pnc-disposition');
  if (pncSearchEl) pncSearchEl.addEventListener('input', renderPncTracking);
  if (pncStateEl) pncStateEl.addEventListener('change', renderPncTracking);
  if (pncDispositionEl) pncDispositionEl.addEventListener('change', renderPncTracking);

  document.addEventListener('focusin', (event) => {
    const select = event.target.closest('.fs-animated select');
    if (select) {
      select.closest('.fs-animated')?.classList.add('open');
    }
  });

  document.addEventListener('focusout', (event) => {
    const select = event.target.closest('.fs-animated select');
    if (select) {
      select.closest('.fs-animated')?.classList.remove('open');
    }
  });

  document.addEventListener('pointerdown', (event) => {
    const wrapper = event.target.closest('.fs-animated');
    if (wrapper) wrapper.classList.add('open');
    document.querySelectorAll('.fs-animated.open').forEach((openWrapper) => {
      if (!openWrapper.contains(event.target)) openWrapper.classList.remove('open');
    });
  });

  document.addEventListener('change', (event) => {
    const select = event.target.closest('.fs-animated select');
    if (select) {
      select.closest('.fs-animated')?.classList.remove('open');
    }
  });

  const startupView = getStartupView();
  go(startupView);

  if (window.matchMedia('(max-width: 840px)').matches) {
    document.body.classList.add('sidebar-collapsed');
    document.getElementById('sidebarToggle')?.setAttribute('aria-expanded', 'false');
  }

  document.addEventListener('click', (event) => {
    const notifWrap = document.querySelector('.notif-wrap');
    if (notifWrap && !notifWrap.contains(event.target)) {
      closeNotifications();
    }
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') {
      closeNotifications();
    }

    const target = event.target;
    if (target instanceof HTMLElement && (target.matches('.nav[tabindex]') || target.matches('.flow-nav[tabindex]'))) {
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        target.click();
      }
    }
  });

  document.addEventListener('input', (event) => {
    const el = event.target;
    if (!(el instanceof HTMLElement)) return;
    if (!(el.matches('input, select, textarea'))) return;
    if (el.closest('#view-config')) return;
    if (el.hasAttribute('readonly')) return;
    setUnsavedChanges(true);
  });

  document.addEventListener('click', (event) => {
    const btn = event.target.closest('button');
    if (!btn) return;
    if (btn.textContent && btn.textContent.toLowerCase().includes('guardar')) {
      setUnsavedChanges(false);
    }
  });

  window.addEventListener('beforeunload', (event) => {
    if (!shouldConfirmNavigation()) return;
    event.preventDefault();
    event.returnValue = '';
  });
}

document.addEventListener('DOMContentLoaded', async () => {
  if (window.__viewsReady) {
    await window.__viewsReady;
  }
  init();
});

// ── CONFIGURACIÓN Y PREFERENCIAS ─────────────────────────
const LANG_MAP = {
  es: {
    dashboard:'Dashboard', materiales:'Materiales', registros:'Todos los Registros', seguimiento:'Seguimiento PNC', config:'Configuración',
    T_dashboard:'DASHBOARD', T_lib1:'LIB-1 · RECEPCIÓN DE MATERIAL',
    T_orden:'ORDEN DE FABRICACIÓN', T_lib2:'LIB-2 · SOLDADURA Y MÉTRICA',
    T_lib3:'LIB-3 · ENSAMBLE FINAL', T_materiales:'MATERIALES', T_registros:'REGISTROS', T_seguimiento:'SEGUIMIENTO PNC', T_config:'CONFIGURACIÓN'
  },
  en: {
    dashboard:'Dashboard', materiales:'Materials', registros:'All Records', seguimiento:'NCP Tracking', config:'Settings',
    T_dashboard:'DASHBOARD', T_lib1:'LIB-1 · MATERIAL RECEIVING',
    T_orden:'WORK ORDER', T_lib2:'LIB-2 · WELDING & METRICS',
    T_lib3:'LIB-3 · FINAL ASSEMBLY', T_materiales:'MATERIALS', T_registros:'RECORDS', T_seguimiento:'NCP TRACKING', T_config:'SETTINGS'
  }
};

function setTheme(t) {
  document.documentElement.setAttribute('data-theme', t);
  localStorage.setItem('apt-theme', t);
  document.querySelectorAll('[id^="btn-config-theme-"]').forEach(b => b.classList.remove('active'));
  const btn = document.getElementById('btn-config-theme-' + t);
  if (btn) btn.classList.add('active');
  const sidebarThemeLabel = document.getElementById('sidebarThemeLabel');
  if (sidebarThemeLabel) sidebarThemeLabel.textContent = t === 'dark' ? 'Dark' : 'Light';
}

function toggleSidebarTheme() {
  const currentTheme = document.documentElement.getAttribute('data-theme') || 'light';
  setTheme(currentTheme === 'dark' ? 'light' : 'dark');
}

function setLang(l) {
  document.documentElement.setAttribute('lang', l);
  localStorage.setItem('apt-lang', l);
  document.querySelectorAll('[id^="lang-"]').forEach(b => b.classList.remove('active'));
  const btn = document.getElementById('lang-' + l);
  if (btn) btn.classList.add('active');
  const cur = document.querySelector('.view.active')?.id?.replace('view-', '') || 'dashboard';
  const M = LANG_MAP[l] || LANG_MAP.es;
  const titleEl = document.getElementById('tb-title');
  if (titleEl) titleEl.textContent = M['T_' + cur] || cur.toUpperCase();
}

function initSettings() {
  const t = localStorage.getItem('apt-theme') || 'light';
  const l = localStorage.getItem('apt-lang') || 'es';
  const font = localStorage.getItem('apt-font-scale') || 'md';
  const confirmLeave = localStorage.getItem('apt-confirm-leave');
  const rememberView = localStorage.getItem('apt-remember-view');
  setTheme(t);
  setLang(l);
  setFontScale(font);
  setConfirmBeforeLeave(confirmLeave === null ? true : confirmLeave === 'true');
  setRememberLastView(rememberView === null ? true : rememberView === 'true');
}

let hasUnsavedChanges = false;

function setUnsavedChanges(value) {
  hasUnsavedChanges = Boolean(value);
}

function shouldConfirmNavigation() {
  const enabled = localStorage.getItem('apt-confirm-leave') !== 'false';
  return enabled && hasUnsavedChanges;
}

function setConfirmBeforeLeave(enabled) {
  localStorage.setItem('apt-confirm-leave', String(Boolean(enabled)));
  const chk = document.getElementById('cfg-confirm-leave');
  if (chk) chk.checked = Boolean(enabled);
}

function isRememberLastViewEnabled() {
  return localStorage.getItem('apt-remember-view') !== 'false';
}

function setRememberLastView(enabled) {
  localStorage.setItem('apt-remember-view', String(Boolean(enabled)));
  const chk = document.getElementById('cfg-remember-view');
  if (chk) chk.checked = Boolean(enabled);
}

function setFontScale(scale) {
  const safe = ['sm', 'md', 'lg'].includes(scale) ? scale : 'md';
  localStorage.setItem('apt-font-scale', safe);
  document.body.classList.remove('font-sm', 'font-md', 'font-lg');
  document.body.classList.add(`font-${safe}`);
  document.querySelectorAll('[id^="btn-config-font-"]').forEach((b) => b.classList.remove('active'));
  const btn = document.getElementById(`btn-config-font-${safe}`);
  if (btn) btn.classList.add('active');
}

function getStartupView() {
  // Siempre devuelve 'dashboard' como vista inicial
  return 'dashboard';
  // Código anterior (comentado):
  // if (!isRememberLastViewEnabled()) return 'dashboard';
  // const last = localStorage.getItem('apt-last-view') || 'dashboard';
  // const exists = document.getElementById('view-' + last);
  // return exists ? last : 'dashboard';
}

window.shouldConfirmNavigation = shouldConfirmNavigation;
window.isRememberLastViewEnabled = isRememberLastViewEnabled;

// ── UTILIDADES COMPARTIDAS ───────────────────────────────
function escHtml(value) {
  return String(value ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}
