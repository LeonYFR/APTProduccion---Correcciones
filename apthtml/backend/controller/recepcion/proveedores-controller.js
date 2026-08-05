(function (global) {
    const APT = global.APT || (global.APT = {});
    APT.controller = APT.controller || {};
    APT.controller.recepcion = APT.controller.recepcion || {};

    function getService() {
        return APT.services.recepcion.proveedores;
    }

    APT.controller.recepcion.proveedores = {
        listar(skip = 0, limit = 10) {
            return getService().listar(skip, limit);
        },

        obtenerResumen() {
            return getService().obtenerResumen();
        },

        obtenerSiguienteCodigo() {
            return getService().obtenerSiguienteCodigo();
        },

        buscar(search) {
            return getService().buscar(search);
        },

        obtener(proveedorId) {
            return getService().obtener(proveedorId);
        },

        listarFacturas(proveedorId) {
            return getService().listarFacturas(proveedorId);
        },

        crear(payload) {
            return getService().crear(payload);
        },

        actualizar(proveedorId, payload) {
            return getService().actualizar(proveedorId, payload);
        },

        actualizarEstado(proveedorId, estado) {
            return getService().actualizarEstado(proveedorId, estado);
        },

        eliminar(proveedorId) {
            return getService().eliminar(proveedorId);
        },

        listarPaises() {
            return getService().listarPaises();
        },

        listarEstados(paisId) {
            return getService().listarEstados(paisId);
        },

        listarCiudades(estadoId) {
            return getService().listarCiudades(estadoId);
        },
    };
})(window);
