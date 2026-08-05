// ──────────────────────────────────────────────────────────
// SAVE.JS
// Funciones para guardar datos en el sistema APT
// ──────────────────────────────────────────────────────────

// ── GUARDADO DE LIBERACIÓN 1 ──────────────────────────────
function saveLib1() {
  // Primero validar
  if (!validateLib1BeforeSave()) {
    return false;
  }

  try {
    // Recopilar datos del formulario
    const folio = document.getElementById('l1-folio').value.trim();
    const reviewer = document.getElementById('l1-reviewer').value.trim();
    const role = document.getElementById('l1-role').value.trim();
    const disposition = document.getElementById('l1-final-disposition').value;
    const noConformanceNote = document.getElementById('l1-nc-note').value.trim();

    // Recopilar partidas
    const partidas = [];
    const partidaRows = document.querySelectorAll('#partidas-list .pt-row');
    partidaRows.forEach(row => {
      const inputs = row.querySelectorAll('input:not([type="checkbox"])');
      const material = inputs[0]?.value.trim() || '';
      const totalPzas = parseInt(inputs[1]?.value.trim()) || 0;
      const pzasMuestreo = parseInt(inputs[2]?.value.trim()) || 0;
      const observaciones = inputs[3]?.value.trim() || '';
      const factura = inputs[4]?.value.trim() || '';

      if (material && totalPzas > 0) {
        partidas.push({
          material,
          totalPzas,
          pzasMuestreo,
          observaciones,
          factura
        });
      }
    });

    // Recopilar criterios evaluados
    const criteriaResult = getLib1CriteriaResult();

    // Crear objeto de liberación
    const liberacionData = {
      folio,
      reviewer,
      role,
      disposition,
      noConformanceNote,
      partidas,
      criteria: criteriaResult,
      fechaLiberacion: new Date().toLocaleDateString('es-ES'),
      timestamp: new Date().toISOString()
    };

    // Buscar si ya existe un registro con este folio
    const existingIndex = REGS.findIndex(r => r.folio === folio);

    if (existingIndex !== -1) {
      // Actualizar registro existente
      const registro = REGS[existingIndex];
      registro.etapa = disposition === 'aceptado' ? 'orden' : 'lib1';
      registro.fecha = new Date().toLocaleDateString('es-ES');

      // Agregar información de liberación al registro
      registro.liberacion1 = liberacionData;

      updateRegistro(folio, registro);
    } else {
      // Crear nuevo registro
      const nuevoRegistro = {
        folio,
        orden: '—', // Lib-1 independiente
        producto: partidas.length > 0 ? partidas[0].material : 'Material sin especificar',
        clave: `MAT-${folio.split('-')[1] || 'XXX'}`,
        tipo: 'ESTANDAR',
        piezas: partidas.reduce((sum, p) => sum + p.totalPzas, 0),
        etapa: disposition === 'aceptado' ? 'orden' : 'lib1',
        fecha: new Date().toLocaleDateString('es-ES'),
        flujo: 'indep',
        liberacion1: liberacionData
      };

      addRegistro(nuevoRegistro);
    }

    // Actualizar vistas que dependen de los datos
    if (typeof updateDashboard === 'function') updateDashboard();
    if (typeof updateRegistrosTable === 'function') updateRegistrosTable();
    if (typeof updateKanban === 'function') updateKanban();

    showAlert('Liberación 1 guardada correctamente', 'success');
    animateSuccessfulSaveButton({ target: document.getElementById('btn-lib1-save') });

    // Limpiar formulario después de guardar
    setTimeout(() => {
      clearLib1Form();
    }, 1500);

    return true;

  } catch (error) {
    console.error('Error al guardar Liberación 1:', error);
    showAlert('Error al guardar los datos. Intente nuevamente.', 'error');
    return false;
  }
}

