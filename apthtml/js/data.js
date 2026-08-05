// ──────────────────────────────────────────────────────────
// DATA.JS
// Datos semilla de registros, etapas, criterios y reportes.
// ──────────────────────────────────────────────────────────

// ── CONSTANTES DE ALMACENAMIENTO ──────────────────────────
const STORAGE_KEYS = {
  REGISTROS: 'apt-registros',
  LIB_TIMES: 'apt-lib-times',
  PNC_TRACKING: 'apt-pnc-tracking',
  MATERIALES: 'apt-materiales',
  FACTURAS: 'apt-facturas'
};

// ── DATOS SEMILLA ────────────────────────────────────────
const SEED_DATA = {
  registros: [
    // Lib-1 independiente
    { folio:'L1-031', orden:'—',  producto:'Tubo Cuadrado 40×40×2mm',  clave:'MAT-01', tipo:'ESTANDAR',    piezas:500,  etapa:'lib1',  fecha:'03/03/2026', flujo:'indep' },
    { folio:'L1-030', orden:'—',  producto:'Ángulo Estructural 2"',     clave:'MAT-02', tipo:'ESTANDAR',    piezas:200,  etapa:'lib1',  fecha:'01/03/2026', flujo:'indep' },
    // Flujo productivo
    { folio:'OF-510', orden:'510',producto:'Seguro de Escalera Marina', clave:'185',    tipo:'PRIORITARIO', piezas:616,  etapa:'lib2',  fecha:'01/03/2026', flujo:'prod' },
    { folio:'OF-508', orden:'508',producto:'Travesaño Andamio 1.5m',    clave:'120',    tipo:'ESTANDAR',    piezas:300,  etapa:'lib2',  fecha:'28/02/2026', flujo:'prod' },
    { folio:'OF-505', orden:'505',producto:'Diagonal Cruz Estándar',    clave:'077',    tipo:'ESTANDAR',    piezas:200,  etapa:'lib3',  fecha:'26/02/2026', flujo:'prod' },
    { folio:'OF-503', orden:'503',producto:'Rodapié 3m APT',            clave:'203',    tipo:'PRIORITARIO', piezas:150,  etapa:'orden', fecha:'24/02/2026', flujo:'prod' },
    // Ejemplo completado para tablero Kanban
    { folio:'OF-512', orden:'512',producto:'Marco Barandal 2.0m',       clave:'240',    tipo:'ESTANDAR',    piezas:120,  etapa:'done',  fecha:'02/03/2026', flujo:'prod' },
  ],
  libTimes: [
    { orden: '510', ordenDias: 1.2, lib2Dias: 3.4, lib3Dias: 0.0, totalDias: 4.6 },
    { orden: '508', ordenDias: 1.0, lib2Dias: 2.9, lib3Dias: 0.0, totalDias: 3.9 },
    { orden: '505', ordenDias: 0.9, lib2Dias: 2.2, lib3Dias: 1.8, totalDias: 4.9 },
    { orden: '503', ordenDias: 1.4, lib2Dias: 0.0, lib3Dias: 0.0, totalDias: 1.4 },
    { orden: '512', ordenDias: 1.1, lib2Dias: 1.7, lib3Dias: 1.2, totalDias: 4.0 }
  ],
  facturas: [],
  pncTracking: [
    {
      folio: 'PNC-009',
      orden: '512',
      producto: 'Marco Barandal 2.0m',
      hallazgo: 'Porosidad en cordón de soldadura en unión lateral',
      disposicion: 'Retrabajo',
      estado: 'En proceso',
      responsable: 'Supervisor de Soldadura',
      compromiso: '15/04/2026'
    },
    {
      folio: 'PNC-010',
      orden: '505',
      producto: 'Diagonal Cruz Estándar',
      hallazgo: 'Espesor de recubrimiento fuera de tolerancia',
      disposicion: 'Uso bajo concesión',
      estado: 'Cerrado',
      responsable: 'Ing. Calidad',
      compromiso: '10/04/2026'
    },
    {
      folio: 'PNC-011',
      orden: '510',
      producto: 'Seguro de Escalera Marina',
      hallazgo: 'Espesor de recubrimiento fuera de rango',
      disposicion: 'Retrabajo',
      estado: 'Abierto',
      responsable: 'Jefe de Producción',
      compromiso: '18/04/2026'
    },
    {
      folio: 'PNC-012',
      orden: '508',
      producto: 'Travesaño Andamio 1.5m',
      hallazgo: 'Daño superficial por manipulación en embarque interno',
      disposicion: 'Reclasificación',
      estado: 'Cerrado',
      responsable: 'Líder de Almacén',
      compromiso: '09/04/2026'
    },
    {
      folio: 'PNC-013',
      orden: '503',
      producto: 'Rodapié 3m APT',
      hallazgo: 'Acabado con rebaba en borde',
      disposicion: 'Scrap',
      estado: 'Abierto',
      responsable: 'Líder de Línea',
      compromiso: '14/04/2026'
    }
  ]
};

