(function(global){
  function formatDate(value){
    if(!value) return '';
    const date = new Date(value);
    if(Number.isNaN(date.getTime())) return String(value);
    return date.toLocaleDateString('es-MX');
  }

  function formatCurrency(value){
    const number = Number(value || 0);
    return number.toLocaleString('es-MX', {
      style: 'currency',
      currency: 'MXN'
    });
  }

  function proveedorFromApi(item){
    const rawState = String(item.estado_proveedor || '').trim().toUpperCase();
    const state = rawState === 'I' || rawState === 'INACTIVO'
      ? 'INACTIVO'
      : 'ACTIVO';
    return {
      id: item.idProveedor,
      code: String(item.codigo_proveedor ?? ''),
      name: item.nombre_proveedor || '',
      address: item.direccion || '',
      city: item.nombre_ciudad || '',
      cityId: item.idCiudad ?? null,
      region: item.nombre_estado || '',
      regionId: item.idEstado ?? null,
      country: item.nombre_pais || '',
      countryId: item.idPais ?? null,
      phone: item.telefono || '',
      state,
      rawState,
      date: formatDate(item.fecha_registro),
      desc: 'Proveedor registrado para materiales y suministros.',
      invoices: []
    };
  }

  function facturaProveedorFromApi(item){
    return {
      id: 'FAC-' + String(item.num_factura ?? '').padStart(6, '0'),
      date: formatDate(item.fecha_factura),
      amount: formatCurrency(item.total_factura),
      raw: item
    };
  }

  global.APT = global.APT || {};
  global.APT.model = global.APT.model || {};
  global.APT.model.recepcion = global.APT.model.recepcion || {};
  global.APT.model.recepcion.ProveedorModel = {
    proveedorFromApi,
    facturaProveedorFromApi
  };
})(window);
