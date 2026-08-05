// ──────────────────────────────────────────────────────────
// LIB1-FORM.JS
// Filas dinámicas y validaciones del formulario de Liberación 1.
// Funciones clave:
// - addPartida / addComp
// - seedInitialDynamicRows
// - validateLib1BeforeSave
// ──────────────────────────────────────────────────────────

let partidaCounter = 0;
let componentCounter = 0;
const LIB1_FORM_STATE = { editingFolio: null };

const LIB1_CRITERIA_ITEMS = [
  'Identificación y trazabilidad (orden, folio, clave y proveedor)',
  'Cantidad recibida conforme a lo solicitado',
  'Inspección visual sin daño crítico',
  'Dimensiones críticas dentro de tolerancia',
  'Especificación de material y grado correctos',
  'Documentación de lote/certificado disponible',
  'Muestreo AQL ejecutado y registrado',
  'Clasificación de defectos (crítico, mayor, menor)',
  'Estado de empaque y transporte conforme',
  'Evidencia y disposición de no conformidad definida'
];

function renderLib1CriteriaChecklist(savedItems = []) {
  const criteriaList = document.getElementById('lib1-criteria-list');
  if (!criteriaList) return;

  criteriaList.innerHTML = LIB1_CRITERIA_ITEMS.map((label, index) => {
    const status = savedItems[index]?.value || '';
    const cumpleClass = status === 'cumple' ? 'asi' : '';
    const nocumpleClass = status === 'nocumple' ? 'ano' : '';
    const naClass = status === 'na' ? 'ana' : '';

    return `
      <div class="cr-row" data-criterion-index="${index}">
        <span class="cr-txt">${label}</span>
        <div class="segs" role="group" aria-label="Criterio ${index + 1}">
          <button type="button" class="seg ${cumpleClass}" data-value="cumple" data-cls="asi" onclick="setLib1CriterionStatus(this)">Cumple</button>
          <button type="button" class="seg ${nocumpleClass}" data-value="nocumple" data-cls="ano" onclick="setLib1CriterionStatus(this)">No cumple</button>
          <button type="button" class="seg ${naClass}" data-value="na" data-cls="ana" onclick="setLib1CriterionStatus(this)">N/A</button>
        </div>
      </div>
    `;
  }).join('');
}

function setLib1CriterionStatus(buttonEl) {
  const segsWrap = buttonEl.closest('.segs');
  if (!segsWrap) return;

  segsWrap.classList.remove('is-invalid');
  segsWrap.querySelectorAll('.seg').forEach(seg => {
    seg.classList.remove('asi', 'ano', 'ana', 'arep', 'areu', 'arec');
  });

  const stateClass = buttonEl.dataset.cls;
  if (stateClass) {
    buttonEl.classList.add(stateClass);
  }
}

function getLib1CriteriaResult() {
  const criteriaRows = Array.from(document.querySelectorAll('#lib1-criteria-list .cr-row'));
  const unansweredRows = [];
  let noCumpleCount = 0;
  const items = [];

  criteriaRows.forEach((row) => {
    const selected = row.querySelector('.seg.asi, .seg.ano, .seg.ana');
    const segsWrap = row.querySelector('.segs');
    const label = row.querySelector('.cr-txt')?.textContent || '';
    const value = selected?.dataset.value || null;

    if (!selected) {
      unansweredRows.push(row);
      segsWrap?.classList.add('is-invalid');
    } else {
      segsWrap?.classList.remove('is-invalid');
      if (value === 'nocumple') {
        noCumpleCount += 1;
      }
    }

    items.push({ label, value });
  });

  return {
    total: criteriaRows.length,
    unansweredRows,
    noCumpleCount,
    items
  };
}

// ── FILAS DINÁMICAS ──────────────────────────────────────
function removeDynamicRow(rowId) {
  document.getElementById(rowId)?.remove();
  updateLib1Summary();
}

