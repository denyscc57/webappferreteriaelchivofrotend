import { api } from './ServicioBase';

export const proveedorService = {
  obtenerTodos: async () => {
    try {
      const response = await api.get('/proveedores');
      return response.data;
    } catch (error) {
      console.error('Error obteniendo proveedores:', error);
      throw error;
    }
  },

  obtenerPorId: async (id) => {
    try {
      const response = await api.get(`/proveedores/${id}`);
      return response.data;
    } catch (error) {
      console.error('Error obteniendo proveedor por ID:', error);
      throw error;
    }
  },

  obtenerPorIdentificacion: async (identificacion) => {
    try {
      const response = await api.get(`/proveedores/identificacion/${identificacion}`);
      return response.data;
    } catch (error) {
      console.error('Error obteniendo proveedor por identificación:', error);
      throw error;
    }
  },

  buscar: async (termino) => {
    try {
      const response = await api.get(`/proveedores/buscar?termino=${encodeURIComponent(termino)}`);
      return response.data;
    } catch (error) {
      console.error('Error buscando proveedores:', error);
      throw error;
    }
  },

  crear: async (proveedor) => {
    try {
      const response = await api.post('/proveedores', proveedor);
      return response.data;
    } catch (error) {
      console.error('Error creando proveedor:', error);
      throw error;
    }
  },

  actualizar: async (id, proveedor) => {
    try {
      const response = await api.put(`/proveedores/${id}`, proveedor);
      return response.data;
    } catch (error) {
      console.error('Error actualizando proveedor:', error);
      throw error;
    }
  },

  eliminar: async (id) => {
    try {
      const response = await api.delete(`/proveedores/${id}`);
      return response.data;
    } catch (error) {
      console.error('Error eliminando proveedor:', error);
      throw error;
    }
  }
};

export default proveedorService;