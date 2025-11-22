import React, { useState } from 'react';
import { Row, Col, Form, Button, Alert } from 'react-bootstrap';
import Swal from 'sweetalert2';
import * as XLSX from 'xlsx';
import ComponenteReporteBase from './ComponenteReporteBase';
import { reportesService } from '../../servicios/ServicioReportes';

const ComponenteReporteVentasFechas = () => {
  const [fechaInicio, setFechaInicio] = useState('');
  const [fechaFin, setFechaFin] = useState('');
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

  const buscarDatos = async () => {
    if (!fechaInicio || !fechaFin) {
      Swal.fire('Error', 'Debe seleccionar un rango de fechas', 'error');
      return;
    }

    setCargando(true);
    setError('');
    
    try {
      console.log('Buscando ventas desde:', fechaInicio, 'hasta:', fechaFin);
      
      const resultado = await reportesService.obtenerVentasPorFecha(fechaInicio, fechaFin);
      console.log('Resultado de la API:', resultado);
      
      // Verificar la estructura de la respuesta
      if (resultado && resultado.ventas) {
        setDatos(resultado.ventas);
        setTotal(resultado.total || 0);
        setCantidad(resultado.cantidad || 0);
        
        if (resultado.ventas.length === 0) {
          Swal.fire('Info', 'No se encontraron ventas en el rango de fechas seleccionado', 'info');
        }
      } else {
        setError('Formato de respuesta inesperado del servidor');
      }
    } catch (error) {
      console.error('Error detallado obteniendo ventas:', error);
      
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

  const limpiarFiltros = () => {
    setFechaInicio('');
    setFechaFin('');
    setDatos([]);
    setTotal(0);
    setCantidad(0);
    setError('');
  };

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
      XLSX.utils.book_append_sheet(wb, ws, 'Ventas por Fecha');

      // Generar el archivo Excel y descargarlo
      const fechaHoy = new Date().toISOString().split('T')[0];
      const nombreArchivo = `ventas_${fechaInicio}_a_${fechaFin}_${fechaHoy}.xlsx`;
      XLSX.writeFile(wb, nombreArchivo);
    } catch (error) {
      console.error('Error al exportar a Excel:', error);
      Swal.fire('Error', 'No se pudo exportar el archivo Excel', 'error');
    }
  };

  return (
    <ComponenteReporteBase
      titulo="Reporte de Ventas por Fechas"
      descripcion="Busque ventas por rango de fechas y exporte a Excel"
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
      
      <Row className="mb-3">
        <Col md={4}>
          <Form.Group>
            <Form.Label>Fecha Inicio</Form.Label>
            <Form.Control
              type="date"
              value={fechaInicio}
              onChange={(e) => setFechaInicio(e.target.value)}
            />
          </Form.Group>
        </Col>
        <Col md={4}>
          <Form.Group>
            <Form.Label>Fecha Fin</Form.Label>
            <Form.Control
              type="date"
              value={fechaFin}
              onChange={(e) => setFechaFin(e.target.value)}
            />
          </Form.Group>
        </Col>
        <Col md={4} className="d-flex align-items-end">
          <Button 
            variant="primary" 
            className="me-2" 
            onClick={buscarDatos}
            disabled={cargando}
          >
            {cargando ? 'Buscando...' : 'Buscar'}
          </Button>
          <Button variant="outline-secondary" onClick={limpiarFiltros}>
            Limpiar
          </Button>
        </Col>
      </Row>
    </ComponenteReporteBase>
  );
};

export default ComponenteReporteVentasFechas;