function addPartida(defaultValues = {}) {
  const partidasList = document.getElementById('partidas-list');
  if (!partidasList) return;

  const rowId = `pt-${++partidaCounter}`;
  const {
    material = '',
    totalPzas = '',
    pzasMuestreo = '',
    observaciones = 'Sin observaciones',
    factura = '',
    liberado = false
  } = defaultValues;

  const row = document.createElement('div');
  row.className = 'pt-row';
  row.id = rowId;
  row.innerHTML = `
    <span class="pt-num">${partidaCounter}</span>
    <input type="text" placeholder="Ej. Tubo cuadrado 40×40×2mm" value="${material}">
    <input type="number" placeholder="500" value="${totalPzas}">
    <input type="number" placeholder="32" value="${pzasMuestreo}">
    <input type="text" placeholder="Sin observaciones" value="${observaciones}">
    <input type="text" placeholder="FAC-001" value="${factura}">
    <div class="pt-chk"><input type="checkbox" title="Liberado" ${liberado ? 'checked' : ''}></div>
    <button class="del-btn" type="button" onclick="removeDynamicRow('${rowId}')">✕</button>
  `;
  partidasList.appendChild(row);
  row.querySelectorAll('input').forEach(input => {
    input.addEventListener('input', updateLib1Summary);
    input.addEventListener('change', updateLib1Summary);
  });
  updateLib1Summary();
}

function addComp(defaultValues = {}) {
  const componentList = document.getElementById('comp-list');
  if (!componentList) return;

  const rowId = `ct-${++componentCounter}`;
  const {
    material = '',
    dimension = '',
    piezasPorTira = '',
    tirasACortar = ''
  } = defaultValues;

  const row = document.createElement('div');
  row.className = 'ct-row';
  row.id = rowId;
  row.innerHTML = `
    <input type="text" placeholder="Perfil / Material" value="${material}">
    <input type="text" placeholder="1978 mm" value="${dimension}">
    <input type="number" placeholder="3" value="${piezasPorTira}">
    <input type="number" placeholder="100" value="${tirasACortar}">
    <button class="del-btn" type="button" onclick="removeDynamicRow('${rowId}')">✕</button>
  `;
  componentList.appendChild(row);
}

function generateLib1Folio() {
  const existingFolios = typeof REGS !== 'undefined'
    ? REGS.map(r => r.folio || '').filter(folio => /^L1-\d+$/i.test(folio))
    : [];
  const maxNumber = existingFolios.reduce((max, folio) => {
    const value = parseInt(folio.replace(/\D/g, ''), 10) || 0;
    return Math.max(max, value);
  }, 11);
  return 'L1-' + String(maxNumber + 1).padStart(4, '0');
}

function getLib1Invoices() {
  return Array.from(document.querySelectorAll('#l1-invoices .lib1-invoice-chip'))
    .map(chip => chip.dataset.invoice || chip.textContent.replace('x', '').trim())
    .filter(Boolean);
}

function getLib1Summary() {
  const rows = Array.from(document.querySelectorAll('#partidas-list .pt-row'));
  let totalItems = 0;
  let totalReceived = 0;
  let totalSampled = 0;
  let accepted = 0;

  rows.forEach(row => {
    const inputs = row.querySelectorAll('input:not([type="checkbox"])');
    const material = inputs[0]?.value.trim() || '';
    const received = parseInt(inputs[1]?.value, 10) || 0;
    const sampled = parseInt(inputs[2]?.value, 10) || 0;
    const liberated = row.querySelector('input[type="checkbox"]')?.checked || false;

    if (!material && !received && !sampled) return;
    totalItems += 1;
    totalReceived += received;
    totalSampled += sampled;
    if (liberated) accepted += received;
  });

  return {
    invoices: getLib1Invoices().length,
    totalItems,
    totalReceived,
    totalSampled,
    accepted,
    rejected: Math.max(totalReceived - accepted, 0),
    stockImpact: accepted
  };
}

