(function(global){
  const STORAGE_KEY = 'apt-api-base-url';
  const DEFAULT_API_BASE_URL = 'http://192.168.0.151:8000';

  function normalizeBaseUrl(value){
    const cleaned = String(value || '').trim().replace(/\/+$/, '');
    return cleaned || DEFAULT_API_BASE_URL;
  }

  function getApiBaseUrl(){
    return normalizeBaseUrl(
      localStorage.getItem(STORAGE_KEY) ||
      global.APT_API_BASE_URL ||
      DEFAULT_API_BASE_URL
    );
  }

  function setApiBaseUrl(value){
    const normalized = normalizeBaseUrl(value);
    localStorage.setItem(STORAGE_KEY, normalized);
    global.APT_API_BASE_URL = normalized;
    return normalized;
  }

  function resetApiBaseUrl(){
    localStorage.removeItem(STORAGE_KEY);
    global.APT_API_BASE_URL = DEFAULT_API_BASE_URL;
    return DEFAULT_API_BASE_URL;
  }

  global.APT = global.APT || {};
  global.APT.config = {
    STORAGE_KEY,
    DEFAULT_API_BASE_URL,
    getApiBaseUrl,
    setApiBaseUrl,
    resetApiBaseUrl
  };
  global.APT_API_BASE_URL = getApiBaseUrl();
})(window);