// ── GUARDADO DE ÓRDENES DE FABRICACIÓN ────────────────────
function saveOrden() {
  try {
    // Recopilar datos del formulario
    const ordenNum = document.getElementById('o-num').value.trim();
    const tipoOrden = document.querySelector('#view-orden select').value;
    const fecha = document.getElementById('o-fecha').value;
    const producto = document.querySelector('#view-orden input[placeholder*="Seguro"]').value.trim();
    const clave = document.querySelector('#view-orden input[placeholder="179"]').value.trim();
    const piezas = parseInt(document.querySelector('#view-orden input[placeholder="300"]').value) || 0;
    const observaciones = document.querySelector('#view-orden textarea').value.trim();

    // Validaciones básicas
    if (!ordenNum) {
      showAlert('El número de orden es obligatorio', 'error');
      return false;
    }

    if (!producto) {
      showAlert('El nombre del producto es obligatorio', 'error');
      return false;
    }

    if (!clave) {
      showAlert('La clave del producto es obligatoria', 'error');
      return false;
    }

    if (piezas <= 0) {
      showAlert('El número de piezas debe ser mayor a 0', 'error');
      return false;
    }

    // Recopilar componentes
    const componentes = [];
    const compRows = document.querySelectorAll('#comp-list .comp-row');
    compRows.forEach(row => {
      const inputs = row.querySelectorAll('input');
      const material = inputs[0]?.value.trim() || '';
      const dimensiones = inputs[1]?.value.trim() || '';
      const pzasTira = parseInt(inputs[2]?.value.trim()) || 0;
      const tiras = parseInt(inputs[3]?.value.trim()) || 0;

      if (material && dimensiones && pzasTira > 0 && tiras > 0) {
        componentes.push({
          material,
          dimensiones,
          pzasTira,
          tiras,
          totalPiezas: pzasTira * tiras
        });
      }
    });

    // Crear folio para la orden
    const folio = `OF-${ordenNum}`;

    // Verificar si ya existe
    const existingIndex = REGS.findIndex(r => r.folio === folio);

    if (existingIndex !== -1) {
      // Actualizar orden existente
      const registro = REGS[existingIndex];
      registro.producto = producto;
      registro.clave = clave;
      registro.piezas = piezas;
      registro.tipo = tipoOrden;
      registro.fecha = fecha;

      // Agregar información de orden
      registro.ordenFabricacion = {
        componentes,
        observaciones,
        fechaElaboracion: new Date().toISOString()
      };

      updateRegistro(folio, registro);
    } else {
      // Crear nueva orden
      const nuevaOrden = {
        folio,
        orden: ordenNum,
        producto,
        clave,
        tipo: tipoOrden,
        piezas,
        etapa: 'orden',
        fecha,
        flujo: 'prod',
        ordenFabricacion: {
          componentes,
          observaciones,
          fechaElaboracion: new Date().toISOString()
        }
      };

      addRegistro(nuevaOrden);
    }

    // Actualizar vistas
    if (typeof updateDashboard === 'function') updateDashboard();
    if (typeof updateRegistrosTable === 'function') updateRegistrosTable();
    if (typeof updateKanban === 'function') updateKanban();

    showAlert('Orden de fabricación guardada correctamente', 'success');

    // Limpiar formulario después de guardar
    setTimeout(() => {
      clearOrdenForm();
    }, 1500);

    return true;

  } catch (error) {
    console.error('Error al guardar orden:', error);
    showAlert('Error al guardar la orden. Intente nuevamente.', 'error');
    return false;
  }
}

function getViewCriteriaResults(viewId) {
  const view = document.getElementById(`view-${viewId}`);
  if (!view) return [];

  return Array.from(view.querySelectorAll('.cr-row')).map((row) => {
    const label = row.querySelector('.cr-txt')?.textContent.trim() || '';
    const selected = row.querySelector('.seg.asi, .seg.ano, .seg.ana, .seg.arep, .seg.arec');
    return {
      criteria: label,
      selection: selected ? selected.textContent.trim() : 'No respondido'
    };
  });
}

function saveLib2() {
  const view = document.getElementById('view-lib2');
  if (!view) return false;

  const selects = view.querySelectorAll('select');
  const ordenNum = selects[0]?.value?.trim() || '';
  const nivel = selects[1]?.value?.trim() || '';
  const folio = view.querySelector('input[readonly]')?.value.trim() || '';
  const totalFabricadas = parseInt(view.querySelector('input[placeholder="300"]')?.value || '0', 10) || 0;
  const pzasMuestreo = parseInt(view.querySelector('input[placeholder="26"]')?.value || '0', 10) || 0;
  const observaciones = view.querySelector('textarea')?.value.trim() || '';
  const aprobado = Boolean(view.querySelector('.vbar input[type="checkbox"]')?.checked);

  if (!ordenNum) {
    showAlert('Selecciona la orden de fabricación antes de guardar.', 'error');
    return false;
  }

  const registro = REGS.find((r) => r.orden === ordenNum);
  if (!registro) {
    showAlert('No se encontró la orden seleccionada para guardar Lib-2.', 'error');
    return false;
  }

  const lib2Data = {
    folio,
    totalFabricadas,
    pzasMuestreo,
    nivelInspeccion: nivel,
    observaciones,
    aprobado,
    firmas: Array.from(view.querySelectorAll('.fc-body .fg input[type="text"]')).map(input => input.value.trim()),
    instrumentos: Array.from(view.querySelectorAll('.fc-body .fg input[type="checkbox"]')).map(input => ({
      label: input.closest('label')?.textContent.trim() || '',
      checked: input.checked
    })),
    criteria: getViewCriteriaResults('lib2'),
    fechaGuardado: new Date().toLocaleDateString('es-ES'),
    timestamp: new Date().toISOString()
  };

  updateRegistro(registro.folio, {
    etapa: aprobado ? 'lib3' : 'lib2',
    fecha: new Date().toLocaleDateString('es-ES'),
    lib2: lib2Data
  });

  if (typeof updateDashboard === 'function') updateDashboard();
  if (typeof updateRegistrosTable === 'function') updateRegistrosTable();
  if (typeof updateKanban === 'function') updateKanban();

  showAlert('Liberación 2 guardada correctamente', 'success');
  animateSuccessfulSaveButton({ target: document.getElementById('btn-lib2-save') });
  return true;
}

