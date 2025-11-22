import React, { useState, useEffect } from 'react';
import { Row, Col, Form, Button, Alert } from 'react-bootstrap';
import * as XLSX from 'xlsx';
import Swal from 'sweetalert2';
import ComponenteReporteBase from './ComponenteReporteBase';
import { reportesService } from '../../servicios/ServicioReportes';
import { loteService } from '../../servicios/ServicioLote';

const ComponenteReporteLotes = () => {
  const [lotes, setLotes] = useState([]);
  const [loteSeleccionado, setLoteSeleccionado] = useState('');
  const [datos, setDatos] = useState([]);
  const [cargando, setCargando] = useState(false);
  const [cargandoLotes, setCargandoLotes] = useState(true);
  const [error, setError] = useState('');

  const columnas = [
    { header: 'Código', key: 'p_codigo', width: 15 },
    { header: 'Nombre', key: 'p_nombre', width: 25 },
    { header: 'Categoría', key: 'p_categoria', width: 20 },
    { header: 'Lote', key: 'lote_nombre', width: 20 },
    { header: 'Marca', key: 'p_marca', width: 15 },
    { header: 'Precio', key: 'p_precio', width: 15, 
      formatter: (valor) => `Q ${parseFloat(valor || 0).toFixed(2)}` },
    { header: 'Stock', key: 'p_stock', width: 12 },
    { header: 'Unidad', key: 'unidad_medida', width: 12 },
    { header: 'Proveedor', key: 'proveedor_nombre', width: 20 },
    { header: 'Vencimiento', key: 'p_fecha_vencimiento', width: 15,
      formatter: (valor) => valor ? new Date(valor).toLocaleDateString() : 'N/A' }
  ];

  useEffect(() => {
    const cargarLotes = async () => {
      try {
        const lotesData = await loteService.obtenerTodos();
        setLotes(lotesData);
      } catch (error) {
        console.error('Error cargando lotes:', error);
        Swal.fire('Error', 'No se pudieron cargar los lotes', 'error');
      } finally {
        setCargandoLotes(false);
      }
    };

    cargarLotes();
  }, []);

  // Cargar todos los productos al iniciar
  useEffect(() => {
    buscarDatos();
  }, []);

  const buscarDatos = async () => {
    setCargando(true);
    setError('');
    try {
      const resultado = await reportesService.obtenerProductosPorLote(
        loteSeleccionado === '' ? null : loteSeleccionado
      );
      
      console.log('Resultado de la API:', resultado); // Para depuración
      
      if (resultado && Array.isArray(resultado)) {
        setDatos(resultado);
        
        if (resultado.length === 0) {
          Swal.fire('Info', 'No se encontraron productos', 'info');
        }
      } else {
        setError('Formato de respuesta inesperado');
        setDatos([]);
      }
    } catch (error) {
      console.error('Error obteniendo productos por lote:', error);
      const mensajeError = error.response?.data?.error || 'No se pudieron obtener los productos';
      setError(mensajeError);
      Swal.fire('Error', mensajeError, 'error');
      setDatos([]);
    } finally {
      setCargando(false);
    }
  };

  const limpiarFiltros = () => {
    setLoteSeleccionado('');
    buscarDatos(); // Volver a cargar todos los productos
  };

  const handleLoteChange = (e) => {
    setLoteSeleccionado(e.target.value);
  };

  const exportarDatosPersonalizados = () => {
    if (datos.length === 0) {
      Swal.fire('Info', 'No hay datos para exportar', 'info');
      return;
    }

    const datosExcel = datos.map(item => ({
      'Código': item.p_codigo || '',
      'Nombre': item.p_nombre || '',
      'Categoría': item.p_categoria || '',
      'Lote': item.lote_nombre || '',
      'Marca': item.p_marca || '',
      'Precio': parseFloat(item.p_precio || 0),
      'Stock': item.p_stock || 0,
      'Unidad': item.unidad_medida || '',
      'Proveedor': item.proveedor_nombre || '',
      'Fecha Vencimiento': item.p_fecha_vencimiento ? 
        new Date(item.p_fecha_vencimiento).toLocaleDateString() : 'N/A'
    }));

    const wb = XLSX.utils.book_new();
    const ws = XLSX.utils.json_to_sheet(datosExcel);
    
    const columnWidths = [
      { wch: 15 }, { wch: 25 }, { wch: 20 }, { wch: 20 }, 
      { wch: 15 }, { wch: 15 }, { wch: 12 }, { wch: 12 }, 
      { wch: 20 }, { wch: 15 }
    ];
    ws['!cols'] = columnWidths;

    // Aplicar estilo a la cabecera
    const range = XLSX.utils.decode_range(ws['!ref']);
    for (let C = range.s.c; C <= range.e.c; ++C) {
      const cellAddress = XLSX.utils.encode_cell({ c: C, r: 0 });
      if (!ws[cellAddress]) ws[cellAddress] = {};
      if (!ws[cellAddress].s) ws[cellAddress].s = {};
      ws[cellAddress].s = {
        font: { bold: true, color: { rgb: "FFFFFF" } },
        fill: { fgColor: { rgb: "4472C4" } }
      };
    }

    XLSX.utils.book_append_sheet(wb, ws, 'Productos por Lote');
    const fechaHoy = new Date().toISOString().split('T')[0];
    const loteNombre = loteSeleccionado 
      ? lotes.find(l => l.l_id == loteSeleccionado)?.l_nombre 
      : 'todos';
    XLSX.writeFile(wb, `productos_lote_${loteNombre}_${fechaHoy}.xlsx`);
  };

  return (
    <ComponenteReporteBase
      titulo="Reporte de Productos por Lotes"
      descripcion="Busque y exporte productos agrupados por lotes"
      datos={datos}
      columnas={columnas}
      cargando={cargando}
      onExportar={exportarDatosPersonalizados}
    >
      {error && (
        <Alert variant="danger" className="mb-3">
          {error}
        </Alert>
      )}
      
      <Row className="mb-3">
        <Col md={6}>
          <Form.Group>
            <Form.Label>Seleccionar Lote</Form.Label>
            <Form.Select
              value={loteSeleccionado}
              onChange={handleLoteChange}
              disabled={cargandoLotes}
            >
              <option value="">Todos los lotes</option>
              {lotes.map((lote) => (
                <option key={lote.l_id} value={lote.l_id}>
                  {lote.l_nombre} ({lote.l_codigo})
                </option>
              ))}
            </Form.Select>
            {cargandoLotes && (
              <Form.Text className="text-muted">
                Cargando lotes...
              </Form.Text>
            )}
          </Form.Group>
        </Col>
        <Col md={6} className="d-flex align-items-end">
          <Button 
            variant="primary" 
            className="me-2" 
            onClick={buscarDatos}
            disabled={cargandoLotes || cargando}
          >
            {cargando ? 'Buscando...' : 'Buscar'}
          </Button>
          <Button variant="outline-secondary" onClick={limpiarFiltros}>
            Limpiar
          </Button>
        </Col>
      </Row>

      {datos.length > 0 && (
        <Alert variant="info" className="mb-3">
          <strong>Total de productos: </strong> {datos.length} |
          <strong> Lote: </strong> {
            loteSeleccionado 
              ? lotes.find(l => l.l_id == loteSeleccionado)?.l_nombre 
              : 'Todos los lotes'
          }
        </Alert>
      )}
    </ComponenteReporteBase>
  );
};

export default ComponenteReporteLotes;