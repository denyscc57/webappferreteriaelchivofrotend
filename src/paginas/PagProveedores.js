import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Button, Table, Modal, Form, InputGroup, Badge } from 'react-bootstrap';
import { FaSearch, FaEdit, FaTrash, FaPlus, FaUser, FaUserTie } from 'react-icons/fa';
import Swal from 'sweetalert2';
import { proveedorService } from '../servicios/ServicioProveedor';

const PagProveedores = () => {
  const [proveedores, setProveedores] = useState([]);
  const [proveedoresFiltrados, setProveedoresFiltrados] = useState([]);
  const [terminoBusqueda, setTerminoBusqueda] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editingProveedor, setEditingProveedor] = useState(null);
  const [formData, setFormData] = useState({
    nombres: '',
    apellidos: '',
    identificacion: '',
    email: '',
    ciudad: '',
    direccion: '',
    celular: '',
    tipo: '1'
  });

  useEffect(() => {
    cargarProveedores();
  }, []);

  useEffect(() => {
    filtrarProveedores();
  }, [terminoBusqueda, proveedores]);

  const cargarProveedores = async () => {
    try {
      const data = await proveedorService.obtenerTodos();
      setProveedores(data);
    } catch (error) {
      Swal.fire('Error', 'No se pudieron cargar los proveedores', 'error');
    }
  };

  const filtrarProveedores = () => {
    if (!terminoBusqueda.trim()) {
      setProveedoresFiltrados(proveedores);
      return;
    }

    const termino = terminoBusqueda.toLowerCase();
    const filtrados = proveedores.filter(proveedor =>
      proveedor.pr_nombres.toLowerCase().includes(termino) ||
      proveedor.pr_apellidos.toLowerCase().includes(termino) ||
      proveedor.pr_identificacion.toString().includes(termino)
    );
    setProveedoresFiltrados(filtrados);
  };

  const handleBuscar = async () => {
    if (!terminoBusqueda.trim()) {
      cargarProveedores();
      return;
    }

    try {
      const data = await proveedorService.buscar(terminoBusqueda);
      setProveedoresFiltrados(data);
    } catch (error) {
      Swal.fire('Error', 'Error al buscar proveedores', 'error');
    }
  };

  const handleShowModal = (proveedor = null) => {
    if (proveedor) {
      setEditingProveedor(proveedor);
      setFormData({
        nombres: proveedor.pr_nombres,
        apellidos: proveedor.pr_apellidos,
        identificacion: proveedor.pr_identificacion,
        email: proveedor.pr_email || '',
        ciudad: proveedor.pr_ciudad || '',
        direccion: proveedor.pr_direccion || '',
        celular: proveedor.pr_celular || '',
        tipo: proveedor.pr_tipo?.toString() || '1'
      });
    } else {
      setEditingProveedor(null);
      setFormData({
        nombres: '',
        apellidos: '',
        identificacion: '',
        email: '',
        ciudad: '',
        direccion: '',
        celular: '',
        tipo: '1'
      });
    }
    setShowModal(true);
  };

  const handleCloseModal = () => {
    setShowModal(false);
    setEditingProveedor(null);
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingProveedor) {
        await proveedorService.actualizar(editingProveedor.pr_id, formData);
        Swal.fire('Éxito', 'Proveedor actualizado correctamente', 'success');
      } else {
        await proveedorService.crear(formData);
        Swal.fire('Éxito', 'Proveedor creado correctamente', 'success');
      }
      cargarProveedores();
      handleCloseModal();
    } catch (error) {
      console.error('Error al guardar proveedor:', error);
      
      if (error.response && error.response.data && error.response.data.error) {
        if (error.response.data.error.includes('identificación')) {
          Swal.fire('Error', 'La identificación ya existe', 'error');
        } else {
          Swal.fire('Error', error.response.data.error, 'error');
        }
      } else {
        Swal.fire('Error', 'Error al guardar el proveedor', 'error');
      }
    }
  };

  const handleEliminar = async (id) => {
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
        await proveedorService.eliminar(id);
        Swal.fire('Eliminado', 'El proveedor ha sido eliminado', 'success');
        cargarProveedores();
      } catch (error) {
        Swal.fire('Error', 'Error al eliminar el proveedor', 'error');
      }
    }
  };

  const getTipoTexto = (tipo) => {
    return tipo === 2 ? 'Mayorista' : 'Normal';
  };

  const getTipoIcono = (tipo) => {
    return tipo === 2 ? <FaUserTie className="text-warning" /> : <FaUser className="text-primary" />;
  };

  return (
    <Container>
      <Row className="my-4">
        <Col>
          <h2>Gestión de Proveedores</h2>
        </Col>
      </Row>

      {/* Barra de búsqueda */}
      <Row className="mb-3">
        <Col md={6}>
          <InputGroup>
            <Form.Control
              type="text"
              placeholder="Buscar por nombre, apellido o identificación..."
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
            <FaPlus className="me-1" /> Agregar Proveedor
          </Button>
        </Col>
      </Row>

      {/* Contador de resultados */}
      {proveedoresFiltrados.length > 0 && (
        <Row className="mb-2">
          <Col>
            <Badge bg="secondary" className="p-2">
              Mostrando {proveedoresFiltrados.length} de {proveedores.length} proveedores
              {terminoBusqueda && ` para "${terminoBusqueda}"`}
            </Badge>
          </Col>
        </Row>
      )}

      <Row>
        <Col>
          <Card>
            <Card.Body>
              {proveedoresFiltrados.length === 0 ? (
                <p className="text-center text-muted py-4">
                  {terminoBusqueda 
                    ? `No se encontraron proveedores para "${terminoBusqueda}"` 
                    : 'No hay proveedores registrados. Haz clic en "Agregar Proveedor" para comenzar.'
                  }
                </p>
              ) : (
                <Table striped bordered hover responsive>
                  <thead>
                    <tr>
                      <th>Identificación</th>
                      <th>Nombres</th>
                      <th>Apellidos</th>
                      <th>Email</th>
                      <th>Celular</th>
                      <th>Tipo</th>
                      <th>Acciones</th>
                    </tr>
                  </thead>
                  <tbody>
                    {proveedoresFiltrados.map((proveedor) => (
                      <tr key={proveedor.pr_id}>
                        <td>{proveedor.pr_identificacion}</td>
                        <td>{proveedor.pr_nombres}</td>
                        <td>{proveedor.pr_apellidos}</td>
                        <td>{proveedor.pr_email || '-'}</td>
                        <td>{proveedor.pr_celular || '-'}</td>
                        <td>
                          {getTipoIcono(proveedor.pr_tipo)} {getTipoTexto(proveedor.pr_tipo)}
                        </td>
                        <td>
                          <Button
                            variant="warning"
                            size="sm"
                            className="me-2"
                            onClick={() => handleShowModal(proveedor)}
                            title="Editar"
                          >
                            <FaEdit />
                          </Button>
                          <Button
                            variant="danger"
                            size="sm"
                            onClick={() => handleEliminar(proveedor.pr_id)}
                            title="Eliminar"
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

      {/* Modal para agregar/editar proveedor */}
      <Modal show={showModal} onHide={handleCloseModal} size="lg">
        <Modal.Header closeButton>
          <Modal.Title>
            {editingProveedor ? 'Editar Proveedor' : 'Agregar Proveedor'}
          </Modal.Title>
        </Modal.Header>
        <Form onSubmit={handleSubmit}>
          <Modal.Body>
            <Row>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Nombres *</Form.Label>
                  <Form.Control
                    type="text"
                    name="nombres"
                    value={formData.nombres}
                    onChange={handleInputChange}
                    required
                  />
                </Form.Group>
              </Col>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Apellidos *</Form.Label>
                  <Form.Control
                    type="text"
                    name="apellidos"
                    value={formData.apellidos}
                    onChange={handleInputChange}
                    required
                  />
                </Form.Group>
              </Col>
            </Row>

            <Row>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Identificación *</Form.Label>
                  <Form.Control
                    type="number"
                    name="identificacion"
                    value={formData.identificacion}
                    onChange={handleInputChange}
                    required
                  />
                </Form.Group>
              </Col>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Email</Form.Label>
                  <Form.Control
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleInputChange}
                  />
                </Form.Group>
              </Col>
            </Row>

            <Row>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Ciudad</Form.Label>
                  <Form.Control
                    type="text"
                    name="ciudad"
                    value={formData.ciudad}
                    onChange={handleInputChange}
                  />
                </Form.Group>
              </Col>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Celular</Form.Label>
                  <Form.Control
                    type="tel"
                    name="celular"
                    value={formData.celular}
                    onChange={handleInputChange}
                  />
                </Form.Group>
              </Col>
            </Row>

            <Row>
              <Col md={12}>
                <Form.Group className="mb-3">
                  <Form.Label>Dirección</Form.Label>
                  <Form.Control
                    as="textarea"
                    rows={2}
                    name="direccion"
                    value={formData.direccion}
                    onChange={handleInputChange}
                  />
                </Form.Group>
              </Col>
            </Row>

            <Row>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Tipo de Proveedor</Form.Label>
                  <Form.Select
                    name="tipo"
                    value={formData.tipo}
                    onChange={handleInputChange}
                  >
                    <option value="1">Normal</option>
                    <option value="2">Mayorista</option>
                  </Form.Select>
                </Form.Group>
              </Col>
            </Row>
          </Modal.Body>
          <Modal.Footer>
            <Button variant="secondary" onClick={handleCloseModal}>
              Cancelar
            </Button>
            <Button variant="primary" type="submit">
              {editingProveedor ? 'Actualizar' : 'Crear'}
            </Button>
          </Modal.Footer>
        </Form>
      </Modal>
    </Container>
  );
};

export default PagProveedores;