function saveLib3() {
  const view = document.getElementById('view-lib3');
  if (!view) return false;

  const ordenNum = view.querySelector('select')?.value?.trim() || '';
  const folio = view.querySelector('input[readonly]')?.value.trim() || '';
  const producto = view.querySelector('input[placeholder="Seguro de Escalera Marina"]')?.value.trim() || '';
  const clave = view.querySelector('input[placeholder="185"]')?.value.trim() || '';
  const totalFabricar = parseInt(view.querySelector('input[placeholder="500"]')?.value || '0', 10) || 0;
  const totalFabricadas = parseInt(view.querySelector('input[placeholder="616"]')?.value || '0', 10) || 0;
  const pzasMuestreo = parseInt(view.querySelector('input[placeholder="32"]')?.value || '0', 10) || 0;
  const nivelInspeccion = view.querySelector('select')?.value.trim() || '';
  const observaciones = view.querySelector('textarea')?.value.trim() || '';
  const firmas = Array.from(view.querySelectorAll('.fc-body .fg input[type="text"]')).map(input => input.value.trim());
  const instrumentos = Array.from(view.querySelectorAll('.fc-body .fg input[type="checkbox"]')).map(input => ({
    label: input.closest('label')?.textContent.trim() || '',
    checked: input.checked
  }));

  if (!ordenNum) {
    showAlert('Selecciona la orden de fabricación antes de guardar.', 'error');
    return false;
  }

  const registro = REGS.find((r) => r.orden === ordenNum);
  if (!registro) {
    showAlert('No se encontró la orden seleccionada para guardar Lib-3.', 'error');
    return false;
  }

  const lib3Data = {
    folio,
    producto,
    clave,
    totalFabricar,
    totalFabricadas,
    pzasMuestreo,
    nivelInspeccion,
    observaciones,
    firmas,
    instrumentos,
    criteria: getViewCriteriaResults('lib3'),
    fechaGuardado: new Date().toLocaleDateString('es-ES'),
    timestamp: new Date().toISOString()
  };

  updateRegistro(registro.folio, {
    etapa: 'done',
    fecha: new Date().toLocaleDateString('es-ES'),
    lib3: lib3Data
  });

  if (typeof updateDashboard === 'function') updateDashboard();
  if (typeof updateRegistrosTable === 'function') updateRegistrosTable();
  if (typeof updateKanban === 'function') updateKanban();

  showAlert('Liberación 3 guardada correctamente', 'success');
  animateSuccessfulSaveButton({ target: document.getElementById('btn-lib3-save') });
  return true;
}

// ── FUNCIONES DE LIMPIEZA ────────────────────────────────
function clearLib1Form() {
  document.getElementById('l1-folio').value = '';
  document.getElementById('l1-reviewer').value = '';
  document.getElementById('l1-role').value = '';
  document.getElementById('l1-final-disposition').value = '';
  document.getElementById('l1-nc-note').value = '';

  // Limpiar partidas
  const partidasList = document.getElementById('partidas-list');
  if (partidasList) {
    const rows = partidasList.querySelectorAll('.pt-row');
    rows.forEach(row => row.remove());
    // Agregar filas vacías por defecto
    addPartida();
    addPartida();
  }

  // Limpiar criterios
  const criteriaRows = document.querySelectorAll('.criteria-row');
  criteriaRows.forEach(row => {
    const radios = row.querySelectorAll('input[type="radio"]');
    radios.forEach(radio => radio.checked = false);
  });

  // Limpiar validaciones
  clearLib1ValidationState();
}

function clearOrdenForm() {
  document.getElementById('o-num').value = '';
  document.querySelector('#view-orden select').value = 'ESTANDAR';
  document.getElementById('o-fecha').value = '';
  document.querySelector('#view-orden input[placeholder*="Seguro"]').value = '';
  document.querySelector('#view-orden input[placeholder="179"]').value = '';
  document.querySelector('#view-orden input[placeholder="300"]').value = '';
  document.querySelector('#view-orden textarea').value = '';

  // Limpiar componentes
  const compList = document.getElementById('comp-list');
  if (compList) {
    compList.innerHTML = '';
    // Agregar componentes por defecto
    addComp();
    addComp();
  }
}

