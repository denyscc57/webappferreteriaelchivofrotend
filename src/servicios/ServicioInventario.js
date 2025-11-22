import { api } from './ServicioBase';

export const inventarioService = {
  // Movimientos
  registrarMovimiento: async (movimiento) => {
    const response = await api.post('/inventario/movimientos', movimiento);
    return response.data;
  },

  obtenerMovimientos: async (filtros = {}) => {
    const params = new URLSearchParams();
    Object.keys(filtros).forEach(key => {
      if (filtros[key]) params.append(key, filtros[key]);
    });
    
    const response = await api.get(`/inventario/movimientos?${params}`);
    return response.data;
  },

  obtenerMovimiento: async (id) => {
    const response = await api.get(`/inventario/movimientos/${id}`);
    return response.data;
  },

  // Historial y kardex
  obtenerHistorialProducto: async (idProducto) => {
    const response = await api.get(`/inventario/producto/${idProducto}/historial`);
    return response.data;
  },

  obtenerKardexProducto: async (idProducto) => {
    const response = await api.get(`/inventario/producto/${idProducto}/kardex`);
    return response.data;
  },

  // Alertas
  obtenerAlertasStockBajo: async () => {
    const response = await api.get('/inventario/alertas/stock-bajo');
    return response.data;
  },

  obtenerProductosProximosVencer: async () => {
    const response = await api.get('/inventario/alertas/vencimiento');
    return response.data;
  },

  // Estadísticas
  obtenerEstadisticas: async () => {
    const response = await api.get('/inventario/estadisticas');
    return response.data;
  }
};