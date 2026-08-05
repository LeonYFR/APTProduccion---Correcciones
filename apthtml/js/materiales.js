// ──────────────────────────────────────────────────────────
// MATERIALES.JS
// Catálogo editable de materiales con persistencia local.
// Funciones clave:
// - renderMaterials
// - addMaterialItem
// - editMaterialItem / cancelMaterialEdit / removeMaterialItem
// ──────────────────────────────────────────────────────────

const MATERIALS_STORAGE_KEY = 'apt-materials-catalog';
const MATERIALS_CATEGORIES_KEY = 'apt-materials-categories';
let materialEditIndex = null;

// ── DATOS Y PERSISTENCIA ─────────────────────────────────
function getDefaultMaterialsRows() {
  return [
    { categoria: 'Tubo', material: 'Acero A36', dimensiones: '40x40x2 mm', cortes: 4, piezasCorte: 120 },
    { categoria: 'Placa', material: 'Lámina HR', dimensiones: '3/16 x 1.20 m', cortes: 2, piezasCorte: 45 }
  ];
}

function getMaterialsRows() {
  const raw = localStorage.getItem(MATERIALS_STORAGE_KEY);
  if (!raw) {
    const seed = getDefaultMaterialsRows();
    localStorage.setItem(MATERIALS_STORAGE_KEY, JSON.stringify(seed));
    return seed;
  }

  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch (error) {
    console.warn('No se pudo leer catálogo de materiales desde localStorage.', error);
    return [];
  }
}

function saveMaterialsRows(rows) {
  localStorage.setItem(MATERIALS_STORAGE_KEY, JSON.stringify(rows));
}

function getDefaultMaterialCategories() {
  return ['Tubo', 'Placa', 'Accesorio'];
}

function getMaterialsCategories() {
  const raw = localStorage.getItem(MATERIALS_CATEGORIES_KEY);
  if (!raw) {
    const seed = getDefaultMaterialCategories();
    localStorage.setItem(MATERIALS_CATEGORIES_KEY, JSON.stringify(seed));
    return seed;
  }

  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed)
      ? parsed.map((item) => String(item || '').trim()).filter(Boolean)
      : [];
  } catch (error) {
    console.warn('No se pudo leer categorías de materiales desde localStorage.', error);
    return [];
  }
}

function saveMaterialsCategories(categories) {
  localStorage.setItem(MATERIALS_CATEGORIES_KEY, JSON.stringify(categories));
}

function ensureMaterialCategoriesFromRows() {
  const rows = getMaterialsRows();
  const catSet = new Set(getMaterialsCategories());
  rows.forEach((row) => {
    const cat = String(row.categoria || '').trim();
    if (cat) catSet.add(cat);
  });
  const normalized = Array.from(catSet);
  saveMaterialsCategories(normalized);
  return normalized;
}

function renderMaterialCategories(selectedCategory = '') {
  const selectEl = document.getElementById('mat-categoria');
  const listEl = document.getElementById('mat-categories-list');
  const categories = ensureMaterialCategoriesFromRows();

  if (selectEl) {
    selectEl.innerHTML = '<option value="">Selecciona una categoría</option>'
      + categories
        .map((category) => `<option value="${escHtml(category)}">${escHtml(category)}</option>`)
        .join('');
    if (selectedCategory && categories.includes(selectedCategory)) {
      selectEl.value = selectedCategory;
    }
  }

  if (listEl) {
    listEl.innerHTML = categories.length
      ? categories
        .map((category) => {
          const encodedCategory = encodeURIComponent(category);
          return `
          <button class="mat-cat-chip" type="button" onclick="removeMaterialCategory(decodeURIComponent('${encodedCategory}'))">
            <span>${escHtml(category)}</span>
            <span class="mat-cat-chip-x" aria-hidden="true">×</span>
          </button>
        `;
        })
        .join('')
      : '<div class="mat-cat-empty">No hay categorías registradas.</div>';
  }
}

function addMaterialCategory() {
  const inputEl = document.getElementById('mat-category-new');
  if (!inputEl) return;

  const candidate = inputEl.value.trim();
  if (!candidate) {
    alert('Escribe una categoría antes de agregar.');
    return;
  }

  const categories = getMaterialsCategories();
  if (categories.some((item) => item.toLowerCase() === candidate.toLowerCase())) {
    alert('Esa categoría ya existe.');
    return;
  }

  categories.push(candidate);
  saveMaterialsCategories(categories);
  inputEl.value = '';
  renderMaterialCategories(candidate);
}

function removeMaterialCategory(categoryName) {
  const safeCategory = String(categoryName || '').trim();
  if (!safeCategory) return;

  const rows = getMaterialsRows();
  const inUse = rows.some((row) => String(row.categoria || '').trim() === safeCategory);
  if (inUse) {
    alert('No puedes eliminar una categoría que ya está asignada a materiales.');
    return;
  }

  const categories = getMaterialsCategories().filter((item) => item !== safeCategory);
  saveMaterialsCategories(categories);
  renderMaterialCategories();
}

