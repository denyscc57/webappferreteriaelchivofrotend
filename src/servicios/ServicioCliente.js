import { api } from './ServicioBase';

export const clienteService = {
  obtenerTodos: async () => {
    try {
      const response = await api.get('/clientes');
      return response.data;
    } catch (error) {
      console.error('Error obteniendo clientes:', error);
      throw error;
    }
  },

  obtenerPorId: async (id) => {
    try {
      const response = await api.get(`/clientes/${id}`);
      return response.data;
    } catch (error) {
      console.error('Error obteniendo cliente por ID:', error);
      throw error;
    }
  },

  obtenerPorIdentificacion: async (identificacion) => {
    try {
      const response = await api.get(`/clientes/identificacion/${identificacion}`);
      return response.data;
    } catch (error) {
      console.error('Error obteniendo cliente por identificación:', error);
      throw error;
    }
  },

  buscar: async (termino) => {
    try {
      const response = await api.get(`/clientes/buscar?termino=${encodeURIComponent(termino)}`);
      return response.data;
    } catch (error) {
      console.error('Error buscando clientes:', error);
      throw error;
    }
  },

  crear: async (cliente) => {
    try {
      const response = await api.post('/clientes', cliente);
      return response.data;
    } catch (error) {
      console.error('Error creando cliente:', error);
      throw error;
    }
  },

  actualizar: async (id, cliente) => {
    try {
      const response = await api.put(`/clientes/${id}`, cliente);
      return response.data;
    } catch (error) {
      console.error('Error actualizando cliente:', error);
      throw error;
    }
  },

  eliminar: async (id) => {
    try {
      const response = await api.delete(`/clientes/${id}`);
      return response.data;
    } catch (error) {
      console.error('Error eliminando cliente:', error);
      throw error;
    }
  }
};

export default clienteService;