import { api } from './ServicioBase';

export const reportesService = {
 

  obtenerProductosPorLote: async (idLote) => {
    const params = {};
    if (idLote) params.lote = idLote;
    
    try {
      const response = await api.get('/reportes/productos/lote', { params });
      return response.data;
    } catch (error) {
      console.error('Error en obtenerProductosPorLote:', error);
      throw error;
    }
  },

   obtenerProductosPorLoteYFecha: async (idLote, fechaInicio, fechaFin) => {
    const params = new URLSearchParams();
    if (idLote) params.append('lote', idLote);
    if (fechaInicio) params.append('fecha_inicio', fechaInicio);
    if (fechaFin) params.append('fecha_fin', fechaFin);
    
    try {
      // RUTA CORREGIDA: usa /productos/lote-fecha en lugar de /productos/lote-fecha
      const response = await api.get(`/reportes/productos/lote-fecha?${params}`);
      return response.data;
    } catch (error) {
      console.error('Error en obtenerProductosPorLoteYFecha:', error);
      throw error;
    }
  },
  
  obtenerVentasPorFecha: async (fechaInicio, fechaFin) => {
    const params = new URLSearchParams();
    if (fechaInicio) params.append('fecha_inicio', fechaInicio);
    if (fechaFin) params.append('fecha_fin', fechaFin);
    
    try {
      const response = await api.get(`/reportes/ventas/fecha?${params}`);
      return response.data;
    } catch (error) {
      console.error('Error en obtenerVentasPorFecha:', error);
      throw error;
    }
  },

  obtenerVentasGenerales: async () => {
    try {
      const response = await api.get('/reportes/ventas/generales');
      return response.data;
    } catch (error) {
      console.error('Error en obtenerVentasGenerales:', error);
      throw error;
    }
  },

  obtenerVentaPorFactura: async (factura) => {
    try {
      const response = await api.get(`/reportes/ventas/factura/${factura}`);
      return response.data;
    } catch (error) {
      console.error('Error en obtenerVentaPorFactura:', error);
      throw error;
    }
  },

  obtenerMovimientosInventario: async (tipo, fechaInicio, fechaFin) => {
    const params = new URLSearchParams();
    if (tipo && tipo !== 'todos') params.append('tipo', tipo);
    if (fechaInicio) params.append('fecha_inicio', fechaInicio);
    if (fechaFin) params.append('fecha_fin', fechaFin);
    
    try {
      const response = await api.get(`/reportes/inventario/movimientos?${params}`);
      return response.data;
    } catch (error) {
      console.error('Error en obtenerMovimientosInventario:', error);
      throw error;
    }
  },

  obtenerProductosPorVencimiento: async (fechaInicio, fechaFin) => {
    const params = new URLSearchParams();
    if (fechaInicio) params.append('fecha_inicio', fechaInicio);
    if (fechaFin) params.append('fecha_fin', fechaFin);
    
    try {
      const response = await api.get(`/reportes/productos/vencimiento?${params}`);
      return response.data;
    } catch (error) {
      console.error('Error en obtenerProductosPorVencimiento:', error);
      throw error;
    }
  },
};