import { api } from './ServicioBase';
import { cajaService } from './ServicioCaja'; // Importar el servicio de caja

export const ventaService = {
  crear: async (ventaData) => {
    try {
      // Primero obtener la última caja abierta
      const cajaAbierta = await cajaService.obtenerUltimaCajaAbierta();
      
      // Verificar que hay una caja abierta
      if (!cajaAbierta || !cajaAbierta.ca_id) {
        throw new Error('No se puede realizar la venta. No hay caja abierta en el sistema.');
      }

      // Agregar el ID de la caja a los datos de la venta
      const datosConCaja = {
        ...ventaData,
        id_caja: cajaAbierta.ca_id
      };

      console.log('Enviando datos de venta (con caja):', datosConCaja);
      const response = await api.post('/ventas/venta', datosConCaja);
      return response.data;
    } catch (error) {
      console.error('Error en ventaService.crear:', error);
      
      // Manejar específicamente el error de caja cerrada
      if (error.response?.data?.error?.includes('caja')) {
        throw new Error('No se puede realizar la venta. ' + error.response.data.error);
      }
      
      // Manejar errores de no encontrar caja abierta
      if (error.message.includes('No hay caja abierta')) {
        throw new Error('No se puede realizar la venta. No hay caja abierta en el sistema.');
      }
      
      throw error;
    }
  },

  obtenerTodas: async (filtros = {}) => {
    try {
      console.log('Obteniendo ventas con filtros:', filtros);
      const params = new URLSearchParams();
      Object.keys(filtros).forEach(key => {
        if (filtros[key]) params.append(key, filtros[key]);
      });
      
      const response = await api.get(`/ventas/venta?${params}`);
      return response.data;
    } catch (error) {
      console.error('Error en ventaService.obtenerTodas:', error);
      throw error;
    }
  },

  obtenerPorId: async (id) => {
    try {
      console.log('Obteniendo venta ID:', id);
      const response = await api.get(`/ventas/venta/${id}`);
      return response.data;
    } catch (error) {
      console.error('Error en ventaService.obtenerPorId:', error);
      throw error;
    }
  },

  obtenerEstadisticas: async () => {
    try {
      console.log('Obteniendo estadísticas de ventas');
      const response = await api.get('/ventas/venta/estadisticas');
      return response.data;
    } catch (error) {
      console.error('Error en ventaService.obtenerEstadisticas:', error);
      throw error;
    }
  }
};

export default ventaService;