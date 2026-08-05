// ──────────────────────────────────────────────────────────
// SCRIPT.JS
// Archivo legado del prototipo inicial. Se conserva como referencia.
// ──────────────────────────────────────────────────────────

// ── DATOS LOCALES LEGACY ─────────────────────────────────
const REGS = [
  // Lib-1 independiente
  { folio:'L1-031', orden:'—',  producto:'Tubo Cuadrado 40×40×2mm',  clave:'MAT-01', tipo:'ESTANDAR',    piezas:500,  etapa:'lib1',  fecha:'03/03/2026', flujo:'indep' },
  { folio:'L1-030', orden:'—',  producto:'Ángulo Estructural 2"',     clave:'MAT-02', tipo:'ESTANDAR',    piezas:200,  etapa:'lib1',  fecha:'01/03/2026', flujo:'indep' },
  // Flujo productivo
  { folio:'OF-510', orden:'510',producto:'Seguro de Escalera Marina', clave:'185',    tipo:'PRIORITARIO', piezas:616,  etapa:'lib2',  fecha:'01/03/2026', flujo:'prod' },
  { folio:'OF-508', orden:'508',producto:'Travesaño Andamio 1.5m',    clave:'120',    tipo:'ESTANDAR',    piezas:300,  etapa:'lib2',  fecha:'28/02/2026', flujo:'prod' },
  { folio:'OF-505', orden:'505',producto:'Diagonal Cruz Estándar',    clave:'077',    tipo:'ESTANDAR',    piezas:200,  etapa:'lib3',  fecha:'26/02/2026', flujo:'prod' },
  { folio:'OF-503', orden:'503',producto:'Rodapié 3m APT',            clave:'203',    tipo:'PRIORITARIO', piezas:150,  etapa:'orden', fecha:'24/02/2026', flujo:'prod' },
];

const ET = {
  lib1:  { label:'Lib-1 · Recepción', dot:'d-l1',  next:null    },
  orden: { label:'Orden de Fabricación', dot:'d-ord', next:'lib2'  },
  lib2:  { label:'Lib-2 · Soldadura',   dot:'d-l2',  next:'lib3'  },
  lib3:  { label:'Lib-3 · Ensamble',    dot:'d-l3',  next:null    },
};

const C_SOLD  = ['Soldadura presenta apariencia uniforme conforme al tipo de cordón','Escoria expuesta','Cordón de soldadura con grietas','La fusión de la soldadura es completa','Imperfección en el cordón de la soldadura'];
const C_MET   = ['Cumple con medidas y especificaciones de acuerdo al plano','Cumple con las tolerancias dentro de parámetros','Abertura correcta','La forma uniforme del producto es la adecuada'];
const C_RECUB = ['Uniformidad del recubrimiento adecuada','Espesor de capa de zinc correcto','Sin excesos de zinc acumulado','No presenta imperfecciones como manchas de óxido, grumo y corrosión','El recubrimiento es completo'];
const C_ENS   = ['Los coples se encuentran correctamente posicionados y alineados','Cuña sin deformación y correctamente armada','Cabezales adecuadamente armados y atornillados','Tornillería completa y correctamente ajustada'];

// ── NAVEGACIÓN LEGACY ────────────────────────────────────
function go(id) {
  document.querySelectorAll('.view').forEach(v => v.classList.remove('active'));
  document.querySelectorAll('.nav, .flow-nav').forEach(n => n.classList.remove('active'));
  document.getElementById('view-' + id).classList.add('active');

  const T = { dashboard:'DASHBOARD', lib1:'LIB-1 · RECEPCIÓN DE MATERIAL', orden:'ORDEN DE FABRICACIÓN', lib2:'LIB-2 · SOLDADURA Y MÉTRICA', lib3:'LIB-3 · ENSAMBLE FINAL', registros:'REGISTROS' };
  document.getElementById('tb-title').textContent = T[id] || id.toUpperCase();

  // nav highlight
  document.querySelectorAll('.nav').forEach(n => {
    const t = n.textContent.toLowerCase();
    if ((id==='dashboard'&&t.includes('dashboard'))||(id==='lib1'&&t.includes('lib-1'))||(id==='registros'&&t.includes('registros')))
      n.classList.add('active');
  });
  document.querySelectorAll('.flow-nav').forEach(n => {
    const t = n.textContent.toLowerCase();
    if ((id==='orden'&&t.includes('orden'))||(id==='lib2'&&t.includes('lib-2'))||(id==='lib3'&&t.includes('lib-3')))
      n.classList.add('active');
  });
}

