import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { 
  Container, 
  Row, 
  Col, 
  Card, 
  Button, 
  Table, 
  Modal, 
  Form, 
  Badge, 
  Alert,
  InputGroup,
  Dropdown
} from 'react-bootstrap';
import Swal from 'sweetalert2';
import { inventarioService } from '../servicios/ServicioInventario';
import { productoService } from '../servicios/ServicioProducto';
import * as XLSX from 'xlsx'; // Importar la librería para Excel

const PagInventario = () => {
  const { usuario } = useAuth();
  const [movimientos, setMovimientos] = useState([]);
  const [movimientosFiltrados, setMovimientosFiltrados] = useState([]);
  const [productos, setProductos] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [terminoBusqueda, setTerminoBusqueda] = useState('');
  const [filtroTipo, setFiltroTipo] = useState('todos');
  const [filtroFecha, setFiltroFecha] = useState('');
  const [cargando, setCargando] = useState(false);

  const [formData, setFormData] = useState({
    id_producto: '',
    tipo_movimiento: 'entrada',
    cantidad: '',
    motivo: '',
    fecha: new Date().toISOString().split('T')[0],
    hora: new Date().toTimeString().split(' ')[0]
  });

  useEffect(() => {
    cargarDatos();
  }, []);

  useEffect(() => {
    filtrarMovimientos();
  }, [terminoBusqueda, filtroTipo, filtroFecha, movimientos]);

  const cargarDatos = async () => {
    try {
      setCargando(true);
      
      // Cargar movimientos
      const data = await inventarioService.obtenerMovimientos();
      setMovimientos(data);
      setMovimientosFiltrados(data);
      
      // Cargar productos para el select
      const productosData = await productoService.obtenerTodos();
      setProductos(productosData);
    } catch (error) {
      console.error('Error cargando datos:', error);
      Swal.fire('Error', 'No se pudieron cargar los datos del inventario', 'error');
    } finally {
      setCargando(false);
    }
  };

  const filtrarMovimientos = () => {
    let filtrados = [...movimientos];

    // Filtro por término de búsqueda
    if (terminoBusqueda.trim()) {
      const termino = terminoBusqueda.toLowerCase();
      filtrados = filtrados.filter(movimiento => 
        movimiento.producto_nombre?.toLowerCase().includes(termino) ||
        movimiento.producto_codigo?.toLowerCase().includes(termino) ||
        movimiento.i_motivo?.toLowerCase().includes(termino) ||
        movimiento.usuario_nombre?.toLowerCase().includes(termino) ||
        movimiento.usuario_apellidos?.toLowerCase().includes(termino)
      );
    }

    // Filtro por tipo
    if (filtroTipo !== 'todos') {
      filtrados = filtrados.filter(movimiento => movimiento.i_tipo_movimiento === filtroTipo);
    }

    // Filtro por fecha
    if (filtroFecha) {
      filtrados = filtrados.filter(movimiento => movimiento.i_fecha === filtroFecha);
    }

    setMovimientosFiltrados(filtrados);
  };

  const handleBusquedaChange = (e) => {
    setTerminoBusqueda(e.target.value);
  };

  const handleFiltroTipoChange = (tipo) => {
    setFiltroTipo(tipo);
  };

  const handleFiltroFechaChange = (e) => {
    setFiltroFecha(e.target.value);
  };

  const limpiarFiltros = () => {
    setTerminoBusqueda('');
    setFiltroTipo('todos');
    setFiltroFecha('');
  };

  const handleShowModal = () => {
    setShowModal(true);
  };

  const handleCloseModal = () => {
    setShowModal(false);
    setFormData({
      id_producto: '',
      tipo_movimiento: 'entrada',
      cantidad: '',
      motivo: '',
      fecha: new Date().toISOString().split('T')[0],
      hora: new Date().toTimeString().split(' ')[0]
    });
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      // Asegurarnos de incluir el id_usuario en los datos que se envían
      const datosCompletos = {
        ...formData,
        id_usuario: usuario.id // ← AQUÍ se agrega el id_usuario
      };
      
      await inventarioService.registrarMovimiento(datosCompletos);
      Swal.fire({
        title: '¡Éxito!',
        text: 'Movimiento registrado correctamente',
        icon: 'success',
        timer: 2000
      });
      cargarDatos();
      handleCloseModal();
    } catch (error) {
      console.error('Error registrando movimiento:', error);
      Swal.fire({
        title: 'Error',
        text: error.response?.data?.error || 'Error al registrar movimiento',
        icon: 'error'
      });
    }
  };

  const formatearFecha = (fechaISO) => {
    if (!fechaISO) return 'N/A';
    return fechaISO.split('T')[0];
  };

  const formatearHora = (hora) => {
    if (!hora) return 'N/A';
    return hora.split('.')[0];
  };

  const obtenerColorMovimiento = (tipo) => {
    return tipo === 'entrada' ? 'success' : 'danger';
  };

  const obtenerTextoMovimiento = (tipo) => {
    return tipo === 'entrada' ? 'Entrada' : 'Salida';
  };