function updateLib1Summary() {
  const summary = getLib1Summary();
  const level = document.getElementById('l1-inspection-level')?.value || 'Normal';
  const nca = document.getElementById('l1-nca')?.value || '4.0';
  const setText = (id, value) => {
    const el = document.getElementById(id);
    if (el) el.textContent = value;
  };

  setText('l1-sum-invoices', summary.invoices);
  setText('l1-sum-items', summary.totalItems);
  setText('l1-sum-received', summary.totalReceived);
  setText('l1-sum-sampled', summary.totalSampled);
  setText('l1-sum-accepted', summary.accepted);
  setText('l1-sum-rejected', summary.rejected);
  setText('l1-sum-stock', summary.stockImpact);
  setText('l1-summary-level', level);
  setText('l1-summary-nca', nca);
}

function setupLib1Controls() {
  const folioInput = document.getElementById('l1-folio');
  if (folioInput && !folioInput.value.trim()) {
    folioInput.value = generateLib1Folio();
  }

  const reviewerSelect = document.getElementById('l1-reviewer');
  const reviewerName = document.getElementById('l1-reviewer-name');
  if (reviewerSelect && reviewerName) {
    reviewerSelect.addEventListener('change', () => {
      reviewerName.value = reviewerSelect.value;
    });
  }

  document.getElementById('l1-inspection-level')?.addEventListener('change', updateLib1Summary);
  document.getElementById('l1-nca')?.addEventListener('input', updateLib1Summary);
  document.querySelectorAll('#l1-invoices .lib1-invoice-chip button').forEach(button => {
    button.addEventListener('click', () => {
      button.closest('.lib1-invoice-chip')?.remove();
      updateLib1Summary();
    });
  });

  updateLib1Summary();
}

function seedInitialDynamicRows() {
  const partidasList = document.getElementById('partidas-list');
  if (partidasList && !partidasList.children.length) {
    addPartida({ material: '', totalPzas: '', pzasMuestreo: '', observaciones: 'Sin observaciones', factura: '' });
    addPartida({ material: '', totalPzas: '', pzasMuestreo: '', observaciones: 'Sin observaciones', factura: '' });
  }

  setupLib1Controls();

  const componentList = document.getElementById('comp-list');
  if (componentList && !componentList.children.length) {
    addComp();
    addComp();
  }
}

// ── VALIDACIONES ─────────────────────────────────────────
function setupAlphanumericFolioInput() {
  const folioInput = document.getElementById('l1-folio');
  if (!folioInput) return;

  folioInput.setAttribute('autocomplete', 'off');
  folioInput.setAttribute('readonly', 'readonly');
  if (!folioInput.value.trim()) {
    folioInput.value = generateLib1Folio();
  }
}

function clearLib1ValidationState() {
  document.querySelectorAll('#view-lib1 .is-invalid').forEach(element => {
    element.classList.remove('is-invalid');
  });

  document.querySelectorAll('#view-lib1 .shake-invalid').forEach(element => {
    element.classList.remove('shake-invalid');
  });

  document.getElementById('partidas-list')?.classList.remove('partidas-invalid');
}

function animateInvalidElement(element) {
  if (!element) return;
  element.classList.remove('shake-invalid');
  void element.offsetWidth;
  element.classList.add('shake-invalid');
}

function animateSuccessfulSaveButton(trigger) {
  const button = trigger?.target?.closest('button');
  if (!button) return;

  button.classList.remove('btn-success-flash');
  void button.offsetWidth;
  button.classList.add('btn-success-flash');
  window.setTimeout(() => button.classList.remove('btn-success-flash'), 700);
}