// ── FORMULARIO Y MODO EDICIÓN ────────────────────────────
function clearMaterialForm() {
  const categoriaEl = document.getElementById('mat-categoria');
  const materialEl = document.getElementById('mat-material');
  const dimensionesEl = document.getElementById('mat-dimensiones');
  const cortesEl = document.getElementById('mat-cortes');
  const piezasEl = document.getElementById('mat-piezas');

  if (categoriaEl) categoriaEl.value = '';
  if (materialEl) materialEl.value = '';
  if (dimensionesEl) dimensionesEl.value = '';
  if (cortesEl) cortesEl.value = '';
  if (piezasEl) piezasEl.value = '';
}

function setMaterialEditMode(isEditing) {
  const submitBtn = document.getElementById('btn-mat-submit');
  const cancelBtn = document.getElementById('btn-mat-cancel-edit');
  if (submitBtn) {
    submitBtn.innerHTML = isEditing
      ? '<span class="icon-edit" aria-hidden="true"></span> Actualizar material'
      : '<span class="icon-plus" aria-hidden="true"></span> Agregar material';
  }
  if (cancelBtn) cancelBtn.hidden = !isEditing;
}

// ── TABLA Y ACCIONES ─────────────────────────────────────
function renderMaterials() {
  const tbody = document.getElementById('mat-tbody');
  const countEl = document.getElementById('mat-count');
  if (!tbody) return;

  const rows = getMaterialsRows();
  renderMaterialCategories();
  if (countEl) countEl.textContent = `${rows.length} registros`;

  tbody.innerHTML = rows.length
    ? rows.map((row, index) => `
      <tr>
        <td>${escHtml(row.categoria)}</td>
        <td>${escHtml(row.material)}</td>
        <td>${escHtml(row.dimensiones)}</td>
        <td>${escHtml(row.cortes)}</td>
        <td>${escHtml(row.piezasCorte)}</td>
        <td>
          <button class="abt" type="button" onclick="editMaterialItem(${index})">Editar</button>
          <button class="abt red" type="button" onclick="removeMaterialItem(${index})">Eliminar</button>
        </td>
      </tr>
    `).join('')
    : '<tr><td colspan="6" style="text-align:center;color:var(--g500)">No hay materiales registrados.</td></tr>';
}

function addMaterialItem() {
  const categoriaEl = document.getElementById('mat-categoria');
  const materialEl = document.getElementById('mat-material');
  const dimensionesEl = document.getElementById('mat-dimensiones');
  const cortesEl = document.getElementById('mat-cortes');
  const piezasEl = document.getElementById('mat-piezas');
  if (!categoriaEl || !materialEl || !dimensionesEl || !cortesEl || !piezasEl) return;

  const payload = {
    categoria: categoriaEl.value.trim(),
    material: materialEl.value.trim(),
    dimensiones: dimensionesEl.value.trim(),
    cortes: Number(cortesEl.value),
    piezasCorte: Number(piezasEl.value)
  };

  if (!payload.categoria || !payload.material || !payload.dimensiones) {
    alert('Completa categoría, material y dimensiones.');
    return;
  }

  if (!Number.isFinite(payload.cortes) || payload.cortes < 0 || !Number.isFinite(payload.piezasCorte) || payload.piezasCorte < 0) {
    alert('Cortes y piezas de corte deben ser números válidos.');
    return;
  }

  const rows = getMaterialsRows();
  if (materialEditIndex !== null && materialEditIndex >= 0 && materialEditIndex < rows.length) {
    rows[materialEditIndex] = payload;
  } else {
    rows.push(payload);
  }
  saveMaterialsRows(rows);
  ensureMaterialCategoriesFromRows();

  materialEditIndex = null;
  setMaterialEditMode(false);
  clearMaterialForm();
  renderMaterials();
}

function editMaterialItem(index) {
  const rows = getMaterialsRows();
  if (index < 0 || index >= rows.length) return;

  const item = rows[index];
  const categoriaEl = document.getElementById('mat-categoria');
  const materialEl = document.getElementById('mat-material');
  const dimensionesEl = document.getElementById('mat-dimensiones');
  const cortesEl = document.getElementById('mat-cortes');
  const piezasEl = document.getElementById('mat-piezas');

  if (categoriaEl) categoriaEl.value = item.categoria;
  if (materialEl) materialEl.value = item.material;
  if (dimensionesEl) dimensionesEl.value = item.dimensiones;
  if (cortesEl) cortesEl.value = item.cortes;
  if (piezasEl) piezasEl.value = item.piezasCorte;

  materialEditIndex = index;
  setMaterialEditMode(true);
  renderMaterialCategories(item.categoria);
}

function cancelMaterialEdit() {
  materialEditIndex = null;
  setMaterialEditMode(false);
  clearMaterialForm();
}

function removeMaterialItem(index) {
  const rows = getMaterialsRows();
  if (index < 0 || index >= rows.length) return;
  rows.splice(index, 1);
  if (materialEditIndex === index) {
    materialEditIndex = null;
    setMaterialEditMode(false);
    clearMaterialForm();
  } else if (materialEditIndex !== null && materialEditIndex > index) {
    materialEditIndex -= 1;
  }
  saveMaterialsRows(rows);
  renderMaterials();
}