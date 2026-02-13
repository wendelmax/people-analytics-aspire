import axios, { AxiosInstance, AxiosError } from 'axios';

const USE_MOCK = import.meta.env.VITE_USE_MOCK === 'true';
const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000/api';

const apiClient: AxiosInstance = axios.create({
  baseURL: API_URL,
  timeout: parseInt(import.meta.env.VITE_API_TIMEOUT || '30000'),
  headers: {
    'Content-Type': 'application/json',
  },
});

// Usar mockService diretamente quando USE_MOCK=true
if (USE_MOCK) {
  console.log('🔧 Mock mode enabled - Using mock service');

  // Cache do mockService para evitar múltiplos imports
  let mockServiceCache: typeof import('./mockService')['mockService'] | null = null;

  // Interceptar requisições para usar mock
  apiClient.interceptors.request.use(async (config) => {
    if (USE_MOCK) {
      console.log('🎯 Mock request:', config.method?.toUpperCase(), config.url);

      try {
        // Carregar mockService dinamicamente apenas quando necessário
        if (!mockServiceCache) {
          const module = await import('./mockService');
          mockServiceCache = module.mockService;
        }

        const result = await mockServiceCache.request({
          method: config.method?.toUpperCase() as 'GET' | 'POST' | 'PUT' | 'DELETE',
          url: config.url!,
          data: config.data,
          ...config
        });
        console.log('✅ Mock response for', config.url, ':', Array.isArray(result) ? `Array[${result.length}]` : typeof result);

        // Retornar resposta mockada no formato do Axios
        return {
          ...config,
          adapter: () => Promise.resolve({
            data: result,
            status: 200,
            statusText: 'OK',
            headers: {},
            config,
          }),
        };
      } catch (error) {
        console.error('❌ Mock error for', config.url, ':', error);
        throw error;
      }
    }
    return config;
  });
}

apiClient.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('authToken');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

apiClient.interceptors.response.use(
  (response) => response.data,
  (error: AxiosError) => {
    if (error.code === 'ERR_NETWORK' || error.message === 'Network Error') {
      const url = error.config?.baseURL ?? API_URL;
      console.warn(
        `API indisponivel (${url}). Verifique se o backend esta rodando (ex.: podman compose up -d) e se a URL esta correta em VITE_API_URL.`
      );
    }
    if (error.response?.status === 401) {
      localStorage.removeItem('authToken');
      window.location.href = '/login';
    }
    if (error.response?.status === 403) {
    }
    return Promise.reject(error);
  }
);

if (USE_MOCK) {
  localStorage.setItem('authToken', 'mock-token-123');
}

export default apiClient;

