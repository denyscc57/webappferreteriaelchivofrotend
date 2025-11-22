import React, { useState } from 'react';
import { Row, Col, Form, Button, Alert } from 'react-bootstrap';
import Swal from 'sweetalert2';
import ComponenteReporteBase from './ComponenteReporteBase';
import { reportesService } from '../../servicios/ServicioReportes';

const ComponenteReporteInventario = () => {
  const [tipoMovimiento, setTipoMovimiento] = useState('todos');
  const [fechaInicio, setFechaInicio] = useState('');
  const [fechaFin, setFechaFin] = useState('');
  const [datos, setDatos] = useState([]);
  const [cargando, setCargando] = useState(false);

  const columnas = [
    { header: 'Fecha', key: 'i_fecha', width: 12, 
      formatter: (valor) => valor ? new Date(valor).toLocaleDateString() : 'N/A' },
    { header: 'Hora', key: 'i_hora', width: 10 },
    { header: 'Producto', key: 'producto_nombre', width: 25 },
    { header: 'Tipo', key: 'i_tipo_movimiento', width: 15,
      formatter: (valor) => {
        const tipo = valor || '';
        let variant = 'primary';
        if (tipo.toLowerCase() === 'entrada') variant = 'success';
        if (tipo.toLowerCase() === 'salida') variant = 'danger';
        if (tipo.toLowerCase() === 'ajuste') variant = 'warning';
        return <span className={`badge bg-${variant}`}>{tipo.toUpperCase()}</span>;
      }},
    { header: 'Cantidad', key: 'i_cantidad', width: 12 },
    { header: 'Usuario', key: 'usuario_nombre', width: 20,
      formatter: (_, row) => `${row.usuario_nombre || ''} ${row.usuario_apellidos || ''}`.trim() },
    { header: 'Descripción', key: 'i_descripcion', width: 30 }
  ];

  const buscarDatos = async () => {
    if (!fechaInicio || !fechaFin) {
      Swal.fire('Error', 'Debe seleccionar un rango de fechas', 'error');
      return;
    }

    setCargando(true);
    try {
      const resultado = await reportesService.obtenerMovimientosInventario(
        tipoMovimiento === 'todos' ? null : tipoMovimiento,
        fechaInicio,
        fechaFin
      );
      setDatos(resultado || []);
    } catch (error) {
      console.error('Error obteniendo movimientos:', error);
      Swal.fire('Error', 'No se pudieron obtener los movimientos', 'error');
    } finally {
      setCargando(false);
    }
  };

  const limpiarFiltros = () => {
    setTipoMovimiento('todos');
    setFechaInicio('');
    setFechaFin('');
    setDatos([]);
  };

  return (
    <ComponenteReporteBase
      titulo="Movimientos de Inventario"
      descripcion="Reporte de entradas, salidas y ajustes de inventario"
      datos={datos}
      columnas={columnas}
      cargando={cargando}
    >
      <Row className="mb-3">
        <Col md={3}>
          <Form.Group>
            <Form.Label>Tipo de Movimiento</Form.Label>
            <Form.Select
              value={tipoMovimiento}
              onChange={(e) => setTipoMovimiento(e.target.value)}
            >
              <option value="todos">Todos los movimientos</option>
              <option value="entrada">Entradas</option>
              <option value="salida">Salidas</option>
              <option value="ajuste">Ajustes</option>
            </Form.Select>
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
        <Col md={3} className="d-flex align-items-end">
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
    </ComponenteReporteBase>
  );
};

export default ComponenteReporteInventario;