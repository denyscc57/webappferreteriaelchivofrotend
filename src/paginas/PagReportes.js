import React from 'react';
import { Container, Row, Col, Card } from 'react-bootstrap';
import { Link } from 'react-router-dom';

const PagReportes = () => {
  const reportes = [
    {
      titulo: 'Productos por Lotes',
      descripcion: 'Buscar y exportar productos agrupados por lotes',
      ruta: '/reportes/productos-lotes',
      icono: '📦',
      permisos: [1, 2, 3] // Admin, Bodega, Vendedor
    },
    {
      titulo: 'Productos por Lotes y Fechas',
      descripcion: 'Buscar productos por lotes en un rango de fechas específico',
      ruta: '/reportes/productos-lotes-fechas',
      icono: '📅',
      permisos: [1, 2] // Admin, Bodega
    },
    {
      titulo: 'Ventas por Fechas',
      descripcion: 'Reporte de ventas con sumatoria total por rango de fechas',
      ruta: '/reportes/ventas-fechas',
      icono: '💰',
      permisos: [1, 3] // Admin, Vendedor
    },
    {
      titulo: 'Ventas Generales',
      descripcion: 'Reporte completo de todas las ventas',
      ruta: '/reportes/ventas-generales',
      icono: '📊',
      permisos: [1, 3] // Admin, Vendedor
    },
    {
      titulo: 'Buscar por Factura',
      descripcion: 'Buscar y visualizar facturas específicas',
      ruta: '/reportes/buscar-factura',
      icono: '🧾',
      permisos: [1, 3] // Admin, Vendedor
    },
    {
      titulo: 'Movimientos de Inventario',
      descripcion: 'Reporte de entradas y salidas de inventario',
      ruta: '/reportes/movimientos-inventario',
      icono: '📋',
      permisos: [1, 2] // Admin, Bodega
    },
    {
      titulo: 'Productos por Vencimiento',
      descripcion: 'Productos próximos a vencer en un rango de fechas',
      ruta: '/reportes/productos-vencimiento',
      icono: '⏰',
      permisos: [1, 2] // Admin, Bodega
    }
  ];

  return (
    <Container fluid>
      <Row className="my-4">
        <Col>
          <h2 className="mb-4">Reportes del Sistema</h2>
          <Row>
            {reportes.map((reporte, index) => (
              <Col md={6} lg={4} key={index} className="mb-4">
                <Card className="h-100 shadow-sm">
                  <Card.Body className="d-flex flex-column">
                    <div className="text-center mb-3" style={{ fontSize: '2.5rem' }}>
                      {reporte.icono}
                    </div>
                    <Card.Title className="text-center">{reporte.titulo}</Card.Title>
                    <Card.Text className="flex-grow-1">
                      {reporte.descripcion}
                    </Card.Text>
                    <Link 
                      to={reporte.ruta} 
                      className="btn btn-primary mt-auto"
                    >
                      Acceder al Reporte
                    </Link>
                  </Card.Body>
                </Card>
              </Col>
            ))}
          </Row>
        </Col>
      </Row>
    </Container>
  );
};

export default PagReportes;