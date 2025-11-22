import React, { useState, useEffect } from 'react';
import { Alert } from 'react-bootstrap';
import Swal from 'sweetalert2';
import * as XLSX from 'xlsx';
import ComponenteReporteBase from './ComponenteReporteBase';
import { reportesService } from '../../servicios/ServicioReportes';

const ComponenteReporteVentasGenerales = () => {
  const [datos, setDatos] = useState([]);
  const [cargando, setCargando] = useState(false);
  const [total, setTotal] = useState(0);
  const [cantidad, setCantidad] = useState(0);
  const [error, setError] = useState('');

  const columnas = [
    { header: 'Factura', key: 'v_factura', width: 15 },
    { header: 'Fecha', key: 'v_fecha', width: 12, 
      formatter: (valor) => valor ? new Date(valor).toLocaleDateString() : '' },
    { header: 'Hora', key: 'v_hora', width: 10 },
    { header: 'Cliente', key: 'cliente', width: 25, 
      formatter: (_, row) => `${row.cliente_nombres || ''} ${row.cliente_apellidos || ''}`.trim() },
    { header: 'Vendedor', key: 'vendedor', width: 25, 
      formatter: (_, row) => `${row.vendedor_nombres || ''} ${row.vendedor_apellidos || ''}`.trim() },
    { header: 'Subtotal', key: 'v_subtotal', width: 15, 
      formatter: (valor) => `Q ${parseFloat(valor || 0).toFixed(2)}` },
    { header: 'Descuento', key: 'v_descuento', width: 15, 
      formatter: (valor) => `Q ${parseFloat(valor || 0).toFixed(2)}` },
    { header: 'Total', key: 'v_total', width: 15, 
      formatter: (valor) => `Q ${parseFloat(valor || 0).toFixed(2)}` }
  ];

  // Función personalizada para exportar a Excel
  const exportarDatosPersonalizados = () => {
    if (datos.length === 0) {
      Swal.fire('Info', 'No hay datos para exportar', 'info');
      return;
    }

    try {
      // Preparar datos para Excel
      const datosExcel = datos.map(item => ({
        'Factura': item.v_factura || '',
        'Fecha': item.v_fecha ? new Date(item.v_fecha).toLocaleDateString() : '',
        'Hora': item.v_hora || '',
        'Cliente': `${item.cliente_nombres || ''} ${item.cliente_apellidos || ''}`.trim(),
        'Vendedor': `${item.vendedor_nombres || ''} ${item.vendedor_apellidos || ''}`.trim(),
        'Subtotal': parseFloat(item.v_subtotal || 0),
        'Descuento': parseFloat(item.v_descuento || 0),
        'Total': parseFloat(item.v_total || 0)
      }));

      // Agregar fila de totales
      datosExcel.push(
        {},
        {
          'Factura': 'TOTALES:',
          'Cantidad': cantidad,
          'Total': total
        }
      );

      // Crear libro de trabajo y hoja de cálculo
      const wb = XLSX.utils.book_new();
      const ws = XLSX.utils.json_to_sheet(datosExcel);
      
      // Ajustar ancho de columnas
      const columnWidths = [
        { wch: 15 }, { wch: 12 }, { wch: 10 }, { wch: 25 }, 
        { wch: 25 }, { wch: 15 }, { wch: 15 }, { wch: 15 }
      ];
      ws['!cols'] = columnWidths;

      // Obtener el rango de la hoja de cálculo
      if (ws['!ref']) {
        const range = XLSX.utils.decode_range(ws['!ref']);
        
        // Aplicar estilo a las celdas de la cabecera
        const headerStyle = {
          font: { bold: true, color: { rgb: "FFFFFF" } },
          fill: { fgColor: { rgb: "4472C4" } }
        };
        
        for (let C = range.s.c; C <= range.e.c; ++C) {
          const cellAddress = XLSX.utils.encode_cell({ c: C, r: 0 });
          if (!ws[cellAddress]) continue;
          ws[cellAddress].s = headerStyle;
        }

        // Aplicar estilo a la fila de totales
        const totalRow = datos.length + 1;
        for (let C = range.s.c; C <= range.e.c; ++C) {
          const cellAddress = XLSX.utils.encode_cell({ c: C, r: totalRow });
          if (ws[cellAddress]) {
            if (!ws[cellAddress].s) ws[cellAddress].s = {};
            ws[cellAddress].s.font = { bold: true };
            if (C === 0) {
              ws[cellAddress].s.fill = { fgColor: { rgb: "F2F2F2" } };
            }
          }
        }
      }

      // Agregar la hoja al libro
      XLSX.utils.book_append_sheet(wb, ws, 'Ventas Generales');

      // Generar el archivo Excel y descargarlo
      const fechaHoy = new Date().toISOString().split('T')[0];
      const nombreArchivo = `ventas_generales_${fechaHoy}.xlsx`;
      XLSX.writeFile(wb, nombreArchivo);
    } catch (error) {
      console.error('Error al exportar a Excel:', error);
      Swal.fire('Error', 'No se pudo exportar el archivo Excel', 'error');
    }
  };

  // Cargar ventas generales al iniciar
  useEffect(() => {
    const cargarVentasGenerales = async () => {
      setCargando(true);
      setError('');
      
      try {
        console.log('Cargando ventas generales...');
        
        const resultado = await reportesService.obtenerVentasGenerales();
        console.log('Resultado de ventas generales:', resultado);
        
        // Verificar la estructura de la respuesta
        if (resultado && resultado.ventas) {
          setDatos(resultado.ventas);
          setTotal(resultado.total || 0);
          setCantidad(resultado.cantidad || 0);
          
          if (resultado.ventas.length === 0) {
            Swal.fire('Info', 'No se encontraron ventas en el sistema', 'info');
          }
        } else {
          setError('Formato de respuesta inesperado del servidor');
        }
      } catch (error) {
        console.error('Error detallado obteniendo ventas generales:', error);
        
        let mensajeError = 'No se pudieron obtener las ventas';
        
        if (error.response) {
          // El servidor respondió con un código de error
          console.error('Respuesta del servidor:', error.response.data);
          mensajeError = error.response.data.error || `Error ${error.response.status}: ${error.response.statusText}`;
        } else if (error.request) {
          // La solicitud fue hecha pero no se recibió respuesta
          console.error('No se recibió respuesta del servidor');
          mensajeError = 'No se pudo conectar con el servidor. Verifique su conexión.';
        } else {
          // Error en la configuración de la solicitud
          console.error('Error de configuración:', error.message);
          mensajeError = error.message;
        }
        
        setError(mensajeError);
        Swal.fire('Error', mensajeError, 'error');
      } finally {
        setCargando(false);
      }
    };

    cargarVentasGenerales();
  }, []);

  return (
    <ComponenteReporteBase
      titulo="Reporte de Ventas Generales"
      descripcion="Todas las ventas del sistema"
      datos={datos}
      columnas={columnas}
      cargando={cargando}
      mostrarTotal={true}
      total={total}
      cantidad={cantidad}
      onExportar={exportarDatosPersonalizados}
    >
      {error && (
        <Alert variant="danger" className="mb-3">
          <strong>Error: </strong> {error}
        </Alert>
      )}
      
      {datos.length > 0 && (
        <Alert variant="info" className="mb-3">
          <strong>Total de ventas: </strong> Q {total.toFixed(2)} | 
          <strong> Cantidad: </strong> {cantidad} registros
        </Alert>
      )}
    </ComponenteReporteBase>
  );
};

export default ComponenteReporteVentasGenerales;