// ── FUNCIONES DE IMPORTACIÓN/EXPORTACIÓN PARA USUARIO ────
function exportDataToFile() {
  const data = exportData();
  const blob = new Blob([data], { type: 'application/json' });
  const url = URL.createObjectURL(blob);

  const a = document.createElement('a');
  a.href = url;
  a.download = `apt-backup-${new Date().toISOString().split('T')[0]}.json`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);

  showAlert('Datos exportados correctamente', 'success');
}

function importDataFromFile() {
  const input = document.createElement('input');
  input.type = 'file';
  input.accept = '.json';

  input.onchange = function(e) {
    const file = e.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = function(e) {
      const result = importData(e.target.result);
      if (result.success) {
        // Recargar vistas con los nuevos datos
        if (typeof updateDashboard === 'function') updateDashboard();
        if (typeof updateRegistrosTable === 'function') updateRegistrosTable();
        if (typeof updateKanban === 'function') updateKanban();

        showAlert(result.message, 'success');
      } else {
        showAlert(result.message, 'error');
      }
    };
    reader.readAsText(file);
  };

  input.click();
}

function resetDataToSeed() {
  if (confirm('¿Está seguro de que desea restaurar los datos a los valores iniciales? Se perderán todos los datos actuales.')) {
    const result = resetToSeedData();

    // Recargar vistas
    if (typeof updateDashboard === 'function') updateDashboard();
    if (typeof updateRegistrosTable === 'function') updateRegistrosTable();
    if (typeof updateKanban === 'function') updateKanban();

    showAlert(result.message, 'success');
  }
}

// ── FUNCIÓN PARA ACTUALIZAR INFORMACIÓN DE DATOS ───────
function updateDataInfo() {
  const registrosCount = REGS.length;
  const ordenesCount = REGS.filter(r => r.flujo === 'prod').length;
  const pncCount = PNC_TRACKING.length;

  document.getElementById('data-info-registros').textContent = registrosCount;
  document.getElementById('data-info-ordenes').textContent = ordenesCount;
  document.getElementById('data-info-pnc').textContent = pncCount;

  showAlert('Información actualizada', 'success');
}

let orderTrackingFiltersBound = false;

function getOrderTrackingFilters() {
  return {
    q: document.getElementById('ot-search')?.value.trim().toLowerCase() || '',
    stage: document.getElementById('ot-stage-filter')?.value || ''
  };
}

