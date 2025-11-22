import { api } from './ServicioBase';

export const unidadMedidaService = {
  obtenerTodos: async () => {
    try {
      const response = await api.get('/unidadesmedidas');
      return response.data;
    } catch (error) {
      console.error('Error obteniendo unidadesmedidasida:', error);
      throw error;
    }
  },

  obtenerPorId: async (id) => {
    try {
      const response = await api.get(`/unidadesmedidas/${id}`);
      return response.data;
    } catch (error) {
      console.error('Error obteniendo unidad por ID:', error);
      throw error;
    }
  },

  buscar: async (termino) => {
    try {
      const response = await api.get(`/unidadesmedidas/buscar?termino=${encodeURIComponent(termino)}`);
      return response.data;
    } catch (error) {
      console.error('Error buscandor unidades de medidas');
      throw error;
    }
  },

  crear: async (unidad) => {
    try {
      const response = await api.post('/unidadesmedidas', unidad);
      return response.data;
    } catch (error) {
      console.error('Error creando unidad:', error);
      throw error;
    }
  },

  actualizar: async (id, unidad) => {
    try {
      const response = await api.put(`/unidadesmedidas/${id}`, unidad);
      return response.data;
    } catch (error) {
      console.error('Error actualizando unidad:', error);
      throw error;
    }
  },

  eliminar: async (id) => {
    try {
      const response = await api.delete(`/unidadesmedidas/${id}`);
      return response.data;
    } catch (error) {
      console.error('Error eliminando unidad:', error);
      throw error;
    }
  }
};

export default unidadMedidaService;