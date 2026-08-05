(function(global){
  const api = global.APT.client.BaseApi;
  const endpoints = global.APT.client.endpoints.recepcion.proveedores;
  const ubicacionEndpoints = global.APT.client.endpoints.recepcion.ubicacion;
  const mapper = global.APT.model.recepcion.ProveedorModel;

  async function listar(skip = 0, limit = 10){
    const data = await api.get(endpoints.listar(skip, limit));
    return data.map(mapper.proveedorFromApi);
  }

  function obtenerResumen(){
    return api.get(endpoints.resumen());
  }

  function obtenerSiguienteCodigo(){
    return api.get(endpoints.siguienteCodigo());
  }

  async function buscar(search){
    const query = String(search || '').trim();
    if(!query) return listar();
    const data = await api.get(endpoints.buscar(query));
    return data.map(mapper.proveedorFromApi);
  }

  async function obtener(idProveedor){
    return mapper.proveedorFromApi(await api.get(endpoints.obtener(idProveedor)));
  }

  async function listarFacturas(idProveedor){
    const data = await api.get(endpoints.facturas(idProveedor));
    return data.map(mapper.facturaProveedorFromApi);
  }

  function crear(payload){
    return api.post(endpoints.crear(), payload);
  }

  function actualizar(idProveedor, payload){
    return api.put(endpoints.actualizar(idProveedor), payload);
  }

  function actualizarEstado(idProveedor, estadoProveedor){
    return api.patch(endpoints.actualizarEstado(idProveedor), {
      estado_proveedor: estadoProveedor
    });
  }

  function eliminar(idProveedor){
    return api.delete(endpoints.obtener(idProveedor));
  }

  function listarPaises(){
    return api.get(ubicacionEndpoints.paises());
  }

  function listarEstados(paisId){
    return api.get(ubicacionEndpoints.estados(paisId));
  }

  function listarCiudades(estadoId){
    return api.get(ubicacionEndpoints.ciudades(estadoId));
  }

  global.APT = global.APT || {};
  global.APT.services = global.APT.services || {};
  global.APT.services.recepcion = global.APT.services.recepcion || {};
  global.APT.services.recepcion.proveedores = {
    listar,
    obtenerResumen,
    obtenerSiguienteCodigo,
    buscar,
    obtener,
    listarFacturas,
    crear,
    actualizar,
    actualizarEstado,
    eliminar,
    listarPaises,
    listarEstados,
    listarCiudades
  };
})(window);