function validateLib1BeforeSave(trigger) {
  clearLib1ValidationState();

  const folioInput = document.getElementById('l1-folio');
  const reviewerInput = document.getElementById('l1-reviewer');
  const roleInput = document.getElementById('l1-role');
  const dispositionInput = document.getElementById('l1-final-disposition');
  const noConformanceInput = document.getElementById('l1-nc-note');
  const partidasList = document.getElementById('partidas-list');
  const partidaRows = Array.from(document.querySelectorAll('#partidas-list .pt-row'));
  const missingFields = [];
  let hasValidPartida = false;
  let hasIncompletePartida = false;

  if (!folioInput?.value.trim()) {
    folioInput?.classList.add('is-invalid');
    animateInvalidElement(folioInput);
    missingFields.push('folio');
  }

  if (!reviewerInput?.value.trim()) {
    reviewerInput?.classList.add('is-invalid');
    animateInvalidElement(reviewerInput);
    missingFields.push('nombre de quien revisa');
  }

  if (!roleInput?.value.trim()) {
    roleInput?.classList.add('is-invalid');
    animateInvalidElement(roleInput);
    missingFields.push('cargo');
  }

  if (!partidaRows.length) {
    partidasList?.classList.add('partidas-invalid');
    animateInvalidElement(partidasList);
    missingFields.push('al menos una partida de material');
  } else {
    partidaRows.forEach(row => {
      const inputs = row.querySelectorAll('input:not([type="checkbox"])');
      const materialInput = inputs[0];
      const totalInput = inputs[1];
      const rowHasContent = Array.from(inputs).some(input => input.value.trim() !== '');

      if (!rowHasContent) return;

      const materialFilled = !!materialInput?.value.trim();
      const totalFilled = !!totalInput?.value.trim();

      if (materialFilled && totalFilled) {
        hasValidPartida = true;
        return;
      }

      hasIncompletePartida = true;
      materialInput?.classList.toggle('is-invalid', !materialFilled);
      totalInput?.classList.toggle('is-invalid', !totalFilled);
      if (!materialFilled) animateInvalidElement(materialInput);
      if (!totalFilled) animateInvalidElement(totalInput);
    });

    if (!hasValidPartida) {
      partidasList?.classList.add('partidas-invalid');
      animateInvalidElement(partidasList);
      missingFields.push('material y total de piezas en una partida');
    } else if (hasIncompletePartida) {
      missingFields.push('completar las partidas incompletas');
    }
  }

  const criteriaResult = getLib1CriteriaResult();
  if (!criteriaResult.total || criteriaResult.unansweredRows.length) {
    criteriaResult.unansweredRows.forEach(row => animateInvalidElement(row.querySelector('.segs')));
    missingFields.push('evaluar todos los criterios de liberación');
  }

  if (!dispositionInput?.value) {
    dispositionInput?.classList.add('is-invalid');
    animateInvalidElement(dispositionInput);
    missingFields.push('disposición final');
  }

  const hasNoConformance = criteriaResult.noCumpleCount > 0;
  const noteRequired = hasNoConformance || (dispositionInput?.value && dispositionInput.value !== 'aceptado');
  if (noteRequired && !noConformanceInput?.value.trim()) {
    noConformanceInput?.classList.add('is-invalid');
    animateInvalidElement(noConformanceInput);
    missingFields.push('observación de no conformidad');
  }

  if (hasNoConformance && dispositionInput?.value === 'aceptado') {
    dispositionInput.classList.add('is-invalid');
    animateInvalidElement(dispositionInput);
    missingFields.push('la disposición no puede ser "Aceptado" cuando hay "No cumple"');
  }

  if (missingFields.length) {
    const uniqueFields = [...new Set(missingFields)];
    showAlert(`Faltan campos en Liberación 1: ${uniqueFields.join(', ')}.`, 'error');
    return false;
  }

  const noCumpleMsg = criteriaResult.noCumpleCount
    ? `Se detectaron ${criteriaResult.noCumpleCount} criterio(s) con "No cumple".`
    : 'Sin no conformidades en criterios.';
  animateSuccessfulSaveButton(trigger);
  showAlert(`Liberación 1 validada correctamente. ${noCumpleMsg} Lista para guardar.`, 'success');
  return true;
}

