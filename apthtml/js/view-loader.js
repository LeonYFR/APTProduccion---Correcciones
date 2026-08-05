// ──────────────────────────────────────────────────────────
// VIEW-LOADER.JS
// Carga las vistas parciales HTML dentro del contenedor principal.
// ──────────────────────────────────────────────────────────

const VIEW_PARTIALS = [
  'dashboard',
  'materiales',
  'proveedores',
  'factura',
  'seguimiento-lib1',
  'lib1',
  'orden',
  'lib2',
  'lib3',
  'registros',
  'reportes',
  'ordertracking',
  'chat',
  'seguimiento',
  'config'
];

// ── CARGA DE VISTAS ──────────────────────────────────────
function loadTextFile(url) {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open('GET', url, true);
    xhr.onreadystatechange = () => {
      if (xhr.readyState !== XMLHttpRequest.DONE) return;
      if (xhr.status === 200 || xhr.status === 0) {
        resolve(xhr.responseText);
      } else {
        reject(new Error(`No se pudo cargar ${url} (status ${xhr.status})`));
      }
    };
    xhr.onerror = () => reject(new Error(`Error de red al cargar ${url}`));
    xhr.send();
  });
}

async function loadViewPartials() {
  const root = document.getElementById('views-root');
  if (!root) return;

  const chunks = await Promise.all(
    VIEW_PARTIALS.map(async (name) => {
      const url = `views/${name}.html`;
      try {
        const response = await fetch(url, { cache: 'no-store' });
        if (!response.ok) {
          throw new Error(`No se pudo cargar ${url}`);
        }
        return response.text();
      } catch (fetchError) {
        console.warn(`fetch() falló para ${url}, intentando fallback con XMLHttpRequest...`, fetchError);
        return loadTextFile(url);
      }
    })
  );

  root.innerHTML = chunks.join('\n');
}

window.__viewsReady = loadViewPartials().catch((error) => {
  console.error('Error cargando vistas parciales:', error);
  const root = document.getElementById('views-root');
  if (root) {
    root.innerHTML = '<div class="tbl-wrap"><div class="tbl-hdr"><div class="pf-title">ERROR</div></div><div style="padding:14px;color:#b91c1c">No se pudieron cargar las vistas.</div></div>';
  }
});
