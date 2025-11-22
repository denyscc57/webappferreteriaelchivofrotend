import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Button, Table, Modal, Form, Badge } from 'react-bootstrap';
import Swal from 'sweetalert2';
import { usuarioService } from '../servicios/ServicioUsuario';

const PagUsuarios = () => {
  const [usuarios, setUsuarios] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [editingUser, setEditingUser] = useState(null);
  const [formData, setFormData] = useState({
    nombres: '',
    apellidos: '',
    identificacion: '',
    email: '',
    ciudad: '',
    direccion: '',
    celular: '',
    tipo: '3',
    contrasena: '',
    confirmarContrasena: ''
  });

  useEffect(() => {
    cargarUsuarios();
  }, []);

  const cargarUsuarios = async () => {
    try {
      const data = await usuarioService.obtenerTodos();
      setUsuarios(data);
    } catch (error) {
      Swal.fire('Error', 'No se pudieron cargar los usuarios', 'error');
    }
  };

  const handleShowModal = (usuario = null) => {
    if (usuario) {
      setEditingUser(usuario);
      setFormData({
        nombres: usuario.u_nombres,
        apellidos: usuario.u_apellidos,
        identificacion: usuario.u_identificacion,
        email: usuario.u_email,
        ciudad: usuario.u_ciudad || '',
        direccion: usuario.u_direccion || '',
        celular: usuario.u_celular || '',
        tipo: usuario.u_tipo.toString(),
        contrasena: '',
        confirmarContrasena: ''
      });
    } else {
      setEditingUser(null);
      setFormData({
        nombres: '',
        apellidos: '',
        identificacion: '',
        email: '',
        ciudad: '',
        direccion: '',
        celular: '',
        tipo: '3',
        contrasena: '',
        confirmarContrasena: ''
      });
    }
    setShowModal(true);
  };

  const handleCloseModal = () => {
    setShowModal(false);
    setEditingUser(null);
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  const obtenerTipoTexto = (tipo) => {
    const tipos = {
      1: 'Administrador',
      2: 'Bodega',
      3: 'Vendedor'
    };
    return tipos[tipo] || 'Desconocido';
  };

  const obtenerBadgeVariant = (tipo) => {
    const variants = {
      1: 'danger',
      2: 'success',
      3: 'warning'
    };
    return variants[tipo] || 'secondary';
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Validar contraseñas si es nuevo usuario o se está cambiando
    if (!editingUser && formData.contrasena !== formData.confirmarContrasena) {
      Swal.fire('Error', 'Las contraseñas no coinciden', 'error');
      return;
    }

    if (!editingUser && formData.contrasena.length < 4) {
      Swal.fire('Error', 'La contraseña debe tener al menos 4 caracteres', 'error');
      return;
    }

    try {
      const usuarioData = {
        nombres: formData.nombres,
        apellidos: formData.apellidos,
        identificacion: formData.identificacion,
        email: formData.email,
        ciudad: formData.ciudad,
        direccion: formData.direccion,
        celular: formData.celular,
        tipo: parseInt(formData.tipo),
        contrasena: formData.contrasena || undefined // Solo enviar si hay valor
      };

      if (editingUser) {
        await usuarioService.actualizar(editingUser.u_id, usuarioData);
        Swal.fire('Éxito', 'Usuario actualizado correctamente', 'success');
      } else {
        await usuarioService.crear(usuarioData);
        Swal.fire('Éxito', 'Usuario creado correctamente', 'success');
      }
      cargarUsuarios();
      handleCloseModal();
    } catch (error) {
      Swal.fire('Error', error.response?.data?.error || 'Error al guardar el usuario', 'error');
    }
  };

  const handleEliminar = async (usuario) => {
    const result = await Swal.fire({
      title: '¿Estás seguro?',
      text: `¿Deseas ${usuario.u_activo ? 'desactivar' : 'reactivar'} al usuario ${usuario.u_nombres}?`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#3085d6',
      cancelButtonColor: '#d33',
      confirmButtonText: usuario.u_activo ? 'Sí, desactivar' : 'Sí, reactivar',
      cancelButtonText: 'Cancelar'
    });

    if (result.isConfirmed) {
      try {
        if (usuario.u_activo) {
          await usuarioService.eliminar(usuario.u_id);
          Swal.fire('Desactivado', 'El usuario ha sido desactivado', 'success');
        } else {
          await usuarioService.reactivar(usuario.u_id);
          Swal.fire('Reactivado', 'El usuario ha sido reactivado', 'success');
        }
        cargarUsuarios();
      } catch (error) {
        Swal.fire('Error', 'Error al cambiar el estado del usuario', 'error');
      }
    }
  };

  return (
    <Container>
      <Row className="my-4">
        <Col>
          <h2>Gestión de Usuarios (Nómina)</h2>
          <Button variant="primary" onClick={() => handleShowModal()}>
            + Agregar Usuario
          </Button>
        </Col>
      </Row>

      <Row>
        <Col>
          <Card>
            <Card.Body>
              {usuarios.length === 0 ? (
                <p>No hay usuarios registrados.</p>
              ) : (
                <Table responsive striped bordered hover>
                  <thead>
                    <tr>
                      <th>Nombre</th>
                      <th>Email</th>
                      <th>Identificación</th>
                      <th>Tipo</th>
                      <th>Teléfono</th>
                      <th>Estado</th>
                      <th>Acciones</th>
                    </tr>
                  </thead>
                  <tbody>
                    {usuarios.map((usuario) => (
                      <tr key={usuario.u_id}>
                        <td>{usuario.u_nombres} {usuario.u_apellidos}</td>
                        <td>{usuario.u_email}</td>
                        <td>{usuario.u_identificacion}</td>
                        <td>
                          <Badge bg={obtenerBadgeVariant(usuario.u_tipo)}>
                            {obtenerTipoTexto(usuario.u_tipo)}
                          </Badge>
                        </td>
                        <td>{usuario.u_celular || 'N/A'}</td>
                        <td>
                          <Badge bg={usuario.u_activo ? 'success' : 'secondary'}>
                            {usuario.u_activo ? 'Activo' : 'Inactivo'}
                          </Badge>
                        </td>
                        <td>
                          <Button
                            variant="warning"
                            size="sm"
                            className="me-2"
                            onClick={() => handleShowModal(usuario)}
                          >
                            Editar
                          </Button>
                          <Button
                            variant={usuario.u_activo ? 'danger' : 'success'}
                            size="sm"
                            onClick={() => handleEliminar(usuario)}
                          >
                            {usuario.u_activo ? 'Desactivar' : 'Reactivar'}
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

      {/* Modal para agregar/editar usuario */}
      <Modal show={showModal} onHide={handleCloseModal} size="lg">
        <Modal.Header closeButton>
          <Modal.Title>
            {editingUser ? 'Editar Usuario' : 'Agregar Usuario'}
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
                  <Form.Label>Email *</Form.Label>
                  <Form.Control
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleInputChange}
                    required
                  />
                </Form.Group>
              </Col>
            </Row>

            <Row>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Teléfono</Form.Label>
                  <Form.Control
                    type="tel"
                    name="celular"
                    value={formData.celular}
                    onChange={handleInputChange}
                  />
                </Form.Group>
              </Col>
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
            </Row>

            <Row>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Tipo de Usuario *</Form.Label>
                  <Form.Select
                    name="tipo"
                    value={formData.tipo}
                    onChange={handleInputChange}
                    required
                  >
                    <option value="3">Vendedor</option>
                    <option value="2">Bodega</option>
                    <option value="1">Administrador</option>
                  </Form.Select>
                </Form.Group>
              </Col>
              <Col md={6}>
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

            {!editingUser && (
              <Row>
                <Col md={6}>
                  <Form.Group className="mb-3">
                    <Form.Label>Contraseña *</Form.Label>
                    <Form.Control
                      type="password"
                      name="contrasena"
                      value={formData.contrasena}
                      onChange={handleInputChange}
                      required={!editingUser}
                      minLength={4}
                    />
                  </Form.Group>
                </Col>
                <Col md={6}>
                  <Form.Group className="mb-3">
                    <Form.Label>Confirmar Contraseña *</Form.Label>
                    <Form.Control
                      type="password"
                      name="confirmarContrasena"
                      value={formData.confirmarContrasena}
                      onChange={handleInputChange}
                      required={!editingUser}
                    />
                  </Form.Group>
                </Col>
              </Row>
            )}

            {editingUser && (
              <Row>
                <Col md={6}>
                  <Form.Group className="mb-3">
                    <Form.Label>Nueva Contraseña (opcional)</Form.Label>
                    <Form.Control
                      type="password"
                      name="contrasena"
                      value={formData.contrasena}
                      onChange={handleInputChange}
                      placeholder="Dejar vacío para no cambiar"
                    />
                  </Form.Group>
                </Col>
                <Col md={6}>
                  <Form.Group className="mb-3">
                    <Form.Label>Confirmar Nueva Contraseña</Form.Label>
                    <Form.Control
                      type="password"
                      name="confirmarContrasena"
                      value={formData.confirmarContrasena}
                      onChange={handleInputChange}
                      placeholder="Confirmar nueva contraseña"
                    />
                  </Form.Group>
                </Col>
              </Row>
            )}
          </Modal.Body>
          <Modal.Footer>
            <Button variant="secondary" onClick={handleCloseModal}>
              Cancelar
            </Button>
            <Button variant="primary" type="submit">
              {editingUser ? 'Actualizar' : 'Crear'}
            </Button>
          </Modal.Footer>
        </Form>
      </Modal>
    </Container>
  );
};

export default PagUsuarios;