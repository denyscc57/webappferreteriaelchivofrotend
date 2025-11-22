import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Button, Spinner, Alert, Badge } from 'react-bootstrap';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { estadisticasService } from '../servicios/ServicioEstadisticas';
import { productoService } from '../servicios/ServicioProducto';
import { usuarioService } from '../servicios/ServicioUsuario';
import { ventaService } from '../servicios/ServicioVenta';

const PagInicio = () => {
  const { usuario, tienePermiso } = useAuth();
  const navigate = useNavigate();
  const [estadisticas, setEstadisticas] = useState({
    totalProductos: 0,
    totalVentasHoy: 0,
    totalUsuariosActivos: 0,
    productosStockBajo: 0
  });
  const [alertas, setAlertas] = useState({
    stock_bajo: 0,
    proximos_vencer: 0,
    vencidos: 0
  });
  const [cargando, setCargando] = useState(true);
  const [cargandoAlertas, setCargandoAlertas] = useState(true);

  useEffect(() => {
    cargarDatos();
  }, []);

  const cargarDatos = async () => {
    try {
      // Cargar estadísticas principales
      try {
        const resumen = await estadisticasService.obtenerResumen();
        setEstadisticas(resumen);
      } catch (error) {
        console.log('Servicio de estadísticas no disponible, calculando manualmente...');
        await calcularEstadisticasManualmente();
      }

      // Cargar alertas
      try {
        const alertasData = await estadisticasService.obtenerAlertas();
        setAlertas(alertasData);
      } catch (error) {
        console.log('Servicio de alertas no disponible, calculando manualmente...');
        await calcularAlertasManualmente();
      }
    } catch (error) {
      console.error('Error cargando datos:', error);
    } finally {
      setCargando(false);
      setCargandoAlertas(false);
    }
  };

  const calcularEstadisticasManualmente = async () => {
    try {
      // Obtener productos y contar los con stock bajo
      const productos = await productoService.obtenerTodos();
      const stockBajo = productos.filter(p => p.p_stock <= 10).length;

      // Obtener usuarios
      const usuarios = await usuarioService.obtenerTodos();
      
      // Obtener ventas de hoy
      const hoy = new Date().toISOString().split('T')[0];
      const ventas = await ventaService.obtenerTodas();
      const ventasHoy = ventas.filter(v => v.v_fecha === hoy).length;

      setEstadisticas({
        totalProductos: productos.length,
        totalVentasHoy: ventasHoy,
        totalUsuariosActivos: usuarios.length,
        productosStockBajo: stockBajo
      });
    } catch (error) {
      console.error('Error calculando estadísticas manualmente:', error);
    }
  };

  const calcularAlertasManualmente = async () => {
    try {
      const productos = await productoService.obtenerTodos();
      const hoy = new Date();
      
      const stockBajo = productos.filter(p => p.p_stock <= 10).length;
      
      const proximosVencer = productos.filter(p => {
        if (!p.p_fecha_vencimiento) return false;
        const fechaVencimiento = new Date(p.p_fecha_vencimiento);
        const unMesDespues = new Date();
        unMesDespues.setMonth(hoy.getMonth() + 1);
        return fechaVencimiento <= unMesDespues && fechaVencimiento >= hoy;
      }).length;
      
      const vencidos = productos.filter(p => {
        if (!p.p_fecha_vencimiento) return false;
        const fechaVencimiento = new Date(p.p_fecha_vencimiento);
        return fechaVencimiento < hoy;
      }).length;

      setAlertas({
        stock_bajo: stockBajo,
        proximos_vencer: proximosVencer,
        vencidos: vencidos
      });
    } catch (error) {
      console.error('Error calculando alertas manualmente:', error);
    }
  };

  const cards = [
    {
      title: 'Productos',
      description: 'Gestiona el catálogo de productos',
      path: '/productos',
      permisos: [1, 2, 3],
      variant: 'primary',
      icon: '📦'
    },
    {
      title: 'Inventario',
      description: 'Control de stock y movimientos',
      path: '/inventario',
      permisos: [1, 2],
      variant: 'success',
      icon: '📊'
    },
    {
      title: 'Ventas',
      description: 'Registro y gestión de ventas',
      path: '/ventas',
      permisos: [1, 3],
      variant: 'warning',
      icon: '💰'
    },
    {
      title: 'Usuarios',
      description: 'Administración de usuarios',
      path: '/usuarios',
      permisos: [1],
      variant: 'info',
      icon: '👥'
    }
  ];

  return (
    <Container className="fade-in">
      <Row className="my-4">
        <Col>
          <div className="text-center">
            <h1 className="text-primary">Ferretería El Chivo</h1>
            <p className="lead">Sistema de Gestión Integral</p>
            {usuario && (
              <p className="text-muted">
                Bienvenido, <strong>{usuario.nombres} {usuario.apellidos}</strong>
                <Badge bg="secondary" className="ms-2">
                  {usuario.tipo === 1 ? 'Administrador' : usuario.tipo === 2 ? 'Bodega' : 'Vendedor'}
                </Badge>
              </p>
            )}
          </div>
        </Col>
      </Row>

      {/* Alertas del sistema */}
      {!cargandoAlertas && alertas && (
        <Row className="mb-4">
          <Col>
            <Alert variant="danger" className="mb-0">
              <div className="d-flex justify-content-between align-items-center">
                <div>
                  <strong>⚠️ Alertas del Sistema:</strong>
                  {alertas.stock_bajo > 0 && (
                    <span className="ms-2">{alertas.stock_bajo} productos con stock bajo</span>
                  )}
                  {alertas.proximos_vencer > 0 && (
                    <span className="ms-2">{alertas.proximos_vencer} productos próximos a vencer</span>
                  )}
                  {alertas.vencidos > 0 && (
                    <span className="ms-2">{alertas.vencidos} productos vencidos</span>
                  )}
                  {alertas.stock_bajo === 0 && alertas.proximos_vencer === 0 && alertas.vencidos === 0 && (
                    <span className="ms-2">No hay alertas en este momento</span>
                  )}
                </div>
                <Button 
                  variant="outline-danger" 
                  size="sm"
                  onClick={() => navigate('/productos')}
                >
                  Ver Detalles
                </Button>
              </div>
            </Alert>
          </Col>
        </Row>
      )}

      <Row className="g-4">
        {cards.map((card, index) => (
          tienePermiso(card.permisos) && (
            <Col key={index} md={6} lg={3}>
              <Card className="h-100 text-center">
                <Card.Body className="d-flex flex-column">
                  <div className="display-4 mb-3">{card.icon}</div>
                  <Card.Title>{card.title}</Card.Title>
                  <Card.Text className="text-muted flex-grow-1">
                    {card.description}
                  </Card.Text>
                  <Button 
                    variant={card.variant}
                    onClick={() => navigate(card.path)}
                    className="mt-auto"
                  >
                    Acceder
                  </Button>
                </Card.Body>
              </Card>
            </Col>
          )
        ))}
      </Row>

      <Row className="mt-5">
        <Col>
          <Card>
            <Card.Body>
              <h5>📈 Resumen del Sistema</h5>
              {cargando ? (
                <div className="text-center py-4">
                  <Spinner animation="border" variant="primary" />
                  <p className="mt-2">Cargando estadísticas...</p>
                </div>
              ) : (
                <Row>
                  <Col md={3} className="text-center">
                    <h3 className="text-primary">{estadisticas.totalProductos}</h3>
                    <p className="text-muted">Productos</p>
                  </Col>
                  <Col md={3} className="text-center">
                    <h3 className="text-success">{estadisticas.totalVentasHoy}</h3>
                    <p className="text-muted">Ventas Hoy</p>
                  </Col>
                  <Col md={3} className="text-center">
                    <h3 className="text-warning">{estadisticas.totalUsuariosActivos}</h3>
                    <p className="text-muted">Usuarios</p>
                  </Col>
                  <Col md={3} className="text-center">
                    <h3 className={estadisticas.productosStockBajo > 0 ? "text-danger" : "text-info"}>
                      {estadisticas.productosStockBajo}
                    </h3>
                    <p className="text-muted">Stock Bajo (≤10)</p>
                  </Col>
                </Row>
              )}
            </Card.Body>
          </Card>
        </Col>
      </Row>
    </Container>
  );
};

export default PagInicio;