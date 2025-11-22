import { api } from './ServicioBase';

export const cajaService = {
  // Operaciones de caja (POST/PUT - con id_usuario en body)
  abrirCaja: async (datosCaja) => {
    const response = await api.post('/caja/abrir', datosCaja);
    return response.data;
  },

  cerrarCaja: async (id, datosCierre) => {
    const response = await api.put(`/caja/cerrar/${id}`, datosCierre);
    return response.data;
  },

  // Operaciones de lectura (GET - con id_usuario en query params)
  obtenerCajaAbierta: async (id_usuario) => {
    const response = await api.get(`/caja/abierta?id_usuario=${id_usuario}`);
    return response.data;
  },

  obtenerCaja: async (id, id_usuario) => {
    const response = await api.get(`/caja/${id}?id_usuario=${id_usuario}`);
    return response.data;
  },

  obtenerCajas: async (filtros = {}) => {
    const params = new URLSearchParams();
    Object.keys(filtros).forEach(key => {
      if (filtros[key] !== undefined && filtros[key] !== null) {
        params.append(key, filtros[key]);
      }
    });
    
    const response = await api.get(`/caja?${params}`);
    return response.data;
  },

  obtenerEstadisticas: async (id_usuario) => {
    const response = await api.get(`/caja/estadisticas?id_usuario=${id_usuario}`);
    return response.data;
  },
  obtenerUltimaCajaAbierta: async () => {
    try {
      const response = await api.get('/caja/ultima-abierta');
      return response.data;
    } catch (error) {
      console.error('Error obteniendo última caja abierta:', error);
      
      // Si no hay caja abierta, el servidor devuelve 404
      if (error.response?.status === 404) {
        throw new Error('No hay caja abierta');
      }
      
      throw error;
    }
  },
};