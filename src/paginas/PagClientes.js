import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Button, Table, Modal, Form, InputGroup, Badge } from 'react-bootstrap';
import { FaSearch, FaEdit, FaTrash, FaPlus, FaUser, FaUserTie } from 'react-icons/fa';
import Swal from 'sweetalert2';
import { clienteService } from '../servicios/ServicioCliente';

const PagClientes = () => {
  const [clientes, setClientes] = useState([]);
  const [clientesFiltrados, setClientesFiltrados] = useState([]);
  const [terminoBusqueda, setTerminoBusqueda] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editingCliente, setEditingCliente] = useState(null);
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
    cargarClientes();
  }, []);

  useEffect(() => {
    filtrarClientes();
  }, [terminoBusqueda, clientes]);

  const cargarClientes = async () => {
    try {
      const data = await clienteService.obtenerTodos();
      setClientes(data);
    } catch (error) {
      Swal.fire('Error', 'No se pudieron cargar los clientes', 'error');
    }
  };

  const filtrarClientes = () => {
    if (!terminoBusqueda.trim()) {
      setClientesFiltrados(clientes);
      return;
    }

    const termino = terminoBusqueda.toLowerCase();
    const filtrados = clientes.filter(cliente =>
      cliente.c_nombres.toLowerCase().includes(termino) ||
      cliente.c_apellidos.toLowerCase().includes(termino) ||
      cliente.c_identificacion.toString().includes(termino)
    );
    setClientesFiltrados(filtrados);
  };

  const handleBuscar = async () => {
    if (!terminoBusqueda.trim()) {
      cargarClientes();
      return;
    }

    try {
      const data = await clienteService.buscar(terminoBusqueda);
      setClientesFiltrados(data);
    } catch (error) {
      Swal.fire('Error', 'Error al buscar clientes', 'error');
    }
  };

  const handleShowModal = (cliente = null) => {
    if (cliente) {
      setEditingCliente(cliente);
      setFormData({
        nombres: cliente.c_nombres,
        apellidos: cliente.c_apellidos,
        identificacion: cliente.c_identificacion,
        email: cliente.c_email || '',
        ciudad: cliente.c_ciudad || '',
        direccion: cliente.c_direccion || '',
        celular: cliente.c_celular || '',
        tipo: cliente.c_tipo?.toString() || '1'
      });
    } else {
      setEditingCliente(null);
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
    setEditingCliente(null);
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingCliente) {
        await clienteService.actualizar(editingCliente.c_id, formData);
        Swal.fire('Éxito', 'Cliente actualizado correctamente', 'success');
      } else {
        await clienteService.crear(formData);
        Swal.fire('Éxito', 'Cliente creado correctamente', 'success');
      }
      cargarClientes();
      handleCloseModal();
    } catch (error) {
      console.error('Error al guardar cliente:', error);
      
      if (error.response && error.response.data && error.response.data.error) {
        if (error.response.data.error.includes('identificación')) {
          Swal.fire('Error', 'La identificación ya existe', 'error');
        } else {
          Swal.fire('Error', error.response.data.error, 'error');
        }
      } else {
        Swal.fire('Error', 'Error al guardar el cliente', 'error');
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
        await clienteService.eliminar(id);
        Swal.fire('Eliminado', 'El cliente ha sido eliminado', 'success');
        cargarClientes();
      } catch (error) {
        Swal.fire('Error', 'Error al eliminar el cliente', 'error');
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
          <h2>Gestión de Clientes</h2>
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
            <FaPlus className="me-1" /> Agregar Cliente
          </Button>
        </Col>
      </Row>

      {/* Contador de resultados */}
      {clientesFiltrados.length > 0 && (
        <Row className="mb-2">
          <Col>
            <Badge bg="secondary" className="p-2">
              Mostrando {clientesFiltrados.length} de {clientes.length} clientes
              {terminoBusqueda && ` para "${terminoBusqueda}"`}
            </Badge>
          </Col>
        </Row>
      )}

      <Row>
        <Col>
          <Card>
            <Card.Body>
              {clientesFiltrados.length === 0 ? (
                <p className="text-center text-muted py-4">
                  {terminoBusqueda 
                    ? `No se encontraron clientes para "${terminoBusqueda}"` 
                    : 'No hay clientes registrados. Haz clic en "Agregar Cliente" para comenzar.'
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
                    {clientesFiltrados.map((cliente) => (
                      <tr key={cliente.c_id}>
                        <td>{cliente.c_identificacion}</td>
                        <td>{cliente.c_nombres}</td>
                        <td>{cliente.c_apellidos}</td>
                        <td>{cliente.c_email || '-'}</td>
                        <td>{cliente.c_celular || '-'}</td>
                        <td>
                          {getTipoIcono(cliente.c_tipo)} {getTipoTexto(cliente.c_tipo)}
                        </td>
                        <td>
                          <Button
                            variant="warning"
                            size="sm"
                            className="me-2"
                            onClick={() => handleShowModal(cliente)}
                            title="Editar"
                          >
                            <FaEdit />
                          </Button>
                          <Button
                            variant="danger"
                            size="sm"
                            onClick={() => handleEliminar(cliente.c_id)}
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

      {/* Modal para agregar/editar cliente */}
      <Modal show={showModal} onHide={handleCloseModal} size="lg">
        <Modal.Header closeButton>
          <Modal.Title>
            {editingCliente ? 'Editar Cliente' : 'Agregar Cliente'}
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
                  <Form.Label>Tipo de Cliente</Form.Label>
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
              {editingCliente ? 'Actualizar' : 'Crear'}
            </Button>
          </Modal.Footer>
        </Form>
      </Modal>
    </Container>
  );
};

export default PagClientes;