(function(global){
  function setMessage(text, isError = false){
    const el = document.getElementById('apiConfigMessage');
    if(!el) return;
    el.textContent = text;
    el.style.color = isError ? '#b91c1c' : '#166534';
  }

  async function testApiConnection(){
    const input = document.getElementById('apiBaseUrlInput');
    if(!input) return;

    const previous = global.APT.config.getApiBaseUrl();
    const next = global.APT.config.setApiBaseUrl(input.value);
    input.value = next;

    try {
      await global.APT.client.BaseApi.get('/health');
      setMessage('Conexion correcta con ' + next);
    } catch (error) {
      global.APT.config.setApiBaseUrl(previous);
      input.value = previous;
      setMessage('No se pudo conectar con ' + next, true);
    }
  }

  function saveApiBaseUrl(){
    const input = document.getElementById('apiBaseUrlInput');
    if(!input) return;
    const saved = global.APT.config.setApiBaseUrl(input.value);
    input.value = saved;
    setMessage('IP/URL guardada: ' + saved);
  }

  function resetApiBaseUrl(){
    const value = global.APT.config.resetApiBaseUrl();
    const input = document.getElementById('apiBaseUrlInput');
    if(input) input.value = value;
    setMessage('IP/URL restaurada: ' + value);
  }

  function initBackendConfig(){
    const input = document.getElementById('apiBaseUrlInput');
    if(!input || input.dataset.bound === 'true') return;
    input.dataset.bound = 'true';
    input.value = global.APT.config.getApiBaseUrl();

    document.getElementById('btnSaveApiBaseUrl')?.addEventListener('click', saveApiBaseUrl);
    document.getElementById('btnTestApiBaseUrl')?.addEventListener('click', testApiConnection);
    document.getElementById('btnResetApiBaseUrl')?.addEventListener('click', resetApiBaseUrl);
  }

  global.initBackendConfig = initBackendConfig;
  global.saveApiBaseUrl = saveApiBaseUrl;
  global.testApiConnection = testApiConnection;
  global.resetApiBaseUrl = resetApiBaseUrl;

  document.addEventListener('DOMContentLoaded', () => {
    setTimeout(initBackendConfig, 300);
  });

  if(global.__viewsReady && typeof global.__viewsReady.then === 'function'){
    global.__viewsReady.then(initBackendConfig).catch(() => {});
  }

  const observer = new MutationObserver(() => initBackendConfig());
  document.addEventListener('DOMContentLoaded', () => {
    const root = document.getElementById('views-root');
    if(root){
      observer.observe(root, { childList: true, subtree: true });
    }
  });
})(window);
