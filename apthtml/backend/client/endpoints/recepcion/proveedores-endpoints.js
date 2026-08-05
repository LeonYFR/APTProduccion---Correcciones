(function(global){
  const BASE = '/recepcion/proveedores';

  global.APT = global.APT || {};
  global.APT.client = global.APT.client || {};
  global.APT.client.endpoints = global.APT.client.endpoints || {};
  global.APT.client.endpoints.recepcion = global.APT.client.endpoints.recepcion || {};
  global.APT.client.endpoints.recepcion.proveedores = {
    listar: (skip = 0, limit = 10) => `${BASE}?skip=${encodeURIComponent(skip)}&limit=${encodeURIComponent(limit)}`,
    resumen: () => `${BASE}/resumen`,
    siguienteCodigo: () => `${BASE}/siguiente-codigo`,
    buscar: (search) => `${BASE}/buscar?search=${encodeURIComponent(search)}`,
    obtener: (idProveedor) => `${BASE}/${encodeURIComponent(idProveedor)}`,
    crear: () => BASE,
    actualizar: (idProveedor) => `${BASE}/${encodeURIComponent(idProveedor)}`,
    actualizarEstado: (idProveedor) => `${BASE}/${encodeURIComponent(idProveedor)}/estado`,
    facturas: (idProveedor) => `${BASE}/${encodeURIComponent(idProveedor)}/facturas`
  };
})(window);
