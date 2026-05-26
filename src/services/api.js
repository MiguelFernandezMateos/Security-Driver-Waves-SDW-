import axios from 'axios';

// ─── Instancia base de Axios ──────────────────────────────────────────────────
const api = axios.create({
  baseURL: 'http://localhost:3000/api',
  headers: {
    'Content-Type': 'application/json',
  },
});

// ─── Interceptor de Request: inyecta JWT desde localStorage ──────────────────
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('sdw_token');
    if (token) {
      config.headers['Authorization'] = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// ─── Interceptor de Response: manejo global de errores 401 ───────────────────
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('sdw_token');
      localStorage.removeItem('sdw_user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// ─── Servicios de Autenticación ───────────────────────────────────────────────
export const authService = {
  /**
   * POST /api/auth/login
   * @param {string} email
   * @param {string} password
   * @returns {Promise} { token, user }
   */
  login: (email, password) =>
    api.post('/auth/login', { email, password }),
};

// ─── Servicios de Carreteras ──────────────────────────────────────────────────
export const roadsService = {
  /**
   * GET /api/roads
   * @returns {Promise} Array de carreteras disponibles
   */
  getRoads: () => api.get('/roads'),
};

// ─── Servicios de Sesiones ────────────────────────────────────────────────────
export const sessionsService = {
  /**
   * POST /api/sessions
   * Genera un reporte fusionado: clima + tráfico + incidentes
   * Requiere token JWT (inyectado automáticamente por el interceptor)
   * @param {string} roadId - ID de la carretera
   * @returns {Promise} { weather, carVolume, avgSpeed, incidents, ... }
   */
  createSession: (roadId) =>
    api.post('/sessions', { roadId }),
};

export default api;