// ── FUNCIONES DE PERSISTENCIA ─────────────────────────────
function loadFromStorage(key, defaultValue = []) {
  try {
    const stored = localStorage.getItem(key);
    return stored ? JSON.parse(stored) : defaultValue;
  } catch (error) {
    console.warn(`Error loading ${key} from localStorage:`, error);
    return defaultValue;
  }
}

function saveToStorage(key, data) {
  try {
    localStorage.setItem(key, JSON.stringify(data));
    return true;
  } catch (error) {
    console.error(`Error saving ${key} to localStorage:`, error);
    return false;
  }
}

function initializeData() {
  // Inicializar registros si no existen
  if (!localStorage.getItem(STORAGE_KEYS.REGISTROS)) {
    saveToStorage(STORAGE_KEYS.REGISTROS, SEED_DATA.registros);
  }

  // Inicializar tiempos de liberación si no existen
  if (!localStorage.getItem(STORAGE_KEYS.LIB_TIMES)) {
    saveToStorage(STORAGE_KEYS.LIB_TIMES, SEED_DATA.libTimes);
  }

  // Inicializar seguimiento PNC si no existe
  if (!localStorage.getItem(STORAGE_KEYS.PNC_TRACKING)) {
    saveToStorage(STORAGE_KEYS.PNC_TRACKING, SEED_DATA.pncTracking);
  }

  // Inicializar facturas si no existe
  if (!localStorage.getItem(STORAGE_KEYS.FACTURAS)) {
    saveToStorage(STORAGE_KEYS.FACTURAS, SEED_DATA.facturas);
  }
}

// ── DATOS PRINCIPALES (CARGADOS DESDE STORAGE) ───────────
initializeData();

let REGS = loadFromStorage(STORAGE_KEYS.REGISTROS, SEED_DATA.registros);
let LIB_TIMES = loadFromStorage(STORAGE_KEYS.LIB_TIMES, SEED_DATA.libTimes);
let PNC_TRACKING = loadFromStorage(STORAGE_KEYS.PNC_TRACKING, SEED_DATA.pncTracking);
let FACTURAS = loadFromStorage(STORAGE_KEYS.FACTURAS, SEED_DATA.facturas);

// ── FUNCIONES DE GESTIÓN DE DATOS ─────────────────────────
function addRegistro(registro) {
  REGS.push(registro);
  return saveToStorage(STORAGE_KEYS.REGISTROS, REGS);
}

function updateRegistro(folio, updates) {
  const index = REGS.findIndex(r => r.folio === folio);
  if (index !== -1) {
    REGS[index] = { ...REGS[index], ...updates };
    return saveToStorage(STORAGE_KEYS.REGISTROS, REGS);
  }
  return false;
}

function deleteRegistro(folio) {
  const index = REGS.findIndex(r => r.folio === folio);
  if (index !== -1) {
    REGS.splice(index, 1);
    return saveToStorage(STORAGE_KEYS.REGISTROS, REGS);
  }
  return false;
}

function addLibTime(libTime) {
  LIB_TIMES.push(libTime);
  return saveToStorage(STORAGE_KEYS.LIB_TIMES, LIB_TIMES);
}

function addPncTracking(pnc) {
  PNC_TRACKING.push(pnc);
  return saveToStorage(STORAGE_KEYS.PNC_TRACKING, PNC_TRACKING);
}

function updatePncTracking(folio, updates) {
  const index = PNC_TRACKING.findIndex(p => p.folio === folio);
  if (index !== -1) {
    PNC_TRACKING[index] = { ...PNC_TRACKING[index], ...updates };
    return saveToStorage(STORAGE_KEYS.PNC_TRACKING, PNC_TRACKING);
  }
  return false;
}

function addFactura(factura) {
  FACTURAS.push(factura);
  return saveToStorage(STORAGE_KEYS.FACTURAS, FACTURAS);
}

