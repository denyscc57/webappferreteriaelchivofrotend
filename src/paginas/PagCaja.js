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
  Alert
} from 'react-bootstrap';
import Swal from 'sweetalert2';
import { cajaService } from '../servicios/ServicioCaja';

const PagCaja = () => {
  const { usuario } = useAuth();
  const [cajas, setCajas] = useState([]);
  const [cajaAbierta, setCajaAbierta] = useState(null);
  const [showAbrirModal, setShowAbrirModal] = useState(false);
  const [showCerrarModal, setShowCerrarModal] = useState(false);
  const [cargando, setCargando] = useState(false);

  const [formAbrir, setFormAbrir] = useState({
    monto_inicial: '0',
    id_usuario: usuario.id // ← Esto va en el BODY para POST
  });

  const [formCerrar, setFormCerrar] = useState({
    monto_final: '0',
    id_usuario: usuario.id // ← Esto va en el BODY para PUT
  });

  useEffect(() => {
    cargarDatos();
  }, []);

  const cargarDatos = async () => {
    try {
      setCargando(true);
      
      // Cargar caja abierta del usuario actual (GET con query param)
      try {
        const cajaData = await cajaService.obtenerCajaAbierta(usuario.id);
        setCajaAbierta(cajaData);
      } catch (error) {
        // Si no hay caja abierta (404), no es un error
        if (error.response?.status === 404) {
          setCajaAbierta(null);
        } else {
          throw error;
        }
      }
      
      // Cargar historial de cajas (GET con query param)
      const cajasData = await cajaService.obtenerCajas({ 
        id_usuario: usuario.id 
      });
      setCajas(cajasData);
    } catch (error) {
      console.error('Error cargando datos de caja:', error);
      Swal.fire('Error', 'No se pudieron cargar los datos de caja', 'error');
    } finally {
      setCargando(false);
    }
  };

  const handleAbrirCaja = async (e) => {
    e.preventDefault();
    try {
      // POST con id_usuario en el body (igual que inventario)
      await cajaService.abrirCaja(formAbrir);
      Swal.fire({
        title: '¡Éxito!',
        text: 'Caja abierta correctamente',
        icon: 'success',
        timer: 2000
      });
      setShowAbrirModal(false);
      cargarDatos();
    } catch (error) {
      console.error('Error abriendo caja:', error);
      Swal.fire({
        title: 'Error',
        text: error.response?.data?.error || 'Error al abrir caja',
        icon: 'error'
      });
    }
  };

  const handleCerrarCaja = async (e) => {
    e.preventDefault();
    try {
      // PUT con id_usuario en el body (igual que inventario)
      await cajaService.cerrarCaja(cajaAbierta.ca_id, formCerrar);
      Swal.fire({
        title: '¡Éxito!',
        text: 'Caja cerrada correctamente',
        icon: 'success',
        timer: 2000
      });
      setShowCerrarModal(false);
      cargarDatos();
    } catch (error) {
      console.error('Error cerrando caja:', error);
      Swal.fire({
        title: 'Error',
        text: error.response?.data?.error || 'Error al cerrar caja',
        icon: 'error'
      });
    }
  };

  const formatearFecha = (fechaISO) => {
    if (!fechaISO) return 'N/A';
    const fecha = new Date(fechaISO);
    return fecha.toLocaleDateString() + ' ' + fecha.toLocaleTimeString();
  };

  const formatearMoneda = (monto) => {
    return new Intl.NumberFormat('es-GT', { style: 'currency', currency: 'GTQ' }).format(monto || 0);
  };

  const obtenerEstadoBadge = (estado) => {
    return estado === 'abierta' 
      ? <Badge bg="success">Abierta</Badge> 
      : <Badge bg="secondary">Cerrada</Badge>;
  };

  return (
    <Container fluid>
      <Row className="my-4">
        <Col>
          <h2 className="mb-3">Gestión de Caja</h2>
          
          {/* Estado actual de caja */}
          <Card className="mb-4">
            <Card.Header>
              <h5 className="mb-0">Estado Actual</h5>
            </Card.Header>
            <Card.Body>
              {cargando ? (
                <div className="text-center">
                  <div className="spinner-border text-primary" role="status">
                    <span className="visually-hidden">Cargando...</span>
                  </div>
                </div>
              ) : cajaAbierta ? (
                <Row>
                  <Col md={6}>
                    <p><strong>Estado:</strong> {obtenerEstadoBadge(cajaAbierta.ca_estado)}</p>
                    <p><strong>Fecha apertura:</strong> {formatearFecha(cajaAbierta.ca_fecha_apertura)}</p>
                    <p><strong>Monto inicial:</strong> {formatearMoneda(cajaAbierta.ca_monto_inicial)}</p>
                  </Col>
                  <Col md={6}>
                    <p><strong>Total ventas:</strong> {formatearMoneda(cajaAbierta.total_ventas)}</p>
                    <p><strong>Usuario:</strong> {cajaAbierta.u_nombres} {cajaAbierta.u_apellidos}</p>
                    <Button 
                      variant="danger" 
                      onClick={() => setShowCerrarModal(true)}
                    >
                      Cerrar Caja
                    </Button>
                  </Col>
                </Row>
              ) : (
                <div className="text-center">
                  <p>No hay caja abierta</p>
                  <Button 
                    variant="primary" 
                    onClick={() => setShowAbrirModal(true)}
                  >
                    Abrir Caja
                  </Button>
                </div>
              )}
            </Card.Body>
          </Card>

          {/* Historial de cajas */}
          <Card>
            <Card.Header className="d-flex justify-content-between align-items-center">
              <h5 className="mb-0">Historial de Cajas</h5>
              <Button 
                variant="outline-primary" 
                size="sm" 
                onClick={cargarDatos}
                disabled={cargando}
              >
                {cargando ? 'Cargando...' : 'Actualizar'}
              </Button>
            </Card.Header>
            <Card.Body>
              {cargando ? (
                <div className="text-center py-4">
                  <div className="spinner-border text-primary" role="status">
                    <span className="visually-hidden">Cargando...</span>
                  </div>
                </div>
              ) : (
                <Table responsive striped bordered hover size="sm">
                  <thead className="table-dark">
                    <tr>
                      <th>ID</th>
                      <th>Fecha Apertura</th>
                      <th>Fecha Cierre</th>
                      <th>Monto Inicial</th>
                      <th>Monto Final</th>
                      <th>Total Ventas</th>
                      <th>Estado</th>
                      <th>Usuario</th>
                    </tr>
                  </thead>
                  <tbody>
                    {cajas.map((caja) => (
                      <tr key={caja.ca_id}>
                        <td>{caja.ca_id}</td>
                        <td>{formatearFecha(caja.ca_fecha_apertura)}</td>
                        <td>{formatearFecha(caja.ca_fecha_cierre)}</td>
                        <td>{formatearMoneda(caja.ca_monto_inicial)}</td>
                        <td>{caja.ca_monto_final ? formatearMoneda(caja.ca_monto_final) : 'N/A'}</td>
                        <td>{caja.total_ventas ? formatearMoneda(caja.total_ventas) : 'N/A'}</td>
                        <td>{obtenerEstadoBadge(caja.ca_estado)}</td>
                        <td>{caja.u_nombres} {caja.u_apellidos}</td>
                      </tr>
                    ))}
                  </tbody>
                </Table>
              )}
              
              {cajas.length === 0 && !cargando && (
                <Alert variant="secondary" className="text-center">
                  No hay registros de caja
                </Alert>
              )}
            </Card.Body>
          </Card>
        </Col>
      </Row>

      {/* Modal para abrir caja */}
      <Modal show={showAbrirModal} onHide={() => setShowAbrirModal(false)}>
        <Modal.Header closeButton>
          <Modal.Title>Abrir Caja</Modal.Title>
        </Modal.Header>
        <Form onSubmit={handleAbrirCaja}>
          <Modal.Body>
            <Form.Group className="mb-3">
              <Form.Label>Monto Inicial (Q)</Form.Label>
              <Form.Control
                type="number"
                step="0.01"
                min="0"
                value={formAbrir.monto_inicial}
                onChange={(e) => setFormAbrir({...formAbrir, monto_inicial: e.target.value})}
                required
              />
              <Form.Text className="text-muted">
                Ingrese el monto inicial con el que abre la caja
              </Form.Text>
            </Form.Group>
          </Modal.Body>
          <Modal.Footer>
            <Button variant="secondary" onClick={() => setShowAbrirModal(false)}>
              Cancelar
            </Button>
            <Button variant="primary" type="submit">
              Abrir Caja
            </Button>
          </Modal.Footer>
        </Form>
      </Modal>

      {/* Modal para cerrar caja */}
      <Modal show={showCerrarModal} onHide={() => setShowCerrarModal(false)}>
        <Modal.Header closeButton>
          <Modal.Title>Cerrar Caja</Modal.Title>
        </Modal.Header>
        <Form onSubmit={handleCerrarCaja}>
          <Modal.Body>
            {cajaAbierta && (
              <>
                <div className="mb-3 p-3 bg-light rounded">
                  <p><strong>Monto inicial:</strong> {formatearMoneda(cajaAbierta.ca_monto_inicial)}</p>
                  <p><strong>Total ventas:</strong> {formatearMoneda(cajaAbierta.total_ventas || 0)}</p>
                  <p><strong>Total esperado:</strong> {formatearMoneda(cajaAbierta.ca_monto_inicial + (cajaAbierta.total_ventas || 0))}</p>
                </div>
                
                <Form.Group className="mb-3">
                  <Form.Label>Monto Final en Caja (Q)</Form.Label>
                  <Form.Control
                    type="number"
                    step="0.01"
                    min="0"
                    value={formCerrar.monto_final}
                    onChange={(e) => setFormCerrar({...formCerrar, monto_final: e.target.value})}
                    required
                  />
                  <Form.Text className="text-muted">
                    Ingrese el monto físico que encuentra en la caja
                  </Form.Text>
                </Form.Group>
              </>
            )}
          </Modal.Body>
          <Modal.Footer>
            <Button variant="secondary" onClick={() => setShowCerrarModal(false)}>
              Cancelar
            </Button>
            <Button variant="danger" type="submit">
              Cerrar Caja
            </Button>
          </Modal.Footer>
        </Form>
      </Modal>
    </Container>
  );
};

export default PagCaja;