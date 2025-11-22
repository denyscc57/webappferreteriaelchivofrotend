import React, { useState, useEffect } from 'react';
import { Row, Col, Form, Button, Alert } from 'react-bootstrap';
import Swal from 'sweetalert2';
import * as XLSX from 'xlsx';
import ComponenteReporteBase from './ComponenteReporteBase';
import { reportesService } from '../../servicios/ServicioReportes';
import { loteService } from '../../servicios/ServicioLote';

const ComponenteReporteLotesFechas = () => {
  const [loteSeleccionado, setLoteSeleccionado] = useState('');
  const [fechaInicio, setFechaInicio] = useState('');
  const [fechaFin, setFechaFin] = useState('');
  const [lotes, setLotes] = useState([]);
  const [datos, setDatos] = useState([]);
  const [cargando, setCargando] = useState(false);
  const [cargandoLotes, setCargandoLotes] = useState(true);
  const [error, setError] = useState('');

 const columnas = [
  { header: 'Código', key: 'p_codigo', width: 15 },
  { header: 'Nombre', key: 'p_nombre', width: 25 },
  { header: 'Lote', key: 'lote_nombre', width: 20 },
  { header: 'Precio', key: 'p_precio', width: 15, 
    formatter: (valor) => `Q ${parseFloat(valor || 0).toFixed(2)}` },
  { header: 'Stock', key: 'p_stock', width: 12 },
  // CAMBIA p_fecha_creacion POR p_fecha_vencimiento
  { header: 'Fecha Vencimiento', key: 'p_fecha_vencimiento', width: 15,
    formatter: (valor) => valor ? new Date(valor).toLocaleDateString() : 'N/A' },
  { header: 'Proveedor', key: 'proveedor_nombre', width: 20 },
  { header: 'Unidad', key: 'unidad_medida', width: 12 }
];

  // Cargar lotes al iniciar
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

  const buscarDatos = async () => {
    if (!fechaInicio || !fechaFin) {
      Swal.fire('Error', 'Debe seleccionar un rango de fechas', 'error');
      return;
    }

    setCargando(true);
    setError('');
    
    try {
      console.log('Buscando productos por lote y fecha:', {
        lote: loteSeleccionado,
        fechaInicio,
        fechaFin
      });
      
      const resultado = await reportesService.obtenerProductosPorLoteYFecha(
        loteSeleccionado || null, 
        fechaInicio, 
        fechaFin
      );
      
      console.log('Resultado de la búsqueda:', resultado);
      
      if (resultado && Array.isArray(resultado)) {
        setDatos(resultado);
        
        if (resultado.length === 0) {
          Swal.fire('Info', 'No se encontraron productos para los filtros seleccionados', 'info');
        }
      } else {
        setError('Formato de respuesta inesperado');
        setDatos([]);
      }
    } catch (error) {
      console.error('Error obteniendo productos:', error);
      
      let mensajeError = 'No se pudieron obtener los productos';
      
      if (error.response) {
        mensajeError = error.response.data?.error || `Error ${error.response.status}`;
      } else if (error.request) {
        mensajeError = 'No se pudo conectar con el servidor';
      } else {
        mensajeError = error.message;
      }
      
      setError(mensajeError);
      Swal.fire('Error', mensajeError, 'error');
      setDatos([]);
    } finally {
      setCargando(false);
    }
  };

  const limpiarFiltros = () => {
    setLoteSeleccionado('');
    setFechaInicio('');
    setFechaFin('');
    setDatos([]);
    setError('');
  };

  const exportarDatosPersonalizados = () => {
    if (datos.length === 0) {
      Swal.fire('Info', 'No hay datos para exportar', 'info');
      return;
    }

    try {
      const datosExcel = datos.map(item => ({
        'Código': item.p_codigo || '',
        'Nombre': item.p_nombre || '',
        'Lote': item.lote_nombre || '',
        'Precio': parseFloat(item.p_precio || 0),
        'Stock': item.p_stock || 0,
        'Fecha Creación': item.p_fecha_creacion ? new Date(item.p_fecha_creacion).toLocaleDateString() : '',
        'Proveedor': item.proveedor_nombre || '',
        'Unidad': item.unidad_medida || ''
      }));

      const wb = XLSX.utils.book_new();
      const ws = XLSX.utils.json_to_sheet(datosExcel);
      
      const columnWidths = [
        { wch: 15 }, { wch: 25 }, { wch: 20 }, { wch: 15 }, 
        { wch: 12 }, { wch: 15 }, { wch: 20 }, { wch: 12 }
      ];
      ws['!cols'] = columnWidths;

      // Aplicar estilo a la cabecera
      if (ws['!ref']) {
        const range = XLSX.utils.decode_range(ws['!ref']);
        const headerStyle = {
          font: { bold: true, color: { rgb: "FFFFFF" } },
          fill: { fgColor: { rgb: "4472C4" } }
        };
        
        for (let C = range.s.c; C <= range.e.c; ++C) {
          const cellAddress = XLSX.utils.encode_cell({ c: C, r: 0 });
          if (!ws[cellAddress]) continue;
          ws[cellAddress].s = headerStyle;
        }
      }

      XLSX.utils.book_append_sheet(wb, ws, 'Productos por Lote y Fecha');
      
      const fechaHoy = new Date().toISOString().split('T')[0];
      const loteNombre = loteSeleccionado 
        ? lotes.find(l => l.l_id == loteSeleccionado)?.l_nombre 
        : 'todos';
      
      XLSX.writeFile(wb, `productos_lote_${loteNombre}_${fechaInicio}_a_${fechaFin}_${fechaHoy}.xlsx`);
    } catch (error) {
      console.error('Error al exportar:', error);
      Swal.fire('Error', 'No se pudo exportar el archivo Excel', 'error');
    }
  };

  return (
    <ComponenteReporteBase
      titulo="Productos por Lotes y Fechas"
      descripcion="Busque productos por lotes en un rango de fechas específico"
      datos={datos}
      columnas={columnas}
      cargando={cargando}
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
            <Form.Label>Seleccionar Lote</Form.Label>
            <Form.Select
              value={loteSeleccionado}
              onChange={(e) => setLoteSeleccionado(e.target.value)}
              disabled={cargandoLotes}
            >
              <option value="">Todos los lotes</option>
              {lotes.map((lote) => (
                <option key={lote.l_id} value={lote.l_id}>
                  {lote.l_nombre}
                </option>
              ))}
            </Form.Select>
            {cargandoLotes && (
              <Form.Text className="text-muted">Cargando lotes...</Form.Text>
            )}
          </Form.Group>
        </Col>
        <Col md={3}>
          <Form.Group>
            <Form.Label>Fecha Inicio</Form.Label>
            <Form.Control
              type="date"
              value={fechaInicio}
              onChange={(e) => setFechaInicio(e.target.value)}
            />
          </Form.Group>
        </Col>
        <Col md={3}>
          <Form.Group>
            <Form.Label>Fecha Fin</Form.Label>
            <Form.Control
              type="date"
              value={fechaFin}
              onChange={(e) => setFechaFin(e.target.value)}
            />
          </Form.Group>
        </Col>
        <Col md={2} className="d-flex align-items-end">
          <Button 
            variant="primary" 
            className="me-2" 
            onClick={buscarDatos}
            disabled={cargando || cargandoLotes}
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
          <strong>Resultados: </strong> {datos.length} productos encontrados | 
          <strong> Lote: </strong> {loteSeleccionado ? lotes.find(l => l.l_id == loteSeleccionado)?.l_nombre : 'Todos'} |
          <strong> Fechas: </strong> {fechaInicio} a {fechaFin}
        </Alert>
      )}
    </ComponenteReporteBase>
  );
};

export default ComponenteReporteLotesFechas;