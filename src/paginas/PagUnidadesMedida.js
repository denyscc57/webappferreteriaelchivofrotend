import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Button, Table, Modal, Form, InputGroup, Badge, Alert } from 'react-bootstrap';
import { FaSearch, FaEdit, FaTrash, FaPlus, FaExclamationTriangle } from 'react-icons/fa';
import Swal from 'sweetalert2';
import { unidadMedidaService } from '../servicios/ServicioUnidadMedida';
import { useAuth } from '../context/AuthContext';

const PagUnidadesMedida = () => {
  const [unidades, setUnidades] = useState([]);
  const [unidadesFiltradas, setUnidadesFiltradas] = useState([]);
  const [terminoBusqueda, setTerminoBusqueda] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editingUnidad, setEditingUnidad] = useState(null);
  const [formData, setFormData] = useState({
    unidad: ''
  });
  const { tienePermiso } = useAuth();
  const esAdministrador = tienePermiso([1]);

  useEffect(() => {
    cargarUnidades();
  }, []);

  useEffect(() => {
    filtrarUnidades();
  }, [terminoBusqueda, unidades]);

  const cargarUnidades = async () => {
    try {
      const data = await unidadMedidaService.obtenerTodos();
      setUnidades(data);
    } catch (error) {
      Swal.fire('Error', 'No se pudieron cargar las unidades de medida', 'error');
    }
  };

  const filtrarUnidades = () => {
    if (!terminoBusqueda.trim()) {
      setUnidadesFiltradas(unidades);
      return;
    }

    const termino = terminoBusqueda.toLowerCase();
    const filtradas = unidades.filter(unidad =>
      unidad.m_unidad.toLowerCase().includes(termino)
    );
    setUnidadesFiltradas(filtradas);
  };

  const handleBuscar = async () => {
    if (!terminoBusqueda.trim()) {
      cargarUnidades();
      return;
    }

    try {
      const data = await unidadMedidaService.buscar(terminoBusqueda);
      setUnidadesFiltradas(data);
    } catch (error) {
      Swal.fire('Error', 'Error al buscar unidades de medida', 'error');
    }
  };

  const handleShowModal = (unidad = null) => {
    if (unidad) {
      setEditingUnidad(unidad);
      setFormData({
        unidad: unidad.m_unidad
      });
    } else {
      setEditingUnidad(null);
      setFormData({
        unidad: ''
      });
    }
    setShowModal(true);
  };

  const handleCloseModal = () => {
    setShowModal(false);
    setEditingUnidad(null);
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingUnidad) {
        await unidadMedidaService.actualizar(editingUnidad.m_id, formData);
        Swal.fire('Éxito', 'Unidad de medida actualizada correctamente', 'success');
      } else {
        await unidadMedidaService.crear(formData);
        Swal.fire('Éxito', 'Unidad de medida creada correctamente', 'success');
      }
      cargarUnidades();
      handleCloseModal();
    } catch (error) {
      console.error('Error al guardar unidad:', error);
      
      if (error.response && error.response.data && error.response.data.error) {
        Swal.fire('Error', error.response.data.error, 'error');
      } else {
        Swal.fire('Error', 'Error al guardar la unidad de medida', 'error');
      }
    }
  };

  const handleEliminar = async (id, unidad) => {
    const result = await Swal.fire({
      title: '¿Estás seguro?',
      text: `¿Deseas eliminar la unidad "${unidad}"?`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#3085d6',
      cancelButtonColor: '#d33',
      confirmButtonText: 'Sí, eliminar',
      cancelButtonText: 'Cancelar'
    });

    if (result.isConfirmed) {
      try {
        await unidadMedidaService.eliminar(id);
        Swal.fire('Eliminado', 'La unidad de medida ha sido eliminada', 'success');
        cargarUnidades();
      } catch (error) {
        console.error('Error al eliminar unidad:', error);
        
        if (error.response && error.response.data && error.response.data.error) {
          Swal.fire('Error', error.response.data.error, 'error');
        } else {
          Swal.fire('Error', 'Error al eliminar la unidad de medida', 'error');
        }
      }
    }
  };

  return (
    <Container>
      <Row className="my-4">
        <Col>
          <h2>Gestión de Unidades de Medida</h2>
          {!esAdministrador && (
            <Alert variant="warning" className="mt-3">
              <FaExclamationTriangle className="me-2" />
              Solo los administradores pueden modificar las unidades de medida
            </Alert>
          )}
        </Col>
      </Row>

      {/* Barra de búsqueda */}
      <Row className="mb-3">
        <Col md={6}>
          <InputGroup>
            <Form.Control
              type="text"
              placeholder="Buscar unidades de medida..."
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
          {esAdministrador && (
            <Button variant="primary" onClick={() => handleShowModal()}>
              <FaPlus className="me-1" /> Agregar Unidad
            </Button>
          )}
        </Col>
      </Row>

      {/* Contador de resultados */}
      {unidadesFiltradas.length > 0 && (
        <Row className="mb-2">
          <Col>
            <Badge bg="secondary" className="p-2">
              Mostrando {unidadesFiltradas.length} de {unidades.length} unidades
              {terminoBusqueda && ` para "${terminoBusqueda}"`}
            </Badge>
          </Col>
        </Row>
      )}

      <Row>
        <Col>
          <Card>
            <Card.Body>
              {unidadesFiltradas.length === 0 ? (
                <p className="text-center text-muted py-4">
                  {terminoBusqueda 
                    ? `No se encontraron unidades para "${terminoBusqueda}"` 
                    : 'No hay unidades de medida registradas.'
                  }
                </p>
              ) : (
                <Table striped bordered hover responsive>
                  <thead>
                    <tr>
                      <th>ID</th>
                      <th>Unidad de Medida</th>
                      <th>Fecha de Registro</th>
                      {esAdministrador && <th>Acciones</th>}
                    </tr>
                  </thead>
                  <tbody>
                    {unidadesFiltradas.map((unidad) => (
                      <tr key={unidad.m_id}>
                        <td>{unidad.m_id}</td>
                        <td>{unidad.m_unidad}</td>
                        <td>{new Date(unidad.m_fecha_registro).toLocaleDateString()}</td>
                        {esAdministrador && (
                          <td>
                            <Button
                              variant="warning"
                              size="sm"
                              className="me-2"
                              onClick={() => handleShowModal(unidad)}
                              title="Editar"
                            >
                              <FaEdit />
                            </Button>
                            <Button
                              variant="danger"
                              size="sm"
                              onClick={() => handleEliminar(unidad.m_id, unidad.m_unidad)}
                              title="Eliminar"
                            >
                              <FaTrash />
                            </Button>
                          </td>
                        )}
                      </tr>
                    ))}
                  </tbody>
                </Table>
              )}
            </Card.Body>
          </Card>
        </Col>
      </Row>

      {/* Modal para agregar/editar unidad */}
      <Modal show={showModal} onHide={handleCloseModal}>
        <Modal.Header closeButton>
          <Modal.Title>
            {editingUnidad ? 'Editar Unidad de Medida' : 'Agregar Unidad de Medida'}
          </Modal.Title>
        </Modal.Header>
        <Form onSubmit={handleSubmit}>
          <Modal.Body>
            <Form.Group className="mb-3">
              <Form.Label>Unidad de Medida *</Form.Label>
              <Form.Control
                type="text"
                name="unidad"
                value={formData.unidad}
                onChange={handleInputChange}
                placeholder="Ej: Kilogramo, Litro, Metro, etc."
                required
              />
            </Form.Group>
          </Modal.Body>
          <Modal.Footer>
            <Button variant="secondary" onClick={handleCloseModal}>
              Cancelar
            </Button>
            <Button variant="primary" type="submit">
              {editingUnidad ? 'Actualizar' : 'Crear'}
            </Button>
          </Modal.Footer>
        </Form>
      </Modal>
    </Container>
  );
};

export default PagUnidadesMedida;