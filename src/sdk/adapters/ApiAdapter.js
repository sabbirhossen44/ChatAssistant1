
export class ApiAdapter {
  constructor(config = {}) {
    this.config = {};
    this.configure(config);
  }

  configure(config = {}) {
    const currentHeaders = this.config.headers;
    const incomingHeaders = config.headers;

    let headers = currentHeaders || {};

    if (incomingHeaders !== undefined) {
      if (typeof incomingHeaders === 'function') {
        headers = incomingHeaders;
      } else if (typeof currentHeaders === 'function') {
        headers = async () => ({
          ...(await currentHeaders()),
          ...incomingHeaders,
        });
      } else {
        headers = {
          ...(currentHeaders || {}),
          ...incomingHeaders,
        };
      }
    }

    this.config = {
      ...this.config,
      ...config,
      endpoints: {
        ...this.config.endpoints,
        ...config.endpoints,
      },
      methods: {
        ...this.config.methods,
        ...config.methods,
      },
      headers,
    };

    return this;
  }

  async getHeaders() {
    const configuredHeaders =
      typeof this.config.headers === 'function'
        ? await this.config.headers()
        : this.config.headers || {};

    return {
      Accept: 'application/json',
      ...configuredHeaders,
    };
  }

  async request(endpoint, options = {}) {
    const baseUrl = this.config.baseUrl;

    if (!baseUrl) {
      throw new Error('ChatAssistant: API baseUrl is required');
    }

    if (!endpoint) {
      throw new Error('ChatAssistant: API endpoint is required');
    }

    const url = new URL(
      `${baseUrl.replace(/\/+$/, '')}/${endpoint.replace(/^\/+/, '')}`
    );

    if (options.params) {
      Object.entries(options.params).forEach(([key, value]) => {
        if (value !== undefined && value !== null) {
          url.searchParams.set(key, String(value));
        }
      });
    }

    const headers = options.auth === false
      ? { Accept: 'application/json' }
      : await this.getHeaders();

    if (options.body !== undefined) {
      headers['Content-Type'] = 'application/json';
    }

    const controller = new AbortController();

    const timeout = setTimeout(
      () => controller.abort(),
      this.config.timeout || 15000
    );

    try {
      const response = await fetch(url, {
        method: options.method || 'GET',

        headers: {
          ...headers,
          ...options.headers,
        },

        credentials: this.config.credentials || 'omit',
        signal: controller.signal,

        ...(options.body !== undefined
          ? { body: JSON.stringify(options.body) }
          : {}),
      });

      const contentType =
        response.headers.get('content-type') || '';

      const result = contentType.includes('application/json')
        ? await response.json()
        : await response.text();

      if (!response.ok) {
        const error = new Error(
          result?.message ||
          `API request failed with status ${response.status}`
        );

        error.status = response.status;
        error.response = result;

        throw error;
      }

      return result;

    } catch (error) {
      if (error.name === 'AbortError') {
        throw new Error('ChatAssistant: API request timed out');
      }

      throw error;

    } finally {
      clearTimeout(timeout);
    }
  }

  signupAffiliate(payload = {}) {
    const endpoint = this.config.endpoints?.affiliateSignup;

    if (!endpoint) {
      throw new Error(
        'ChatAssistant: Affiliate signup endpoint is not configured'
      );
    }

    return this.request(endpoint, {
      method: this.config.methods?.affiliateSignup || 'POST',
      body: payload,
      auth: false,
    });
  }

  getConversations(params = {}) {
    return this.request(
      this.config.endpoints?.conversations,
      { params }
    );
  }

  getMessages(conversationId, params = {}) {
    return this.request(
      this.config.endpoints?.messages,
      {
        params: {
          conversationId,
          ...params,
        },
      }
    );
  }

  getChatMessages(params = {}) {
    const endpoint = this.config.endpoints?.messages;

    if (!endpoint) {
      throw new Error(
        'ChatAssistant: Messages endpoint is not configured'
      );
    }

    return this.request(endpoint, {
      method: this.config.methods?.messages || 'GET',
      params,
    });
  }


  sendMessage(payload = {}) {
    return this.request(
      this.config.endpoints?.sendMessage,
      {
        method: this.config.methods?.sendMessage || 'POST',
        body: payload,
      }
    );
  }
}
