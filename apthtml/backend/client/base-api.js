(function(global){
  const ApiException = global.APT?.exception?.ApiException || Error;

  async function request(path, options = {}){
    const baseUrl = global.APT.config.getApiBaseUrl();
    const response = await fetch(baseUrl + path, {
      headers: {
        'Content-Type': 'application/json',
        ...(options.headers || {})
      },
      ...options
    });

    const contentType = response.headers.get('content-type') || '';
    const hasJson = contentType.includes('application/json');
    const data = hasJson ? await response.json() : await response.text();

    if(!response.ok){
      const message = data?.detail || data?.message || `Error ${response.status} al consultar ${path}`;
      throw new ApiException(message, response.status, data);
    }

    return data;
  }

  global.APT = global.APT || {};
  global.APT.client = global.APT.client || {};
  global.APT.client.BaseApi = {
    get: (path) => request(path),
    post: (path, body) => request(path, { method: 'POST', body: JSON.stringify(body) }),
    put: (path, body) => request(path, { method: 'PUT', body: JSON.stringify(body) }),
    patch: (path, body) => request(path, { method: 'PATCH', body: JSON.stringify(body) }),
    delete: (path) => request(path, { method: 'DELETE' })
  };
})(window);
