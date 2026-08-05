# Backend del cliente HTML

Esta carpeta no es el servidor FastAPI. Es la capa cliente del frontend HTML.

Estructura:

- `config/`: configuracion del cliente, incluida la URL/IP del API.
- `client/`: cliente HTTP base y endpoints.
- `model/`: adaptadores de respuesta del API a objetos faciles de usar en la UI.
- `services/`: casos de uso que consume cada pantalla.
- `exception/`: errores del cliente API.
- `controller/`: fachada que deben consumir las pantallas HTML.

Flujo para proveedores:

1. `config/config.js` define `APT.config.getApiBaseUrl()`.
2. `client/base-api.js` ejecuta `fetch`.
3. `client/endpoints/recepcion/proveedores-endpoints.js` centraliza rutas.
4. `model/recepcion/proveedor-model.js` transforma respuestas del API.
5. `services/recepcion/proveedores-service.js` expone funciones como `listar`, `buscar` y `listarFacturas`.
6. `controller/recepcion/proveedores-controller.js` expone las acciones para la vista.
7. `js/proveedores.js` solo renderiza la pantalla y consume `APT.controller.recepcion.proveedores`.

La lista usa `skip` y `limit` para solicitar bloques de 10 proveedores. Los
contadores generales no se calculan con esa pagina: se consultan por separado
en `GET /recepcion/proveedores/resumen`, que devuelve el total de proveedores
y el total de activos de toda la base de datos.

La IP/base URL del servidor se cambia desde la pantalla de configuracion o directamente con:

```js
APT.config.setApiBaseUrl('http://localhost:8000');
```
