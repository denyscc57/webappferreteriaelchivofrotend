import { api } from './ServicioBase';

export const loteService = {
  obtenerTodos: async () => {
    try {
      const response = await api.get('/lotes');
      return response.data;
    } catch (error) {
      console.error('Error obteniendo lotes:', error);
      throw error;
    }
  },

  obtenerConProductos: async () => {
    try {
      const response = await api.get('/lotes/con-productos');
      return response.data;
    } catch (error) {
      console.error('Error obteniendo lotes con productos:', error);
      throw error;
    }
  },

  obtenerPorId: async (id) => {
    try {
      const response = await api.get(`/lotes/${id}`);
      return response.data;
    } catch (error) {
      console.error('Error obteniendo lote por ID:', error);
      throw error;
    }
  },

  obtenerPorCodigo: async (codigo) => {
    try {
      const response = await api.get(`/lotes/codigo/${codigo}`);
      return response.data;
    } catch (error) {
      console.error('Error obteniendo lote por código:', error);
      throw error;
    }
  },

  buscar: async (termino) => {
    try {
      const response = await api.get(`/lotes/buscar?termino=${encodeURIComponent(termino)}`);
      return response.data;
    } catch (error) {
      console.error('Error buscando lotes:', error);
      throw error;
    }
  },

  crear: async (lote) => {
    try {
      const response = await api.post('/lotes', lote);
      return response.data;
    } catch (error) {
      console.error('Error creando lote:', error);
      throw error;
    }
  },

  actualizar: async (id, lote) => {
    try {
      const response = await api.put(`/lotes/${id}`, lote);
      return response.data;
    } catch (error) {
      console.error('Error actualizando lote:', error);
      throw error;
    }
  },

  eliminar: async (id) => {
    try {
      const response = await api.delete(`/lotes/${id}`);
      return response.data;
    } catch (error) {
      console.error('Error eliminando lote:', error);
      throw error;
    }
  },
 obtenerProductosPorLote: async (id) => {
  try {
    const response = await api.get(`/lotes/${id}/productos`);
    return response.data;
  } catch (error) {
    console.error('Error obteniendo productos por lote:', error);
    throw error;
  }
},
};

export default loteService;