function filterOrderTrackingRows() {
  const { q, stage } = getOrderTrackingFilters();
  return REGS.filter((reg) => {
    if (reg.flujo !== 'prod') return false;
    if (stage && reg.etapa !== stage) return false;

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

function bindOrderTrackingFilters() {
  if (orderTrackingFiltersBound) return;
  const searchEl = document.getElementById('ot-search');
  const stageEl = document.getElementById('ot-stage-filter');

  if (!searchEl || !stageEl) return;

  searchEl.addEventListener('input', renderOrderTracking);
  stageEl.addEventListener('change', renderOrderTracking);
  orderTrackingFiltersBound = true;
}

let orderTrackingDetailRow = null;
let lib1DetailRow = null;

function getOrderTrackingRecordByFolio(folio) {
  const decodedFolio = decodeURIComponent(folio);
  return REGS.find((reg) => reg.folio === decodedFolio && reg.flujo === 'prod') || null;
}

function toggleOrderDetail(folio, row) {
  const record = getOrderTrackingRecordByFolio(folio);
  if (!record) return;

  if (orderTrackingDetailRow && orderTrackingDetailRow.previousElementSibling === row) {
    hideOrderDetailRow();
    return;
  }

  hideOrderDetailRow();
  showOrderDetailRow(record, row);
}

function hideOrderDetailRow() {
  if (orderTrackingDetailRow && orderTrackingDetailRow.parentNode) {
    orderTrackingDetailRow.parentNode.removeChild(orderTrackingDetailRow);
  }
  orderTrackingDetailRow = null;
}

function showOrderDetailRow(record, row) {
  const detailRow = document.createElement('tr');
  detailRow.className = 'ot-detail-row';
  detailRow.innerHTML = `
    <td colspan="7">
      <div class="ot-detail-card">
        <div class="ot-detail-header">
          <div>
            <div class="ot-detail-title">Detalle de la orden</div>
            <div class="ot-detail-sub">${record.folio} · ${record.tipo}</div>
          </div>
          <button class="btn btn-ghost" type="button" onclick="hideOrderDetailRow()">Cerrar</button>
        </div>
        <div class="ot-detail-grid">
          <div class="ot-detail-item"><span>Folio</span><strong>${escHtml(record.folio)}</strong></div>
          <div class="ot-detail-item"><span>Número de orden</span><strong>${escHtml(record.orden || '—')}</strong></div>
          <div class="ot-detail-item"><span>Producto</span><strong>${escHtml(record.producto || '—')}</strong></div>
          <div class="ot-detail-item"><span>Clave</span><strong>${escHtml(record.clave || '—')}</strong></div>
          <div class="ot-detail-item"><span>Tipo</span><strong>${escHtml(record.tipo || '—')}</strong></div>
          <div class="ot-detail-item"><span>Etapa actual</span><strong>${escHtml(ET[record.etapa]?.label || record.etapa || '—')}</strong></div>
          <div class="ot-detail-item"><span>Piezas</span><strong>${record.piezas?.toLocaleString ? `${record.piezas.toLocaleString()} pzas` : '—'}</strong></div>
          <div class="ot-detail-item"><span>Fecha</span><strong>${escHtml(record.fecha || '—')}</strong></div>
        </div>
      </div>
    </td>
  `;

  row.parentNode.insertBefore(detailRow, row.nextSibling);
  orderTrackingDetailRow = detailRow;
  row.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

function toggleLib1Detail(folio, row) {
  const record = REGS.find(r => r.folio === folio && r.etapa === 'lib1');
  if (!record) return;

  if (lib1DetailRow && lib1DetailRow.previousElementSibling === row) {
    hideLib1DetailRow();
    return;
  }

  hideLib1DetailRow();
  showLib1DetailRow(record, row);
}

function hideLib1DetailRow() {
  if (lib1DetailRow && lib1DetailRow.parentNode) {
    lib1DetailRow.parentNode.removeChild(lib1DetailRow);
  }
  lib1DetailRow = null;
}

function showLib1DetailRow(record, row) {
  const detailRow = document.createElement('tr');
  detailRow.className = 'ot-detail-row';
  detailRow.innerHTML = `
    <td colspan="4">
      <div class="ot-detail-card">
        <div class="ot-detail-header">
          <div>
            <div class="ot-detail-title">Detalle de la orden LIB 1</div>
            <div class="ot-detail-sub">${record.folio} · Recepción</div>
          </div>
          <div class="ot-detail-actions">
            <button class="btn btn-pri" type="button" onclick="openLib1ForEdit('${escHtml(record.folio)}')">Editar</button>
            <button class="btn btn-ghost" type="button" onclick="hideLib1DetailRow()">Cerrar</button>
          </div>
        </div>
        <div class="indep-note ot-detail-note">
          <span class="indep-note-icon icon-folder" aria-hidden="true"></span>
          <div><strong>Módulo independiente</strong>Esta liberación registra la recepción e inspección del material entrante. No está vinculada al flujo de fabricación — puede usarse en cualquier momento sin afectar las órdenes de producción.</div>
        </div>
        <div class="ot-detail-grid">
          <div class="ot-detail-item"><span>Folio</span><strong>${escHtml(record.folio)}</strong></div>
          <div class="ot-detail-item"><span>Producto</span><strong>${escHtml(record.producto || '—')}</strong></div>
          <div class="ot-detail-item"><span>Piezas</span><strong>${record.piezas?.toLocaleString ? `${record.piezas.toLocaleString()} pzas` : '—'}</strong></div>
          <div class="ot-detail-item"><span>Fecha</span><strong>${escHtml(record.fecha || '—')}</strong></div>
          <div class="ot-detail-item"><span>Proveedor</span><strong>${escHtml(record.proveedor || '—')}</strong></div>
          <div class="ot-detail-item"><span>Descripción</span><strong>${escHtml(record.descripcion || '—')}</strong></div>
        </div>
      </div>
    </td>
  `;

  row.parentNode.insertBefore(detailRow, row.nextSibling);
  lib1DetailRow = detailRow;
  row.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

function renderOrderTracking() {
  const allOrders = REGS.filter(r => r.flujo === 'prod');
  const activeOrders = allOrders.filter(r => r.etapa !== 'done');
  const priorityOrders = activeOrders.filter(r => r.tipo === 'PRIORITARIO');
  const inProgressOrders = allOrders.filter(r => ['lib2', 'lib3'].includes(r.etapa));
  const completedOrders = allOrders.filter(r => r.etapa === 'done');

  const activeCount = document.getElementById('ot-count-active');
  const priorityCount = document.getElementById('ot-count-priority');
  const inProgressCount = document.getElementById('ot-count-inprogress');
  const completedCount = document.getElementById('ot-count-completed');

  if (activeCount) activeCount.textContent = activeOrders.length;
  if (priorityCount) priorityCount.textContent = priorityOrders.length;
  if (inProgressCount) inProgressCount.textContent = inProgressOrders.length;
  if (completedCount) completedCount.textContent = completedOrders.length;

  bindOrderTrackingFilters();
  hideOrderDetailRow();

  const body = document.getElementById('order-tracking-body');
  if (!body) return;

  const rows = filterOrderTrackingRows();
  body.innerHTML = rows.length
    ? rows.map((r) => {
      const etapaLabel = ET[r.etapa]?.label || r.etapa;
      const nextStage = ET[r.etapa]?.next;
      const folio = escHtml(r.folio);
      const folioArg = encodeURIComponent(r.folio);
      const actions = `<div class="ot-actions">
        ${nextStage ? `<button class="abt go" type="button" onclick="event.stopPropagation(); go('${nextStage}')"><span class="icon-arrow-right" aria-hidden="true"></span> Continuar</button>` : ''}
      </div>`;
      return `<tr onclick="toggleOrderDetail('${folioArg}', this)" style="cursor:pointer;">
        <td><span class="onum">${folio}</span></td>
        <td>${escHtml(r.producto)}</td>
        <td>${r.tipo === 'PRIORITARIO' ? '<span class="badge b-pri"><img src="assets/iconos/atencion%20(1).png" class="badge-icon" alt="" aria-hidden="true"> PRIORITARIO</span>' : '<span class="badge b-est">ESTÁNDAR</span>'}</td>
        <td><span class="stag"><span class="sdot ${ET[r.etapa]?.dot || 'd-ord'}"></span>${escHtml(etapaLabel)}</span></td>
        <td>${r.piezas.toLocaleString()} pzas</td>
        <td class="ot-date" style="font-size:12px;color:var(--g600);font-weight:bold">${escHtml(r.fecha)}</td>
        <td>${actions}</td>
      </tr>`;
    }).join('')
    : '<tr><td colspan="7" style="text-align:center;color:var(--g400);padding:18px 0">No hay órdenes en este filtro.</td></tr>';
}

function renderLib1Tracking() {
  const tbody = document.getElementById('lib1-tracking-tbody');
  if (!tbody) return;

  const lib1Orders = (typeof REGS !== 'undefined' ? REGS.filter(r => r.etapa === 'lib1') : []);
  tbody.innerHTML = lib1Orders.length
    ? lib1Orders.map((r) => `
      <tr onclick="toggleLib1Detail('${r.folio}', this)" style="cursor:pointer;">
        <td>${escHtml(r.folio)}</td>
        <td>${escHtml(r.producto)}</td>
        <td>${r.piezas?.toLocaleString ? `${r.piezas.toLocaleString()} pzas` : '—'}</td>
        <td style="font-size:12px;color:var(--g600);font-weight:bold">${escHtml(r.fecha || '—')}</td>
      </tr>
    `).join('')
    : '<tr><td colspan="4" style="text-align:center;color:var(--g400);padding:18px 0">No hay órdenes LIB 1 registradas.</td></tr>';

  const countEl = document.getElementById('lib1-count');
  const recentEl = document.getElementById('lib1-recent');
  if (countEl) countEl.textContent = String(lib1Orders.length);

  if (recentEl) {
    const latest = lib1Orders.slice().sort((a, b) => {
      const da = a.fecha ? a.fecha.split('/').reverse().join('-') : '';
      const db = b.fecha ? b.fecha.split('/').reverse().join('-') : '';
      return da < db ? 1 : da > db ? -1 : 0;
    })[0];
    recentEl.textContent = latest?.fecha || '—';
  }
}

function updateDashboard() {
  renderOrderTracking();
  if (typeof renderLib1Tracking === 'function') renderLib1Tracking();
  if (typeof renderTables === 'function') renderTables();
  if (typeof updateKanban === 'function') updateKanban();
}

let invoiceWorkspace = null;
let invoiceDetailPane = null;
let invoiceDetailUserClosed = false;

function syncFacturaRelease() {
  const numero = document.getElementById('factura-number')?.value.trim() || 'FAC-001';
  const proveedor = document.getElementById('factura-provider')?.value || 'Sin selección';
  const fecha = document.getElementById('factura-date')?.value || '---';
  const total = document.getElementById('factura-total')?.value || '0.00';
  const desc = document.getElementById('factura-desc')?.value.trim() || 'Ninguna descripción';

  const releaseElements = [
    'factura-release-number',
    'factura-release-provider',
    'factura-release-total',
    'factura-release-date',
    'factura-release-desc'
  ];

  releaseElements.forEach((id) => {
    const element = document.getElementById(id);
    if (element) {
      switch (id) {
        case 'factura-release-number':
          element.textContent = numero;
          break;
        case 'factura-release-provider':
          element.textContent = proveedor;
          break;
        case 'factura-release-total':
          element.textContent = total;
          break;
        case 'factura-release-date':
          element.textContent = fecha;
          break;
        case 'factura-release-desc':
          element.textContent = desc;
          break;
      }
    }
  });
}

function switchFacturaTab(tab) {
  const newPanel = document.getElementById('factura-new-panel');
  const listPanel = document.getElementById('factura-list-panel');
  const btnNew = document.getElementById('factura-tab-new');
  const btnList = document.getElementById('factura-tab-list');

  if (!newPanel || !listPanel || !btnNew || !btnList) return;

  btnNew.classList.toggle('active', tab === 'new');
  btnList.classList.toggle('active', tab === 'list');
  newPanel.classList.toggle('hidden', tab !== 'new');
  listPanel.classList.toggle('hidden', tab !== 'list');

  if (tab === 'list') {
    renderFacturasList();
  }
}

function initFacturaDetailPane() {
  if (invoiceWorkspace || !document.getElementById('invoiceDetail')) return;

  invoiceWorkspace = document.querySelector('.dashboard-grid');
  invoiceDetailPane = document.getElementById('invoiceDetail');
  const closeButton = invoiceDetailPane.querySelector('.detail-close');
  const invoiceTable = document.querySelector('.invoice-table');

  const closePane = () => {
    if (invoiceDetailPane) invoiceDetailPane.classList.add('is-hidden');
    if (invoiceWorkspace) invoiceWorkspace.classList.add('detail-closed');
    invoiceDetailUserClosed = true;
  };

  const openPane = () => {
    if (invoiceDetailPane) invoiceDetailPane.classList.remove('is-hidden');
    if (invoiceWorkspace) invoiceWorkspace.classList.remove('detail-closed');
    invoiceDetailUserClosed = false;
  };

  if (invoiceDetailPane) {
    invoiceDetailPane.classList.add('is-hidden');
  }
  if (invoiceWorkspace) {
    invoiceWorkspace.classList.add('detail-closed');
  }

  if (closeButton) closeButton.addEventListener('click', closePane);

  if (invoiceTable) {
    invoiceTable.addEventListener('click', (event) => {
      const button = event.target.closest('button');
      if (!button) return;
      if (button.querySelector('.icon-eye')) {
        openPane();
      }
    });
  }
}

// Delegación para acciones sobre las partidas/materiales dentro del formulario de factura
function initFacturaMaterialsActions() {
  document.addEventListener('click', (event) => {
    const delIcon = event.target.closest('.icon-delete');
    const editIcon = event.target.closest('.icon-edit');
    if (!delIcon && !editIcon) return;

    const btn = delIcon || editIcon;
    const row = btn.closest('.materials-row');
    if (!row || row.classList.contains('header') || row.classList.contains('view-more')) return;

    event.preventDefault();

    if (delIcon) {
      if (!confirm('¿Eliminar este material de la factura?')) return;
      row.remove();
      recalcFacturaTotals();
      return;
    }

    if (editIcon) {
      // Alternar modo edición: convertir spans en inputs y viceversa
      const isEditing = row.dataset.editing === '1';
      if (isEditing) {
        // guardar: inputs -> spans
        const inputs = Array.from(row.querySelectorAll('input'));
        inputs.forEach((inp) => {
          const span = document.createElement('span');
          span.textContent = inp.value;
          inp.replaceWith(span);
        });
        row.dataset.editing = '0';
        recalcFacturaTotals();
      } else {
        // editar: spans -> inputs
        const spans = Array.from(row.querySelectorAll('span'));
        spans.forEach((sp) => {
          const txt = sp.textContent.trim();
          const input = document.createElement('input');
          input.type = 'text';
          input.value = txt;
          sp.replaceWith(input);
        });
        row.dataset.editing = '1';
      }
    }
  });
}

function recalcFacturaTotals() {
  const rows = Array.from(document.querySelectorAll('.materials-table .materials-row'));
  let subtotal = 0;
  rows.forEach((r) => {
    if (r.classList.contains('header') || r.classList.contains('view-more')) return;
    const cells = Array.from(r.querySelectorAll('span, input'));
    const qtyText = (cells[1] && (cells[1].textContent || cells[1].value)) || '0';
    const priceText = (cells[2] && (cells[2].textContent || cells[2].value)) || '0';
    const qty = parseFloat(String(qtyText).replace(/[^0-9.-]+/g, '')) || 0;
    const price = parseFloat(String(priceText).replace(/[^0-9.-]+/g, '')) || 0;
    subtotal += qty * price;
  });
  const iva = subtotal * 0.16;
  const total = subtotal + iva;
  const subtotalEl = document.getElementById('factura-subtotal');
  const ivaEl = document.getElementById('factura-iva');
  const totalEl = document.getElementById('factura-total');
  if (subtotalEl) subtotalEl.value = subtotal.toFixed(2);
  if (ivaEl) ivaEl.value = iva.toFixed(2);
  if (totalEl) totalEl.value = total.toFixed(2);
}

function renderFacturasList() {
  const tbody = document.getElementById('facturas-tbody');
  if (!tbody) return;

  if (!Array.isArray(FACTURAS) || FACTURAS.length === 0) {
    tbody.innerHTML = '<tr><td colspan="5" style="text-align:center;color:var(--g400);padding:18px 0">No hay facturas registradas aún.</td></tr>';
    return;
  }

  tbody.innerHTML = FACTURAS.map((factura) => `
    <tr>
      <td>${escHtml(factura.numero)}</td>
      <td>${escHtml(factura.proveedor)}</td>
      <td style="font-size:12px;color:var(--g600);font-weight:bold">${escHtml(factura.fecha)}</td>
      <td>${Number(factura.total || 0).toLocaleString('es-ES', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</td>
      <td class="ot-actions">
        <button type="button" class="abt go" onclick="editFactura('${factura.numero}')">Editar</button>
        <button type="button" class="abt red" onclick="deleteFacturaByNumero('${factura.numero}')">Eliminar</button>
      </td>
    </tr>
  `).join('');
}

function clearFacturaForm() {
  const fields = [
    'factura-number',
    'factura-provider',
    'factura-date',
    'factura-subtotal',
    'factura-descuento',
    'factura-iva',
    'factura-total',
    'factura-desc'
  ];

  fields.forEach((id) => {
    const field = document.getElementById(id);
    if (field) field.value = '';
  });

  const editingField = document.getElementById('factura-editing');
  if (editingField) editingField.value = '';

  const saveButton = document.getElementById('btn-factura-save');
  if (saveButton) saveButton.innerHTML = '<span class="icon-download" aria-hidden="true"></span> Guardar factura';
}

function saveFactura() {
  const numero = document.getElementById('factura-number')?.value.trim();
  const proveedor = document.getElementById('factura-provider')?.value || '';
  const fecha = document.getElementById('factura-date')?.value || '';
  const subtotal = parseFloat(document.getElementById('factura-subtotal')?.value || '0') || 0;
  const descuento = parseFloat(document.getElementById('factura-descuento')?.value || '0') || 0;
  const iva = parseFloat(document.getElementById('factura-iva')?.value || '0') || 0;
  const total = parseFloat(document.getElementById('factura-total')?.value || '0') || 0;
  const descripcion = document.getElementById('factura-desc')?.value.trim() || '';
  const editingField = document.getElementById('factura-editing');
  const editingNumero = editingField?.value || '';

  if (!numero) {
    showAlert('El número de factura es obligatorio.', 'error');
    return false;
  }

  if (!proveedor) {
    showAlert('Selecciona un proveedor.', 'error');
    return false;
  }

  if (!fecha) {
    showAlert('Selecciona la fecha de factura.', 'error');
    return false;
  }

  const facturaData = {
    numero,
    proveedor,
    fecha,
    subtotal: subtotal.toFixed(2),
    descuento: descuento.toFixed(2),
    iva: iva.toFixed(2),
    total: total.toFixed(2),
    descripcion,
    updatedAt: new Date().toISOString()
  };

  const existingInvoice = getFactura(numero);

  if (editingNumero) {
    if (editingNumero !== numero && existingInvoice) {
      showAlert('Ya existe una factura con este número. Usa otro número o elige otro número de factura.', 'error');
      return false;
    }

    if (editingNumero === numero) {
      updateFactura(numero, facturaData);
      showAlert('Factura actualizada correctamente.', 'success');
    } else {
      deleteFactura(editingNumero);
      addFactura(facturaData);
      showAlert('Factura actualizada correctamente.', 'success');
    }
  } else {
    if (existingInvoice) {
      showAlert('Ya existe una factura con este número. Usa otro número o edita la factura existente.', 'error');
      return false;
    }

    addFactura(facturaData);
    showAlert('Factura guardada correctamente.', 'success');
  }

  clearFacturaForm();
  renderFacturasList();
  return true;
}

function editFactura(numero) {
  const factura = getFactura(numero);
  if (!factura) {
    showAlert('Factura no encontrada.', 'error');
    return;
  }

  switchFacturaTab('new');

  document.getElementById('factura-number').value = factura.numero;
  document.getElementById('factura-provider').value = factura.proveedor;
  document.getElementById('factura-date').value = factura.fecha;
  document.getElementById('factura-subtotal').value = factura.subtotal;
  document.getElementById('factura-descuento').value = factura.descuento;
  document.getElementById('factura-iva').value = factura.iva;
  document.getElementById('factura-total').value = factura.total;
  document.getElementById('factura-desc').value = factura.descripcion;

  const editingField = document.getElementById('factura-editing');
  if (editingField) editingField.value = numero;

  const saveButton = document.getElementById('btn-factura-save');
  if (saveButton) saveButton.innerHTML = '<span class="icon-download" aria-hidden="true"></span> Actualizar factura';
}

function deleteFacturaByNumero(numero) {
  if (!confirm(`¿Eliminar factura ${numero}? Esta acción no se puede deshacer.`)) return;
  if (deleteFactura(numero)) {
    showAlert('Factura eliminada.', 'success');
    renderFacturasList();
  } else {
    showAlert('No se pudo eliminar la factura.', 'error');
  }
}

function onFacturaViewOpen() {
  switchFacturaTab('new');
  renderFacturasList();
  initFacturaDetailPane();
  initFacturaMaterialsActions();
}
