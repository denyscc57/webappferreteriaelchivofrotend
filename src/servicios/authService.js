import axios from 'axios';

//const API_URL = 'http://localhost:5000/api';
const API_URL = 'https://webappferreteriaelchivobackend-production-2935.up.railway.app/api';

// Configurar axios para incluir token en las peticiones
axios.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export const authService = {
  login: async (email, contrasena) => {
    const response = await axios.post(`${API_URL}/autenticacion/login`, {
      email,
      contrasena
    });
    return response.data;
  },

  verificarToken: async (token) => {
    const response = await axios.get(`${API_URL}/autenticacion/verificar`, {
      headers: { Authorization: `Bearer ${token}` }
    });
    return response.data;
  },

  logout: () => {
    localStorage.removeItem('token');
    delete axios.defaults.headers.common['Authorization'];
  }
};