function updateFactura(numero, updates) {
  const index = FACTURAS.findIndex(f => f.numero === numero);
  if (index !== -1) {
    FACTURAS[index] = { ...FACTURAS[index], ...updates };
    return saveToStorage(STORAGE_KEYS.FACTURAS, FACTURAS);
  }
  return false;
}

function deleteFactura(numero) {
  const index = FACTURAS.findIndex(f => f.numero === numero);
  if (index !== -1) {
    FACTURAS.splice(index, 1);
    return saveToStorage(STORAGE_KEYS.FACTURAS, FACTURAS);
  }
  return false;
}

function getFactura(numero) {
  return FACTURAS.find(f => f.numero === numero) || null;
}

// ── FUNCIONES DE IMPORTACIÓN/EXPORTACIÓN ──────────────────
function exportData() {
  const data = {
    registros: REGS,
    libTimes: LIB_TIMES,
    pncTracking: PNC_TRACKING,
    facturas: FACTURAS,
    exportDate: new Date().toISOString(),
    version: '1.0'
  };
  return JSON.stringify(data, null, 2);
}

function importData(jsonString) {
  try {
    const data = JSON.parse(jsonString);

    if (data.registros && Array.isArray(data.registros)) {
      REGS = data.registros;
      saveToStorage(STORAGE_KEYS.REGISTROS, REGS);
    }

    if (data.libTimes && Array.isArray(data.libTimes)) {
      LIB_TIMES = data.libTimes;
      saveToStorage(STORAGE_KEYS.LIB_TIMES, LIB_TIMES);
    }

    if (data.pncTracking && Array.isArray(data.pncTracking)) {
      PNC_TRACKING = data.pncTracking;
      saveToStorage(STORAGE_KEYS.PNC_TRACKING, PNC_TRACKING);
    }

    if (data.facturas && Array.isArray(data.facturas)) {
      FACTURAS = data.facturas;
      saveToStorage(STORAGE_KEYS.FACTURAS, FACTURAS);
    }

    return { success: true, message: 'Datos importados correctamente' };
  } catch (error) {
    return { success: false, message: `Error al importar datos: ${error.message}` };
  }
}

function resetToSeedData() {
  REGS = [...SEED_DATA.registros];
  LIB_TIMES = [...SEED_DATA.libTimes];
  PNC_TRACKING = [...SEED_DATA.pncTracking];
  FACTURAS = [...SEED_DATA.facturas];

  saveToStorage(STORAGE_KEYS.REGISTROS, REGS);
  saveToStorage(STORAGE_KEYS.LIB_TIMES, LIB_TIMES);
  saveToStorage(STORAGE_KEYS.PNC_TRACKING, PNC_TRACKING);
  saveToStorage(STORAGE_KEYS.FACTURAS, FACTURAS);

  return { success: true, message: 'Datos restaurados a valores iniciales' };
}

// ── ETAPAS Y CRITERIOS ───────────────────────────────────
const ET = {
  lib1:  { label:'Lib-1 · Recepción', dot:'d-l1',  next:null    },
  orden: { label:'Orden de Fabricación', dot:'d-ord', next:'lib2'  },
  lib2:  { label:'Lib-2 · Soldadura',   dot:'d-l2',  next:'lib3'  },
  lib3:  { label:'Lib-3 · Ensamble',    dot:'d-l3',  next:null    },
  done:  { label:'Completado',          dot:'d-done', next:null    },
};

const C_SOLD  = ['Soldadura presenta apariencia uniforme conforme al tipo de cordón','Escoria expuesta','Cordón de soldadura con grietas','La fusión de la soldadura es completa','Imperfección en el cordón de la soldadura'];
const C_MET   = ['Cumple con medidas y especificaciones de acuerdo al plano','Cumple con las tolerancias dentro de parámetros','Abertura correcta','La forma uniforme del producto es la adecuada'];
const C_RECUB = ['Uniformidad del recubrimiento adecuada','Espesor de capa de zinc correcto','Sin excesos de zinc acumulado','No presenta imperfecciones como manchas de óxido, grumo y corrosión','El recubrimiento es completo'];
const C_ENS   = ['Los coples se encuentran correctamente posicionados y alineados','Cuña sin deformación y correctamente armada','Cabezales adecuadamente armados y atornillados','Tornillería completa y correctamente ajustada'];