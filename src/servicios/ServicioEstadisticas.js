import { api } from './ServicioBase';

export const estadisticasService = {
  obtenerResumen: async () => {
    try {
      const response = await api.get('/estadisticas/resumen');
      return response.data;
    } catch (error) {
      console.error('Error obteniendo resumen:', error);
      // Retornar valores por defecto en caso de error
      return {
        totalProductos: 0,
        totalVentasHoy: 0,
        totalUsuariosActivos: 0,
        productosStockBajo: 0
      };
    }
  },

  obtenerVentasSemana: async () => {
    try {
      const response = await api.get('/estadisticas/ventas-semana');
      return response.data;
    } catch (error) {
      console.error('Error obteniendo ventas de la semana:', error);
      return [];
    }
  },

  obtenerProductosPopulares: async (limit = 5) => {
    try {
      const response = await api.get(`/estadisticas/productos-populares?limit=${limit}`);
      return response.data;
    } catch (error) {
      console.error('Error obteniendo productos populares:', error);
      return [];
    }
  },

  obtenerEstadisticasMensuales: async () => {
    try {
      const response = await api.get('/estadisticas/estadisticas-mensuales');
      return response.data;
    } catch (error) {
      console.error('Error obteniendo estadísticas mensuales:', error);
      return [];
    }
  },

  obtenerAlertas: async () => {
    try {
      const response = await api.get('/estadisticas/alertas');
      return response.data;
    } catch (error) {
      console.error('Error obteniendo alertas:', error);
      return {
        stock_bajo: 0,
        proximos_vencer: 0,
        vencidos: 0
      };
    }
  }
};