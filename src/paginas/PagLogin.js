import React, { useState } from 'react';
import { Container, Row, Col, Card, Form, Button, Alert, Spinner } from 'react-bootstrap';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';

const PagLogin = () => {
  const [credenciales, setCredenciales] = useState({
    email: '',
    contrasena: ''
  });
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState('');
  
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setCredenciales({ ...credenciales, [name]: value });
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setCargando(true);
    setError('');

    try {
      const resultado = await login(credenciales.email, credenciales.contrasena);
      
      if (resultado.exito) {
        navigate('/');
      } else {
        setError(resultado.error);
      }
    } catch (error) {
      setError('Error de conexión con el servidor');
    } finally {
      setCargando(false);
    }
  };

  return (
    <div className="login-container">
      <Container>
        <Row className="justify-content-center">
          <Col md={6} lg={4}>
            <Card className="login-card">
              {/* AGREGAR IMAGEN DEL LOGO EN EL HEADER */}
              <div className="login-header text-center p-4">
                <img 
                  src="/img/logo.png" 
                  alt="Ferretería El Chivo" 
                  height="80" 
                  className="mb-3"
                />
                <h4 className="text-white mb-0">Sistema de Gestión</h4>
              </div>
              
              <Card.Body className="p-4">
                {error && <Alert variant="danger" className="text-center">{error}</Alert>}
                
                <Form onSubmit={handleSubmit}>
                  <Form.Group className="mb-3">
                    <Form.Label>Email</Form.Label>
                    <Form.Control
                      type="email"
                      name="email"
                      value={credenciales.email}
                      onChange={handleInputChange}
                      required
                      disabled={cargando}
                      placeholder="usuario@ejemplo.com"
                      className="py-2"
                    />
                  </Form.Group>

                  <Form.Group className="mb-3">
                    <Form.Label>Contraseña</Form.Label>
                    <Form.Control
                      type="password"
                      name="contrasena"
                      value={credenciales.contrasena}
                      onChange={handleInputChange}
                      required
                      disabled={cargando}
                      placeholder="Ingresa tu contraseña"
                      className="py-2"
                    />
                  </Form.Group>

                  <Button 
                    variant="primary" 
                    type="submit" 
                    className="w-100 mb-3 py-2 btn-login"
                    disabled={cargando}
                  >
                    {cargando ? (
                      <>
                        <Spinner animation="border" size="sm" className="me-2" />
                        Iniciando sesión...
                      </>
                    ) : (
                      'Iniciar Sesión'
                    )}
                  </Button>
                </Form>
              </Card.Body>
            </Card>
          </Col>
        </Row>
      </Container>
    </div>
  );
};

export default PagLogin;