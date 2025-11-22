import { api } from './ServicioBase';

export const productoService = {
  obtenerTodos: async () => {
    try {
      const response = await api.get('/productos');
      return response.data;
    } catch (error) {
      console.error('Error obteniendo productos:', error);
      throw error;
    }
  },

  obtenerPorId: async (id) => {
    try {
      const response = await api.get(`/productos/${id}`);
      return response.data;
    } catch (error) {
      console.error('Error obteniendo producto por ID:', error);
      throw error;
    }
  },

  buscar: async (termino) => {
    try {
      const response = await api.get(`/productos/buscar?termino=${encodeURIComponent(termino)}`);
      return response.data;
    } catch (error) {
      console.error('Error buscando productos:', error);
      throw error;
    }
  },

  obtenerPorCategoria: async (categoria) => {
    try {
      const response = await api.get(`/productos/categoria/${encodeURIComponent(categoria)}`);
      return response.data;
    } catch (error) {
      console.error('Error obteniendo productos por categoría:', error);
      throw error;
    }
  },

  crear: async (producto) => {
    try {
      const response = await api.post('/productos', producto);
      return response.data;
    } catch (error) {
      console.error('Error creando producto:', error);
      throw error;
    }
  },

  actualizar: async (id, producto) => {
    try {
      const response = await api.put(`/productos/${id}`, producto);
      return response.data;
    } catch (error) {
      console.error('Error actualizando producto:', error);
      throw error;
    }
  },

  eliminar: async (id) => {
    try {
      const response = await api.delete(`/productos/${id}`);
      return response.data;
    } catch (error) {
      console.error('Error eliminando producto:', error);
      throw error;
    }
  },

  // Nuevos métodos para verificación de uso
  verificarUsoEnVentas: async (id) => {
    try {
      const response = await api.get(`/productos/${id}/verificar-ventas`);
      return response.data;
    } catch (error) {
      console.error('Error verificando uso en ventas:', error);
      throw error;
    }
  },

  verificarUsoEnInventario: async (id) => {
    try {
      const response = await api.get(`/productos/${id}/verificar-inventario`);
      return response.data;
    } catch (error) {
      console.error('Error verificando uso en inventario:', error);
      throw error;
    }
  },

  obtenerUnidadesMedida: async () => {
    try {
      const response = await api.get('/unidadesmedidas');
      return response.data;
    } catch (error) {
      console.error('Error obteniendo unidades de medida:', error);
      throw error;
    }
  },
};