// ── TABLAS LEGACY ────────────────────────────────────────
function rowHtml(r, full=false) {
  const e = ET[r.etapa];
  const tp = r.tipo==='PRIORITARIO' ? `<span class="badge b-pri">⚡ ${r.tipo}</span>` : `<span class="badge b-est">${r.tipo}</span>`;
  const et = `<span class="stag"><span class="sdot ${e.dot}"></span>${e.label}</span>`;
  const nextBtn = e.next ? `<button class="abt go" onclick="go('${e.next}')">→ Continuar</button>` : '';

  if (!full) return `<tr>
    <td><span class="onum">${r.folio}</span></td>
    <td>${r.producto}</td>
    <td>${tp}</td>
    <td>${r.piezas.toLocaleString()} pzas</td>
    <td>${et}</td>
    <td style="font-size:12px;color:var(--g600);font-weight:bold">${r.fecha}</td>
    <td><button class="abt" onclick='openModal(${JSON.stringify(r)})'>Ver</button><button class="abt red">PDF</button>${nextBtn}</td>
  </tr>`;

  return `<tr>
    <td><span class="onum">${r.folio}</span><br><span style="font-size:10.5px;color:var(--g400)">${r.orden!=='—'?'Ord.#'+r.orden:''}</span></td>
    <td>${r.producto}</td>
    <td><span class="onum">${r.clave}</span></td>
    <td>${tp}</td>
    <td>${r.piezas.toLocaleString()}</td>
    <td>${et}</td>
    <td style="font-size:12px;color:var(--g600);font-weight:bold">${r.fecha}</td>
    <td><button class="abt" onclick='openModal(${JSON.stringify(r)})'>Ver</button><button class="abt red">PDF</button>${nextBtn}</td>
  </tr>`;
}

function renderTables() {
  document.getElementById('dash-tbody').innerHTML = REGS.map(r => rowHtml(r)).join('');
  document.getElementById('reg-tbody').innerHTML  = REGS.map(r => rowHtml(r, true)).join('');
}

// ── CRITERIA ──
function renderCrit(id, lista, opts) {
  const el = document.getElementById(id); if (!el) return;
  el.innerHTML = lista.map((c,i) => `<div class="cr-row"><div class="cr-txt">${c}</div><div class="segs">${opts.map((o,j)=>`<button class="seg${i===0&&j===0?' asi':''}" onclick="pickSeg(this,'${o.toLowerCase()}')">${o}</button>`).join('')}</div></div>`).join('');
}
function pickSeg(btn, val) {
  btn.closest('.segs').querySelectorAll('.seg').forEach(b => b.className='seg');
  const m = { si:'asi',no:'ano','n/a':'ana',reparar:'arep',reutilizar:'areu',rechazar:'arec' };
  btn.classList.add(m[val]||'asi');
}

// ── PARTIDAS ──
let pC = 0;
function addPartida() {
  const id = ++pC; const d = document.createElement('div'); d.className='pt-row'; d.id='pt-'+id;
  d.innerHTML=`<span class="pt-num">${id}</span><input type="text" placeholder="Ej. Tubo cuadrado 40×40×2mm"><input type="number" placeholder="500"><input type="number" placeholder="32"><input type="text" placeholder="Sin observaciones"><input type="text" placeholder="FAC-001"><div class="pt-chk"><input type="checkbox" title="Liberado"></div><button class="del-btn" onclick="document.getElementById('pt-${id}').remove()">✕</button>`;
  document.getElementById('partidas-list').appendChild(d);
}

// ── COMPONENTES ──
let cC = 0;
function addComp() {
  const id = ++cC; const d = document.createElement('div'); d.className='ct-row'; d.id='ct-'+id;
  d.innerHTML=`<input type="text" placeholder="Perfil / Material"><input type="text" placeholder="1978 mm"><input type="number" placeholder="3"><input type="number" placeholder="100"><button class="del-btn" onclick="document.getElementById('ct-${id}').remove()">✕</button>`;
  document.getElementById('comp-list').appendChild(d);
}

