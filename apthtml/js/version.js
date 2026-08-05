// Carga version.json y muestra la version e historial del front.
(function(){
  function escapeHtml(value){
    return String(value ?? '')
      .replaceAll('&', '&amp;')
      .replaceAll('<', '&lt;')
      .replaceAll('>', '&gt;')
      .replaceAll('"', '&quot;')
      .replaceAll("'", '&#39;');
  }

  async function loadVersion(){
    try{
      const res = await fetch('version.json?v=' + Date.now(), {cache: 'no-store'});
      if(!res.ok) return;
      const data = await res.json();

      const versionEl = document.getElementById('appVersion');
      if(versionEl && data.version) versionEl.textContent = 'v' + data.version;

      const dateEl = document.getElementById('appVersionDate');
      if(dateEl) dateEl.textContent = data.updatedAt ? ' | Actualizado: ' + data.updatedAt : '';

      const logEl = document.getElementById('appChangeLog');
      if(logEl){
        const changes = Array.isArray(data.changes) ? data.changes : [];
        if(!changes.length){
          logEl.innerHTML = '<div class="cfg-desc">Sin cambios documentados.</div>';
          return;
        }

        logEl.innerHTML = changes.slice(0, 6).map((entry) => {
          const items = Array.isArray(entry.items) ? entry.items : [];
          return `
            <div class="cfg-version-entry">
              <div class="cfg-version-head">
                <div class="cfg-version-meta">
                  <strong>v${escapeHtml(entry.version || data.version || '')}</strong>
                  ${entry.area ? `<span class="cfg-version-area">${escapeHtml(entry.area)}</span>` : ''}
                </div>
                <span>${escapeHtml(entry.date || '')}</span>
              </div>
              <ul>${items.map(item => `<li>${escapeHtml(item)}</li>`).join('')}</ul>
            </div>
          `;
        }).join('');
      }
    }catch(e){
      // La version no debe bloquear la app si falla el fetch.
    }
  }

  async function startVersionLoader(){
    if(window.__viewsReady) await window.__viewsReady;
    loadVersion();
  }

  window.loadVersionInfo = loadVersion;
  startVersionLoader();
  setInterval(loadVersion, 20000);
})();
