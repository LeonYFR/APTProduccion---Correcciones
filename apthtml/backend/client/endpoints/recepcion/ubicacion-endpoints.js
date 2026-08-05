(function(global){
  const BASE = '/recepcion/ubicacion';

  global.APT = global.APT || {};
  global.APT.client = global.APT.client || {};
  global.APT.client.endpoints = global.APT.client.endpoints || {};
  global.APT.client.endpoints.recepcion = global.APT.client.endpoints.recepcion || {};
  global.APT.client.endpoints.recepcion.ubicacion = {
    paises: () => `${BASE}/paises`,
    estados: (paisId) => paisId ? `${BASE}/estados?pais_id=${encodeURIComponent(paisId)}` : `${BASE}/estados`,
    ciudades: (estadoId) => estadoId ? `${BASE}/ciudades?estado_id=${encodeURIComponent(estadoId)}` : `${BASE}/ciudades`
  };
})(window);