// ── MODAL ──
function openModal(r) {
  const e = ET[r.etapa];
  document.getElementById('m-title').textContent = `${r.folio}`;
  document.getElementById('m-body').innerHTML = `
    <div class="mi2"><div class="mi2-lbl">Folio</div><div class="mi2-val mono">${r.folio}</div></div>
    <div class="mi2"><div class="mi2-lbl">Orden</div><div class="mi2-val mono">${r.orden}</div></div>
    <div class="mi2"><div class="mi2-lbl">Clave</div><div class="mi2-val mono">${r.clave}</div></div>
    <div class="mi2"><div class="mi2-lbl">Tipo</div><div class="mi2-val">${r.tipo}</div></div>
    <div class="mi2"><div class="mi2-lbl">Piezas</div><div class="mi2-val">${r.piezas.toLocaleString()}</div></div>
    <div class="mi2"><div class="mi2-lbl">Etapa actual</div><div class="mi2-val">${e.label}</div></div>
    <div class="mi2"><div class="mi2-lbl">Fecha</div><div class="mi2-val mono">${r.fecha}</div></div>
    <div class="mi2"><div class="mi2-lbl">Siguiente</div><div class="mi2-val">${e.next ? ET[e.next].label : r.flujo==='indep' ? '— Independiente' : '✓ Completo'}</div></div>`;
  const cta = document.getElementById('m-cta');
  if (e.next) { cta.textContent=`Ir a ${ET[e.next].label} →`; cta.onclick=()=>{document.getElementById('modal').classList.remove('open');go(e.next);}; }
  else { cta.textContent = r.flujo==='indep' ? '← Registros' : '✓ Proceso Completo'; cta.onclick=null; }
  document.getElementById('modal').classList.add('open');
}
function closeModal(e) { if(e.target===document.getElementById('modal')) document.getElementById('modal').classList.remove('open'); }

