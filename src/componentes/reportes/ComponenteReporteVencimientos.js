import React, { useState } from 'react';
import { Row, Col, Form, Button, Alert, Badge } from 'react-bootstrap';
import Swal from 'sweetalert2';
import ComponenteReporteBase from './ComponenteReporteBase';
import { reportesService } from '../../servicios/ServicioReportes';

const ComponenteReporteVencimientos = () => {
  const [fechaInicio, setFechaInicio] = useState('');
  const [fechaFin, setFechaFin] = useState('');
  const [datos, setDatos] = useState([]);
  const [cargando, setCargando] = useState(false);

  const columnas = [
    { header: 'Producto', key: 'p_nombre', width: 25 },
    { header: 'Código', key: 'p_codigo', width: 15 },
    { header: 'Lote', key: 'lote_nombre', width: 20 },
    { header: 'Stock', key: 'p_stock', width: 10 },
    { header: 'Fecha Vencimiento', key: 'p_fecha_vencimiento', width: 15,
      formatter: (valor) => valor ? new Date(valor).toLocaleDateString() : 'N/A' },
    { header: 'Días para Vencer', key: 'dias_para_vencer', width: 15,
      formatter: (valor) => {
        const dias = parseInt(valor) || 0;
        let variant = 'success';
        if (dias <= 7) variant = 'danger';
        else if (dias <= 30) variant = 'warning';
        return <Badge bg={variant}>{dias} días</Badge>;
      }},
    { header: 'Proveedor', key: 'proveedor_nombre', width: 20 }
  ];

  const buscarDatos = async () => {
    if (!fechaInicio || !fechaFin) {
      Swal.fire('Error', 'Debe seleccionar un rango de fechas', 'error');
      return;
    }

    setCargando(true);
    try {
      const resultado = await reportesService.obtenerProductosPorVencimiento(
        fechaInicio,
        fechaFin
      );
      setDatos(resultado || []);
    } catch (error) {
      console.error('Error obteniendo productos:', error);
      Swal.fire('Error', 'No se pudieron obtener los productos', 'error');
    } finally {
      setCargando(false);
    }
  };

  const limpiarFiltros = () => {
    setFechaInicio('');
    setFechaFin('');
    setDatos([]);
  };

  return (
    <ComponenteReporteBase
      titulo="Productos por Vencimiento"
      descripcion="Productos próximos a vencer en un rango de fechas"
      datos={datos}
      columnas={columnas}
      cargando={cargando}
    >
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
            Buscar
          </Button>
          <Button variant="outline-secondary" onClick={limpiarFiltros}>
            Limpiar
          </Button>
        </Col>
      </Row>

      <Alert variant="info">
        <strong>Leyenda:</strong>
        <Badge bg="danger" className="ms-2">7 días o menos</Badge>
        <Badge bg="warning" className="ms-2">8-30 días</Badge>
        <Badge bg="success" className="ms-2">Más de 30 días</Badge>
      </Alert>
    </ComponenteReporteBase>
  );
};

export default ComponenteReporteVencimientos;