// ── FUNCIÓN DE GUARDADO REAL ─────────────────────────────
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
      const liberado = row.querySelector('input[type="checkbox"]')?.checked || false;

      if (material && totalPzas > 0) {
        partidas.push({
          material,
          totalPzas,
          pzasMuestreo,
          observaciones,
          factura,
          liberado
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

// ── FUNCIÓN PARA LIMPIAR FORMULARIO ──────────────────────
function clearLib1Form() {
  document.getElementById('l1-folio').value = '';
  document.getElementById('l1-reviewer').value = '';
  document.getElementById('l1-role').value = '';
  document.getElementById('l1-final-disposition').value = '';
  document.getElementById('l1-nc-note').value = '';
  document.getElementById('l1-fecha').value = formatRealtimeDateTime(new Date());
  LIB1_FORM_STATE.editingFolio = null;

  // Limpiar partidas
  const partidasList = document.getElementById('partidas-list');
  if (partidasList) {
    partidasList.innerHTML = '';
    addPartida();
    addPartida();
  }

  // Limpiar criterios
  renderLib1CriteriaChecklist();

  // Limpiar validaciones
  clearLib1ValidationState();
}

function getLib1Record(folio) {
  if (typeof REGS === 'undefined') return null;
  return REGS.find(r => r.folio === folio && r.liberacion1) || null;
}

function loadLib1FromRecord(folio) {
  const registro = getLib1Record(folio);
  if (!registro) {
    showAlert(`No se encontró el folio ${folio} para editar.`, 'warning');
    return;
  }

  const data = registro.liberacion1;
  if (!data) {
    showAlert('El registro seleccionado no contiene datos de Liberación 1.', 'warning');
    return;
  }

  go('lib1');
  clearLib1Form();

  document.getElementById('l1-folio').value = registro.folio;
  document.getElementById('l1-fecha').value = data.fechaLiberacion || registro.fecha || formatRealtimeDateTime(new Date());
  document.getElementById('l1-reviewer').value = data.reviewer || '';
  document.getElementById('l1-role').value = data.role || '';
  document.getElementById('l1-final-disposition').value = data.disposition || '';
  document.getElementById('l1-nc-note').value = data.noConformanceNote || '';

  const partidasList = document.getElementById('partidas-list');
  if (partidasList) {
    partidasList.innerHTML = '';
    (data.partidas || []).forEach(partida => {
      addPartida({
        material: partida.material || '',
        totalPzas: partida.totalPzas || '',
        pzasMuestreo: partida.pzasMuestreo || '',
        observaciones: partida.observaciones || 'Sin observaciones',
        factura: partida.factura || '',
        liberado: partida.liberado || false
      });
    });
    if (!partidasList.children.length) {
      addPartida();
      addPartida();
    }
  }

  renderLib1CriteriaChecklist(data.criteria?.items || []);
  LIB1_FORM_STATE.editingFolio = registro.folio;
  showAlert(`Editando Liberación 1 ${registro.folio}.`, 'info');
}

function openLib1ForEdit(folio) {
  const lib1Records = typeof REGS !== 'undefined'
    ? REGS.filter(r => r.liberacion1)
    : [];

  if (!lib1Records.length) {
    showAlert('No hay Liberaciones 1 registradas para editar.', 'warning');
    return;
  }

  const record = folio
    ? getLib1Record(folio)
    : lib1Records.slice().sort((a, b) => {
      const ta = a.liberacion1?.timestamp || '';
      const tb = b.liberacion1?.timestamp || '';
      return tb.localeCompare(ta);
    })[0];

  if (!record) {
    showAlert('No se pudo localizar la Liberación 1 seleccionada.', 'warning');
    return;
  }

  loadLib1FromRecord(record.folio);
}