// ── CHARTS ──
function initCharts() {
  const MONTHS = ['Ago','Sep','Oct','Nov','Dic','Ene','Feb','Mar'];
  const font = "'DM Sans', sans-serif";

  Chart.defaults.font.family = font;
  Chart.defaults.color = '#8fa3b8';

  // Paleta APT
  const C = {
    navy:   '#0d1b2a', navyA: 'rgba(13,27,42,0.85)',
    red:    '#c8102e', redA:  'rgba(200,16,46,0.15)',
    green:  '#00b87c', greenA:'rgba(0,184,124,0.15)',
    amber:  '#f59e0b', amberA:'rgba(245,158,11,0.15)',
    purple: '#6366f1', purpleA:'rgba(99,102,241,0.15)',
    blue:   '#3b82f6', g200:  '#e2e8ef',
  };

  const gridOpts = {
    color: '#e2e8ef',
    drawBorder: false,
  };

  // ── 1. Barras + Línea: Órdenes y piezas por mes ──
  new Chart(document.getElementById('chart-ordenes'), {
    data: {
      labels: MONTHS,
      datasets: [
        {
          type: 'bar',
          label: 'Piezas Fabricadas',
          data: [1200, 980, 1450, 1100, 1600, 1320, 900, 1480],
          backgroundColor: 'rgba(13,27,42,0.75)',
          borderRadius: 4,
          yAxisID: 'y',
        },
        {
          type: 'line',
          label: 'N° Órdenes',
          data: [42, 38, 55, 44, 60, 51, 35, 58],
          borderColor: C.amber,
          backgroundColor: C.amberA,
          borderWidth: 2.5,
          pointBackgroundColor: C.amber,
          pointRadius: 4,
          tension: 0.4,
          fill: false,
          yAxisID: 'y2',
        },
      ],
    },
    options: {
      responsive: true,
      interaction: { mode: 'index', intersect: false },
      plugins: {
        legend: { position: 'top', labels: { boxWidth: 10, padding: 14, font: { size: 11 } } },
      },
      scales: {
        y:  { grid: gridOpts, ticks: { font: { size: 10 } }, position: 'left' },
        y2: { grid: { display: false }, ticks: { font: { size: 10 } }, position: 'right' },
        x:  { grid: { display: false }, ticks: { font: { size: 10 } } },
      },
    },
  });

  // ── 2. Dona: Distribución por etapa ──
  new Chart(document.getElementById('chart-etapas'), {
    type: 'doughnut',
    data: {
      labels: ['Lib-1 Recepción', 'Orden Fab.', 'Lib-2 Sold.', 'Lib-3 Ens.'],
      datasets: [{
        data: [3, 5, 2, 1],
        backgroundColor: [C.amber, C.navy, C.purple, C.green],
        borderWidth: 2,
        borderColor: '#fff',
        hoverOffset: 6,
      }],
    },
    options: {
      responsive: true,
      cutout: '62%',
      plugins: {
        legend: { position: 'bottom', labels: { boxWidth: 10, padding: 10, font: { size: 10 } } },
      },
    },
  });

  // ── 3. Dona: Tipo de orden ──
  new Chart(document.getElementById('chart-tipo'), {
    type: 'doughnut',
    data: {
      labels: ['Estándar', 'Prioritario'],
      datasets: [{
        data: [62, 38],
        backgroundColor: [C.navy, C.red],
        borderWidth: 2,
        borderColor: '#fff',
        hoverOffset: 6,
      }],
    },
    options: {
      responsive: true,
      cutout: '62%',
      plugins: {
        legend: { position: 'bottom', labels: { boxWidth: 10, padding: 10, font: { size: 10 } } },
      },
    },
  });

  // ── 4. Barras apiladas: % aprobados vs observaciones ──
  new Chart(document.getElementById('chart-aprobados'), {
    type: 'bar',
    data: {
      labels: MONTHS,
      datasets: [
        {
          label: 'Aprobado',
          data: [92, 88, 95, 90, 97, 93, 85, 94],
          backgroundColor: C.green,
          borderRadius: 3,
          stack: 'a',
        },
        {
          label: 'Con Observación',
          data: [8, 12, 5, 10, 3, 7, 15, 6],
          backgroundColor: C.red,
          borderRadius: 3,
          stack: 'a',
        },
      ],
    },
    options: {
      responsive: true,
      scales: {
        x: { stacked: true, grid: { display: false }, ticks: { font: { size: 10 } } },
        y: { stacked: true, grid: gridOpts, ticks: { font: { size: 10 }, callback: v => v + '%' }, max: 100 },
      },
      plugins: {
        legend: { position: 'top', labels: { boxWidth: 10, padding: 12, font: { size: 11 } } },
        tooltip: { callbacks: { label: ctx => ` ${ctx.dataset.label}: ${ctx.raw}%` } },
      },
    },
  });

  // ── 5. Línea: Tendencia piezas fabricadas ──
  new Chart(document.getElementById('chart-piezas'), {
    type: 'line',
    data: {
      labels: MONTHS,
      datasets: [{
        label: 'Piezas',
        data: [1200, 980, 1450, 1100, 1600, 1320, 900, 1480],
        borderColor: C.purple,
        backgroundColor: C.purpleA,
        borderWidth: 2.5,
        pointBackgroundColor: C.purple,
        pointRadius: 4,
        tension: 0.4,
        fill: true,
      }],
    },
    options: {
      responsive: true,
      plugins: {
        legend: { display: false },
      },
      scales: {
        x: { grid: { display: false }, ticks: { font: { size: 10 } } },
        y: { grid: gridOpts, ticks: { font: { size: 10 } } },
      },
    },
  });

  // ── 6. Dona: Materiales recibidos por tipo ──
  new Chart(document.getElementById('chart-materiales'), {
    type: 'doughnut',
    data: {
      labels: ['Tubo Cuadrado', 'Ángulo Est.', 'Lámina', 'Placa', 'Otros'],
      datasets: [{
        data: [35, 22, 18, 14, 11],
        backgroundColor: [C.navy, C.purple, C.amber, C.green, C.blue],
        borderWidth: 2,
        borderColor: '#fff',
        hoverOffset: 6,
      }],
    },
    options: {
      responsive: true,
      cutout: '55%',
      plugins: {
        legend: { position: 'bottom', labels: { boxWidth: 10, padding: 8, font: { size: 10 } } },
      },
    },
  });
}

// ── KANBAN ──
const KB_ORDERS = [
  { id:'OF-510', producto:'Seguro de Escalera Marina', clave:'185', tipo:'PRIORITARIO', piezas:616,  col:'lib2',  fecha:'01/03', progress:45  },
  { id:'OF-508', producto:'Travesaño Andamio 1.5m',    clave:'120', tipo:'ESTANDAR',    piezas:300,  col:'lib2',  fecha:'28/02', progress:60  },
  { id:'OF-505', producto:'Diagonal Cruz Estándar',    clave:'077', tipo:'ESTANDAR',    piezas:200,  col:'lib3',  fecha:'26/02', progress:80  },
  { id:'OF-503', producto:'Rodapié 3m APT',            clave:'203', tipo:'PRIORITARIO', piezas:150,  col:'orden', fecha:'24/02', progress:15  },
  { id:'OF-499', producto:'Cabezal Ajustable APT',     clave:'055', tipo:'ESTANDAR',    piezas:500,  col:'orden', fecha:'22/02', progress:10  },
  { id:'OF-495', producto:'Plataforma Andamio 1.8m',   clave:'311', tipo:'PRIORITARIO', piezas:80,   col:'done',  fecha:'20/02', progress:100 },
  { id:'OF-490', producto:'Marco Frontal Estándar',    clave:'402', tipo:'ESTANDAR',    piezas:420,  col:'done',  fecha:'18/02', progress:100 },
];

