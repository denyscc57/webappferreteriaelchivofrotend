import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Button, Table, Modal, Form, InputGroup, Badge, Alert } from 'react-bootstrap';
import { FaSearch, FaEdit, FaTrash, FaPlus, FaBox, FaExclamationTriangle, FaEye } from 'react-icons/fa';
import Swal from 'sweetalert2';
import { loteService } from '../servicios/ServicioLote';
import { productoService } from '../servicios/ServicioProducto';
import { useAuth } from '../context/AuthContext';

const PagLotes = () => {
  const { usuario } = useAuth();
  const [lotes, setLotes] = useState([]);
  const [lotesFiltrados, setLotesFiltrados] = useState([]);
  const [terminoBusqueda, setTerminoBusqueda] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [showProductosModal, setShowProductosModal] = useState(false);
  const [editingLote, setEditingLote] = useState(null);
  const [productosLote, setProductosLote] = useState([]);
  const [loteSeleccionado, setLoteSeleccionado] = useState(null);
  const [cargandoProductos, setCargandoProductos] = useState(false);
  const [formData, setFormData] = useState({
    codigo: '',
    nombre: '',
    descripcion: ''
  });

  useEffect(() => {
    cargarLotes();
  }, []);

  useEffect(() => {
    filtrarLotes();
  }, [terminoBusqueda, lotes]);

  const cargarLotes = async () => {
    try {
      const data = await loteService.obtenerConProductos();
      setLotes(data);
    } catch (error) {
      Swal.fire('Error', 'No se pudieron cargar los lotes', 'error');
    }
  };

  const cargarProductosPorLote = async (loteId) => {
    setCargandoProductos(true);
    try {
      const data = await loteService.obtenerProductosPorLote(loteId);
      setProductosLote(data);
      setCargandoProductos(false);
    } catch (error) {
      console.error('Error cargando productos:', error);
      Swal.fire('Error', 'No se pudieron cargar los productos del lote', 'error');
      setCargandoProductos(false);
    }
  };

  const mostrarProductos = async (lote) => {
    setLoteSeleccionado(lote);
    setShowProductosModal(true);
    await cargarProductosPorLote(lote.l_id);
  };

  const filtrarLotes = () => {
    if (!terminoBusqueda.trim()) {
      setLotesFiltrados(lotes);
      return;
    }

    const termino = terminoBusqueda.toLowerCase();
    const filtrados = lotes.filter(lote =>
      lote.l_codigo.toLowerCase().includes(termino) ||
      lote.l_nombre.toLowerCase().includes(termino) ||
      lote.l_descripcion.toLowerCase().includes(termino)
    );
    setLotesFiltrados(filtrados);
  };

  const handleBuscar = async () => {
    if (!terminoBusqueda.trim()) {
      cargarLotes();
      return;
    }

    try {
      const data = await loteService.buscar(terminoBusqueda);
      setLotesFiltrados(data);
    } catch (error) {
      Swal.fire('Error', 'Error al buscar lotes', 'error');
    }
  };

  const handleShowModal = (lote = null) => {
    if (lote) {
      setEditingLote(lote);
      setFormData({
        codigo: lote.l_codigo,
        nombre: lote.l_nombre,
        descripcion: lote.l_descripcion || ''
      });
    } else {
      setEditingLote(null);
      setFormData({
        codigo: '',
        nombre: '',
        descripcion: ''
      });
    }
    setShowModal(true);
  };

  const handleCloseModal = () => {
    setShowModal(false);
    setEditingLote(null);
  };

  const handleCloseProductosModal = () => {
    setShowProductosModal(false);
    setLoteSeleccionado(null);
    setProductosLote([]);
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingLote) {
        await loteService.actualizar(editingLote.l_id, formData);
        Swal.fire('Éxito', 'Lote actualizado correctamente', 'success');
      } else {
        await loteService.crear(formData);
        Swal.fire('Éxito', 'Lote creado correctamente', 'success');
      }
      cargarLotes();
      handleCloseModal();
    } catch (error) {
      console.error('Error al guardar lote:', error);
      
      if (error.response && error.response.data && error.response.data.error) {
        if (error.response.data.error.includes('código')) {
          Swal.fire('Error', 'El código ya existe', 'error');
        } else {
          Swal.fire('Error', error.response.data.error, 'error');
        }
      } else {
        Swal.fire('Error', 'Error al guardar el lote', 'error');
      }
    }
  };

  const handleEliminar = async (id, codigo, totalProductos) => {
    if (totalProductos > 0) {
      Swal.fire({
        title: 'No se puede eliminar',
        text: `El lote ${codigo} tiene ${totalProductos} productos asociados y no puede ser eliminado.`,
        icon: 'warning',
        confirmButtonText: 'Entendido'
      });
      return;
    }

    const result = await Swal.fire({
      title: '¿Estás seguro?',
      text: "No podrás revertir esta acción",
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#3085d6',
      cancelButtonColor: '#d33',
      confirmButtonText: 'Sí, eliminar',
      cancelButtonText: 'Cancelar'
    });

    if (result.isConfirmed) {
      try {
        await loteService.eliminar(id);
        Swal.fire('Eliminado', 'El lote ha sido eliminado', 'success');
        cargarLotes();
      } catch (error) {
        if (error.response && error.response.data && error.response.data.error) {
          Swal.fire('Error', error.response.data.error, 'error');
        } else {
          Swal.fire('Error', 'Error al eliminar el lote', 'error');
        }
      }
    }
  };

  return (
    <Container>
      <Row className="my-4">
        <Col>
          <h2>Gestión de Lotes</h2>
          <p className="text-muted">Administra los lotes de productos en el sistema</p>
        </Col>
      </Row>

      {/* Barra de búsqueda */}
      <Row className="mb-3">
        <Col md={6}>
          <InputGroup>
            <Form.Control
              type="text"
              placeholder="Buscar por código, nombre o descripción..."
              value={terminoBusqueda}
              onChange={(e) => setTerminoBusqueda(e.target.value)}
              onKeyPress={(e) => {
                if (e.key === 'Enter') handleBuscar();
              }}
            />
            <Button variant="outline-secondary" onClick={handleBuscar}>
              <FaSearch />
            </Button>
          </InputGroup>
        </Col>
        <Col md={6} className="text-end">
          <Button variant="primary" onClick={() => handleShowModal()}>
            <FaPlus className="me-1" /> Agregar Lote
          </Button>
        </Col>
      </Row>

      {/* Contador de resultados */}
      {lotesFiltrados.length > 0 && (
        <Row className="mb-2">
          <Col>
            <Badge bg="secondary" className="p-2">
              Mostrando {lotesFiltrados.length} de {lotes.length} lotes
              {terminoBusqueda && ` para "${terminoBusqueda}"`}
            </Badge>
          </Col>
        </Row>
      )}

      <Row>
        <Col>
          <Card>
            <Card.Body>
              {lotesFiltrados.length === 0 ? (
                <p className="text-center text-muted py-4">
                  {terminoBusqueda 
                    ? `No se encontraron lotes para "${terminoBusqueda}"` 
                    : 'No hay lotes registrados. Haz clic en "Agregar Lote" para comenzar.'
                  }
                </p>
              ) : (
                <Table striped bordered hover responsive>
                  <thead>
                    <tr>
                      <th>Código</th>
                      <th>Nombre</th>
                      <th>Descripción</th>
                      <th>Productos</th>
                      <th>Fecha Registro</th>
                      <th>Acciones</th>
                    </tr>
                  </thead>
                  <tbody>
                    {lotesFiltrados.map((lote) => (
                      <tr key={lote.l_id}>
                        <td>
                          <Badge bg="primary">{lote.l_codigo}</Badge>
                        </td>
                        <td>{lote.l_nombre}</td>
                        <td>{lote.l_descripcion || '-'}</td>
                        <td>
                          <Badge 
                            bg={lote.total_productos > 0 ? "success" : "secondary"}
                            className="p-2"
                          >
                            {lote.total_productos} productos
                          </Badge>
                        </td>
                        <td>{new Date(lote.l_fecha_registro).toLocaleDateString()}</td>
                        <td>
                          <Button
                            variant="info"
                            size="sm"
                            className="me-2"
                            onClick={() => mostrarProductos(lote)}
                            title="Ver productos"
                            disabled={lote.total_productos === 0}
                          >
                            <FaEye />
                          </Button>
                          <Button
                            variant="warning"
                            size="sm"
                            className="me-2"
                            onClick={() => handleShowModal(lote)}
                            title="Editar"
                          >
                            <FaEdit />
                          </Button>
                          <Button
                            variant="danger"
                            size="sm"
                            onClick={() => handleEliminar(lote.l_id, lote.l_codigo, lote.total_productos)}
                            title="Eliminar"
                            disabled={lote.total_productos > 0}
                          >
                            <FaTrash />
                          </Button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </Table>
              )}
            </Card.Body>
          </Card>
        </Col>
      </Row>

      {/* Modal para agregar/editar lote */}
      <Modal show={showModal} onHide={handleCloseModal} size="lg">
        <Modal.Header closeButton>
          <Modal.Title>
            {editingLote ? 'Editar Lote' : 'Agregar Lote'}
          </Modal.Title>
        </Modal.Header>
        <Form onSubmit={handleSubmit}>
          <Modal.Body>
            <Row>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Código *</Form.Label>
                  <Form.Control
                    type="text"
                    name="codigo"
                    value={formData.codigo}
                    onChange={handleInputChange}
                    required
                    placeholder="Ej: LOTE-001"
                  />
                </Form.Group>
              </Col>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Nombre *</Form.Label>
                  <Form.Control
                    type="text"
                    name="nombre"
                    value={formData.nombre}
                    onChange={handleInputChange}
                    required
                    placeholder="Ej: Lote Principal"
                  />
                </Form.Group>
              </Col>
            </Row>

            <Row>
              <Col md={12}>
                <Form.Group className="mb-3">
                  <Form.Label>Descripción</Form.Label>
                  <Form.Control
                    as="textarea"
                    rows={3}
                    name="descripcion"
                    value={formData.descripcion}
                    onChange={handleInputChange}
                    placeholder="Descripción detallada del lote..."
                  />
                </Form.Group>
              </Col>
            </Row>

            {editingLote && editingLote.total_productos > 0 && (
              <Alert variant="info" className="mt-3">
                <FaExclamationTriangle className="me-2" />
                Este lote tiene {editingLote.total_productos} productos asociados.
              </Alert>
            )}
          </Modal.Body>
          <Modal.Footer>
            <Button variant="secondary" onClick={handleCloseModal}>
              Cancelar
            </Button>
            <Button variant="primary" type="submit">
              {editingLote ? 'Actualizar' : 'Crear'}
            </Button>
          </Modal.Footer>
        </Form>
      </Modal>

      {/* Modal para mostrar productos del lote */}
      <Modal show={showProductosModal} onHide={handleCloseProductosModal} size="xl">
        <Modal.Header closeButton>
          <Modal.Title>
            Productos del Lote: {loteSeleccionado?.l_codigo} - {loteSeleccionado?.l_nombre}
          </Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {cargandoProductos ? (
            <div className="text-center py-4">
              <div className="spinner-border text-primary" role="status">
                <span className="visually-hidden">Cargando...</span>
              </div>
              <p className="mt-2">Cargando productos...</p>
            </div>
          ) : productosLote.length === 0 ? (
            <p className="text-center text-muted py-4">
              No hay productos registrados en este lote.
            </p>
          ) : (
            <Table striped bordered hover responsive>
              <thead>
                <tr>
                  <th>Código</th>
                  <th>Nombre</th>
                  <th>Categoría</th>
                  <th>Marca</th>
                  <th>Precio</th>
                  <th>Stock</th>
                  <th>Proveedor</th>
                  <th>Unidad</th>
                </tr>
              </thead>
              <tbody>
                {productosLote.map((producto) => (
                  <tr key={producto.p_id}>
                    <td>
                      <Badge bg="secondary">{producto.p_codigo}</Badge>
                    </td>
                    <td>{producto.p_nombre}</td>
                    <td>{producto.p_categoria}</td>
                    <td>{producto.p_marca}</td>
                    <td>Q{producto.p_precio}</td>
                    <td>
                      <Badge bg={producto.p_stock > 0 ? "success" : "danger"}>
                        {producto.p_stock}
                      </Badge>
                    </td>
                    <td>{producto.proveedor_nombre || 'N/A'}</td>
                    <td>{producto.unidad_medida || 'N/A'}</td>
                  </tr>
                ))}
              </tbody>
            </Table>
          )}
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={handleCloseProductosModal}>
            Cerrar
          </Button>
        </Modal.Footer>
      </Modal>
    </Container>
  );
};

export default PagLotes;