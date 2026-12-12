class ApiError extends Error {
  constructor(message, code = 'REQUEST_FAILED') {
    super(message);
    this.name = 'ApiError';
    this.code = code;
  }
}

/*
 * Google Apps Script web apps answer /exec with a 302 to script.googleusercontent.com, and only that
 * final response carries the CORS header. fetch follows the redirect by itself, so the request must:
 *  - use the default "cors" mode (no-cors makes the response unreadable);
 *  - send JSON as text/plain, which keeps it a "simple request" and skips the preflight Apps Script cannot answer;
 *  - omit credentials, otherwise the googleusercontent redirect is rejected for users signed in to Google.
 */
const apiClient = (() => {
  async function request(method, params, body) {
    const url = new URL(APP_CONFIG.apiUrl);
    Object.entries(params || {}).forEach(([key, value]) => url.searchParams.set(key, value));

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), APP_CONFIG.requestTimeoutMs);

    let response;
    try {
      response = await fetch(url.toString(), {
        method,
        redirect: 'follow',
        credentials: 'omit',
        cache: 'no-store',
        signal: controller.signal,
        headers: body ? { 'Content-Type': 'text/plain;charset=utf-8' } : undefined,
        body: body ? JSON.stringify(body) : undefined
      });
    } catch (err) {
      if (err.name === 'AbortError') {
        throw new ApiError('O servidor demorou para responder. Verifique sua conexão e tente novamente.', 'TIMEOUT');
      }
      throw new ApiError('Não foi possível conectar ao banco de dados. Verifique sua internet e tente novamente.', 'NETWORK');
    } finally {
      clearTimeout(timer);
    }

    const text = await response.text();
    let payload;
    try {
      payload = JSON.parse(text);
    } catch (err) {
      // An HTML answer means Google showed a sign-in or error page: the deployment is not set to "Anyone".
      throw new ApiError('O servidor respondeu em formato inesperado. Confira se a implantação do Apps Script está com acesso "Qualquer pessoa".', 'INVALID_RESPONSE');
    }

    if (!response.ok || !payload || payload.ok !== true) {
      throw new ApiError((payload && payload.error) || 'Não foi possível concluir a operação.', (payload && payload.code) || 'REQUEST_FAILED');
    }
    return payload;
  }

  return {
    get: (action, params = {}) => request('GET', Object.assign({ action }, params)),
    post: (action, data = {}) => request('POST', null, Object.assign({ action }, data))
  };
})();