let dragId = null;

function makeCard(o) {
  const bc = o.tipo==='PRIORITARIO'?'pri':'est';
  const bt = o.tipo==='PRIORITARIO'?'⚡ PRIOR.':'ESTÁNDAR';
  const colClass = o.col;
  return `<div class="kb-card" id="kbc-${o.id}" draggable="true"
    ondragstart="onDragStart(event,'${o.id}')"
    ondragend="onDragEnd(event)">
    <div class="kb-card-top">
      <span class="kb-card-num">${o.id}</span>
      <span class="kb-card-badge ${bc}">${bt}</span>
    </div>
    <div class="kb-card-name">${o.producto}</div>
    <div class="kb-card-meta">
      <span class="kb-card-pzas">${o.piezas.toLocaleString()} pzas</span>
      <span class="kb-card-date">${o.fecha}</span>
    </div>
    <div class="kb-card-bar"><div class="kb-card-fill" style="width:${o.progress}%"></div></div>
  </div>`;
}

function renderKanban() {
  ['orden','lib2','lib3','done'].forEach(col => {
    const el  = document.getElementById('col-' + col);
    const cnt = document.getElementById('cnt-' + col);
    const list = KB_ORDERS.filter(o => o.col === col);
    if (cnt) cnt.textContent = list.length;
    if (!el) return;
    if (list.length === 0) {
      el.innerHTML = `<div class="kb-empty"><div class="kb-empty-ico">📭</div>Sin órdenes aquí</div>`;
    } else {
      el.innerHTML = list.map(makeCard).join('');
    }
  });
}

function onDragStart(e, id) {
  dragId = id;
  setTimeout(() => document.getElementById('kbc-' + id)?.classList.add('dragging'), 0);
  e.dataTransfer.effectAllowed = 'move';
}
function onDragEnd() {
  document.querySelectorAll('.kb-card').forEach(c => c.classList.remove('dragging'));
  document.querySelectorAll('.kb-body').forEach(b => b.classList.remove('drag-over'));
}
function onDragOver(e) {
  e.preventDefault();
  e.dataTransfer.dropEffect = 'move';
  e.currentTarget.querySelector('.kb-body')?.classList.add('drag-over');
}
function onDrop(e, newCol) {
  e.preventDefault();
  document.querySelectorAll('.kb-body').forEach(b => b.classList.remove('drag-over'));
  if (!dragId) return;
  const o = KB_ORDERS.find(x => x.id === dragId);
  if (o) {
    o.col = newCol;
    const prog = { orden:15, lib2:45, lib3:75, done:100 };
    o.progress = prog[newCol] ?? o.progress;
  }
  dragId = null;
  renderKanban();
}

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
  const l1Date = document.getElementById('l1-fecha');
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

  if (l1Date) l1Date.value = formatRealtimeDateTime(now);
  if (orderDate) orderDate.value = formatRealtimeDateTime(now);
}

function setupAlphanumericFolio() {
  const folioInput = document.getElementById('l1-folio');
  if (!folioInput) return;

  folioInput.setAttribute('autocomplete', 'off');
  folioInput.setAttribute('inputmode', 'text');
  folioInput.setAttribute('maxlength', '20');
  folioInput.setAttribute('title', 'Solo letras y numeros');

  folioInput.addEventListener('input', () => {
    const sanitizedValue = folioInput.value
      .toUpperCase()
      .replace(/[^A-Z0-9]/g, '');

    if (folioInput.value !== sanitizedValue) {
      folioInput.value = sanitizedValue;
    }
  });
}

document.addEventListener('DOMContentLoaded', () => {
  updateRealtimeDates();
  setupAlphanumericFolio();
  window.setInterval(updateRealtimeDates, 1000);
  renderTables();
  initCharts();
  renderKanban();
  renderCrit('c-sold',  C_SOLD,  ['SI','NO','N/A','REPARAR','REUTILIZAR']);
  renderCrit('c-met',   C_MET,   ['SI','NO','N/A','REPARAR','REUTILIZAR']);
  renderCrit('c-recub', C_RECUB, ['SI','NO','N/A','REPARAR','P-N-C']);
  renderCrit('c-ens',   C_ENS,   ['SI','NO','N/A','REPARAR','P-N-C']);
  addPartida(); addPartida();
  addComp(); addComp();
});