const exportarMovimientos = () => {
  // Preparar los datos para Excel con formato adecuado
  const datosExcel = movimientosFiltrados.map(mov => ({
    'Fecha': formatearFecha(mov.i_fecha),
    'Hora': formatearHora(mov.i_hora),
    'Producto': mov.producto_nombre || '',
    'Código': mov.producto_codigo || '',
    'Tipo': obtenerTextoMovimiento(mov.i_tipo_movimiento),
    'Cantidad': mov.i_cantidad,
    'Motivo': mov.i_motivo || '',
    'Usuario': `${mov.usuario_nombre || ''} ${mov.usuario_apellidos || ''}`
  }));

  // Crear libro de trabajo y hoja de cálculo
  const wb = XLSX.utils.book_new();
  const ws = XLSX.utils.json_to_sheet(datosExcel);
  
  // Ajustar el ancho de las columnas para mejor visualización
  const columnWidths = [
    { wch: 12 }, // Fecha
    { wch: 10 }, // Hora
    { wch: 30 }, // Producto
    { wch: 15 }, // Código
    { wch: 10 }, // Tipo
    { wch: 10 }, // Cantidad
    { wch: 25 }, // Motivo
    { wch: 25 }  // Usuario
  ];
  ws['!cols'] = columnWidths;

  // Agregar estilo a la cabecera
  const headerStyle = {
    font: { bold: true, color: { rgb: "FFFFFF" } },
    fill: { fgColor: { rgb: "4472C4" } } // Azul corporativo
  };
  
  // Aplicar estilo a las celdas de la cabecera
  if (ws['!ref']) {
    const range = XLSX.utils.decode_range(ws['!ref']);
    for (let C = range.s.c; C <= range.e.c; ++C) {
      const cellAddress = XLSX.utils.encode_cell({ c: C, r: 0 });
      if (!ws[cellAddress]) continue;
      ws[cellAddress].s = headerStyle;
    }
  }

  // Agregar la hoja al libro
  XLSX.utils.book_append_sheet(wb, ws, 'Movimientos de Inventario');

  // Generar el archivo Excel y descargarlo
  const fechaHoy = new Date().toISOString().split('T')[0];
  XLSX.writeFile(wb, `movimientos_inventario_${fechaHoy}.xlsx`);
};

  return (
    <Container fluid>
      <Row className="my-4">
        <Col>
          <h2 className="mb-3">Gestión de Inventario</h2>
          <div className="d-flex gap-2 flex-wrap">
            <Button variant="primary" onClick={handleShowModal}>
              + Nuevo Movimiento
            </Button>
            <Button variant="outline-secondary" onClick={cargarDatos} disabled={cargando}>
              {cargando ? 'Cargando...' : '↻ Actualizar'}
            </Button>
          </div>
        </Col>
      </Row>

      <Card>
        <Card.Header>
          <h5 className="mb-0">Movimientos de Inventario</h5>
        </Card.Header>
        <Card.Body>
          <Row className="mb-3">
            <Col md={8}>
              <InputGroup>
                <Form.Control
                  type="text"
                  placeholder="Buscar por producto, código, motivo o usuario..."
                  value={terminoBusqueda}
                  onChange={handleBusquedaChange}
                />
                <Button variant="outline-secondary" onClick={filtrarMovimientos}>
                  🔍
                </Button>
              </InputGroup>
            </Col>
            <Col md={4} className="d-flex gap-2">
              <Dropdown>
                <Dropdown.Toggle variant="outline-secondary" id="dropdown-tipo">
                  {filtroTipo === 'todos' ? 'Todos los tipos' : filtroTipo === 'entrada' ? 'Entradas' : 'Salidas'}
                </Dropdown.Toggle>
                <Dropdown.Menu>
                  <Dropdown.Item onClick={() => handleFiltroTipoChange('todos')}>Todos los tipos</Dropdown.Item>
                  <Dropdown.Item onClick={() => handleFiltroTipoChange('entrada')}>Entradas</Dropdown.Item>
                  <Dropdown.Item onClick={() => handleFiltroTipoChange('salida')}>Salidas</Dropdown.Item>
                </Dropdown.Menu>
              </Dropdown>
              
              <Button variant="outline-danger" onClick={limpiarFiltros} title="Limpiar filtros">
                ✕
              </Button>
            </Col>
          </Row>

          <Row className="mb-3">
            <Col>
              <div className="d-flex justify-content-between align-items-center">
                <small className="text-muted">
                  Mostrando {movimientosFiltrados.length} de {movimientos.length} movimientos
                </small>
                {movimientosFiltrados.length > 0 && (
                  <Button variant="outline-success" size="sm" onClick={exportarMovimientos}>
                    📊 Exportar Excel
                  </Button>
                )}
              </div>
            </Col>
          </Row>

          {cargando ? (
            <div className="text-center py-4">
              <div className="spinner-border text-primary" role="status">
                <span className="visually-hidden">Cargando...</span>
              </div>
              <p className="mt-2">Cargando movimientos...</p>
            </div>
          ) : (
            <>
              <Table responsive striped bordered hover size="sm">
                <thead className="table-dark">
                  <tr>
                    <th>Fecha</th>
                    <th>Hora</th>
                    <th>Producto</th>
                    <th>Código</th>
                    <th>Tipo</th>
                    <th>Cantidad</th>
                    <th>Motivo</th>
                    <th>Usuario</th>
                  </tr>
                </thead>
                <tbody>
                  {movimientosFiltrados.map((movimiento) => (
                    <tr key={movimiento.i_id}>
                      <td className="text-nowrap">{formatearFecha(movimiento.i_fecha)}</td>
                      <td className="text-nowrap">{formatearHora(movimiento.i_hora)}</td>
                      <td>{movimiento.producto_nombre || 'N/A'}</td>
                      <td className="text-nowrap">{movimiento.producto_codigo || 'N/A'}</td>
                      <td>
                        <Badge bg={obtenerColorMovimiento(movimiento.i_tipo_movimiento)}>
                          {obtenerTextoMovimiento(movimiento.i_tipo_movimiento)}
                        </Badge>
                      </td>
                      <td className="text-center">{movimiento.i_cantidad}</td>
                      <td>{movimiento.i_motivo || 'Sin especificar'}</td>
                      <td className="text-nowrap">
                        {movimiento.usuario_nombre} {movimiento.usuario_apellidos}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </Table>
              
              {movimientosFiltrados.length === 0 && movimientos.length > 0 && (
                <Alert variant="info" className="text-center">
                  <strong>No se encontraron movimientos</strong>
                  <br />
                  {terminoBusqueda && `que coincidan con "${terminoBusqueda}"`}
                  {filtroTipo !== 'todos' && ` del tipo "${filtroTipo}"`}
                  {filtroFecha && ` de la fecha "${filtroFecha}"`}
                </Alert>
              )}
              
              {movimientos.length === 0 && !cargando && (
                <Alert variant="secondary" className="text-center">
                  No hay movimientos de inventario registrados
                </Alert>
              )}
            </>
          )}
        </Card.Body>
      </Card>

      {/* Modal para nuevo movimiento */}
      <Modal show={showModal} onHide={handleCloseModal} size="lg">
        <Modal.Header closeButton>
          <Modal.Title>Registrar Movimiento de Inventario</Modal.Title>
        </Modal.Header>
        <Form onSubmit={handleSubmit}>
          <Modal.Body>
            <Row>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Producto *</Form.Label>
                  <Form.Select
                    name="id_producto"
                    value={formData.id_producto}
                    onChange={handleInputChange}
                    required
                  >
                    <option value="">Seleccionar producto</option>
                    {productos.map((producto) => (
                      <option key={producto.p_id} value={producto.p_id}>
                        {producto.p_nombre} ({producto.p_codigo}) - Stock: {producto.p_stock}
                      </option>
                    ))}
                  </Form.Select>
                </Form.Group>
              </Col>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Tipo de Movimiento *</Form.Label>
                  <Form.Select
                    name="tipo_movimiento"
                    value={formData.tipo_movimiento}
                    onChange={handleInputChange}
                    required
                  >
                    <option value="entrada">Entrada ↗️</option>
                    <option value="salida">Salida ↘️</option>
                  </Form.Select>
                </Form.Group>
              </Col>
            </Row>

            <Row>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Cantidad *</Form.Label>
                  <Form.Control
                    type="number"
                    name="cantidad"
                    value={formData.cantidad}
                    onChange={handleInputChange}
                    required
                    min="1"
                    step="1"
                    placeholder="Ingrese la cantidad"
                  />
                </Form.Group>
              </Col>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Motivo</Form.Label>
                  <Form.Control
                    type="text"
                    name="motivo"
                    value={formData.motivo}
                    onChange={handleInputChange}
                    placeholder="Ej: Compra proveedor, Venta, Ajuste de inventario"
                  />
                </Form.Group>
              </Col>
            </Row>

            <Row>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Fecha</Form.Label>
                  <Form.Control
                    type="date"
                    name="fecha"
                    value={formData.fecha}
                    onChange={handleInputChange}
                  />
                </Form.Group>
              </Col>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Hora</Form.Label>
                  <Form.Control
                    type="time"
                    name="hora"
                    value={formData.hora}
                    onChange={handleInputChange}
                  />
                </Form.Group>
              </Col>
            </Row>
          </Modal.Body>
          <Modal.Footer>
            <Button variant="secondary" onClick={handleCloseModal}>
              Cancelar
            </Button>
            <Button variant="primary" type="submit">
              Registrar Movimiento
            </Button>
          </Modal.Footer>
        </Form>
      </Modal>
    </Container>
  );
};

export default PagInventario;