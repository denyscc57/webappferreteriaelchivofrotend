import React, { useState, useEffect } from 'react';
import { Row, Col, Form, Button, Alert, Modal, InputGroup, Table, Badge } from 'react-bootstrap';
import Swal from 'sweetalert2';
import * as XLSX from 'xlsx';
import ComponenteReporteBase from './ComponenteReporteBase';
import { reportesService } from '../../servicios/ServicioReportes';

const ComponenteReporteFacturas = () => {
  const [factura, setFactura] = useState('');
  const [datos, setDatos] = useState([]);
  const [todasLasVentas, setTodasLasVentas] = useState([]);
  const [cargando, setCargando] = useState(false);
  const [cargandoVentas, setCargandoVentas] = useState(true);
  const [error, setError] = useState('');
  const [showModalFactura, setShowModalFactura] = useState(false);
  const [facturaSeleccionada, setFacturaSeleccionada] = useState(null);

  const columnas = [
    { header: 'Factura FEL', key: 'v_factura', width: 20, 
      formatter: (valor) => `FEL ${valor || 'N/A'}` },
    { header: 'Fecha', key: 'v_fecha', width: 12, 
      formatter: (valor) => valor ? new Date(valor).toLocaleDateString() : 'N/A' },
    { header: 'Hora', key: 'v_hora', width: 10 },
    { header: 'Cliente', key: 'cliente', width: 25, 
      formatter: (_, row) => `${row.cliente_nombres || ''} ${row.cliente_apellidos || ''}`.trim() || 'N/A' },
    { header: 'NIT', key: 'cliente_nit', width: 15 },
    { header: 'Subtotal', key: 'v_subtotal', width: 15, 
      formatter: (valor) => `Q ${parseFloat(valor || 0).toFixed(2)}` },
    { header: 'IVA', key: 'v_iva', width: 15, 
      formatter: (valor) => `Q ${parseFloat(valor || 0).toFixed(2)}` },
    { header: 'Total', key: 'v_total', width: 15, 
      formatter: (valor) => `Q ${parseFloat(valor || 0).toFixed(2)}` },
    { header: 'Estado', key: 'v_estado', width: 12,
      formatter: (valor) => {
        const estado = valor || '';
        let variant = 'secondary';
        if (estado.toLowerCase() === 'activa') variant = 'success';
        if (estado.toLowerCase() === 'anulada') variant = 'danger';
        return <span className={`badge bg-${variant}`}>{estado}</span>;
      }},
    { header: 'Acciones', key: 'acciones', width: 15, 
      formatter: (_, row) => (
        <Button 
          variant="outline-info" 
          size="sm"
          onClick={() => verDetalleFactura(row)}
        >
          👁️ Ver FEL
        </Button>
      )}
  ];

  // Cargar todas las ventas al iniciar
  useEffect(() => {
    const cargarTodasLasVentas = async () => {
      setCargandoVentas(true);
      setError('');
      
      try {
        console.log('Cargando todas las ventas...');
        const resultado = await reportesService.obtenerVentasGenerales();
        console.log('Ventas generales:', resultado);
        
        if (resultado && resultado.ventas) {
          // Ordenar por fecha descendente (más recientes primero)
          const ventasOrdenadas = resultado.ventas.sort((a, b) => {
            return new Date(b.v_fecha) - new Date(a.v_fecha);
          });
          
          setTodasLasVentas(ventasOrdenadas);
          setDatos(ventasOrdenadas);
        } else {
          setError('Formato de respuesta inesperado');
        }
      } catch (error) {
        console.error('Error cargando ventas:', error);
        setError('No se pudieron cargar las ventas');
      } finally {
        setCargandoVentas(false);
      }
    };

    cargarTodasLasVentas();
  }, []);

  const buscarFactura = async () => {
    if (!factura.trim()) {
      Swal.fire('Info', 'Por favor ingrese un número de factura', 'info');
      return;
    }

    setCargando(true);
    setError('');
    
    try {
      console.log('Buscando factura:', factura);
      
      const resultado = await reportesService.obtenerVentaPorFactura(factura.trim());
      console.log('Resultado de la búsqueda:', resultado);
      
      if (resultado) {
        setDatos([resultado]);
      } else {
        setDatos([]);
        Swal.fire('Info', 'No se encontró la factura', 'info');
      }
    } catch (error) {
      console.error('Error buscando factura:', error);
      
      let mensajeError = 'No se pudo encontrar la factura';
      
      if (error.response) {
        if (error.response.status === 404) {
          mensajeError = 'Factura no encontrada';
          setDatos([]);
        } else {
          mensajeError = error.response.data?.error || `Error ${error.response.status}`;
        }
      } else if (error.request) {
        mensajeError = 'No se pudo conectar con el servidor';
      } else {
        mensajeError = error.message;
      }
      
      setError(mensajeError);
      Swal.fire('Error', mensajeError, 'error');
    } finally {
      setCargando(false);
    }
  };

  const mostrarTodasLasVentas = () => {
    setDatos(todasLasVentas);
    setFactura('');
    setError('');
  };

  const verDetalleFactura = (facturaData) => {
    // Simular datos de factura FEL (deberías obtener estos datos reales de tu API)
    const facturaFEL = {
      numero: facturaData.v_factura,
      fecha: facturaData.v_fecha,
      estado: facturaData.v_estado || 'ACTIVA',
      nombre_receptor: `${facturaData.cliente_nombres || ''} ${facturaData.cliente_apellidos || ''}`.trim(),
      nit_receptor: facturaData.cliente_nit || 'CF',
      direccion_receptor: facturaData.cliente_direccion || 'CIUDAD',
      items: [
        {
          cantidad: 1,
          descripcion: 'Producto Principal',
          precio_unitario: parseFloat(facturaData.v_subtotal || 0),
          total: parseFloat(facturaData.v_subtotal || 0)
        }
      ],
      subtotal: parseFloat(facturaData.v_subtotal || 0),
      impuestos: parseFloat(facturaData.v_iva || 0),
      total: parseFloat(facturaData.v_total || 0),
      numero_autorizacion: `AUT-${facturaData.v_factura}-FEL`,
      serie_fel: `FEL-${facturaData.v_factura}`,
      qr_code: 'https://api.qrserver.com/v1/create-qr-code/?size=100x100&data=' + 
               encodeURIComponent(`FEL|${facturaData.v_factura}|${facturaData.v_total}|${facturaData.v_fecha}`)
    };
    
    setFacturaSeleccionada(facturaFEL);
    setShowModalFactura(true);
  };

  const cerrarModal = () => {
    setShowModalFactura(false);
    setFacturaSeleccionada(null);
  };

  const exportarDatosPersonalizados = () => {
    if (datos.length === 0) {
      Swal.fire('Info', 'No hay datos para exportar', 'info');
      return;
    }

    try {
      const datosExcel = datos.map(item => ({
        'Factura FEL': `FEL ${item.v_factura || ''}`,
        'Fecha': item.v_fecha ? new Date(item.v_fecha).toLocaleDateString() : '',
        'Hora': item.v_hora || '',
        'Cliente': `${item.cliente_nombres || ''} ${item.cliente_apellidos || ''}`.trim(),
        'NIT': item.cliente_nit || '',
        'Dirección': item.cliente_direccion || '',
        'Subtotal': parseFloat(item.v_subtotal || 0),
        'IVA': parseFloat(item.v_iva || 0),
        'Descuento': parseFloat(item.v_descuento || 0),
        'Total': parseFloat(item.v_total || 0),
        'Estado': item.v_estado || ''
      }));

      const wb = XLSX.utils.book_new();
      const ws = XLSX.utils.json_to_sheet(datosExcel);
      
      const columnWidths = [
        { wch: 20 }, { wch: 12 }, { wch: 10 }, { wch: 25 }, 
        { wch: 15 }, { wch: 30 }, { wch: 15 }, { wch: 15 }, 
        { wch: 15 }, { wch: 15 }, { wch: 15 }
      ];
      ws['!cols'] = columnWidths;

      if (ws['!ref']) {
        const range = XLSX.utils.decode_range(ws['!ref']);
        const headerStyle = {
          font: { bold: true, color: { rgb: "FFFFFF" } },
          fill: { fgColor: { rgb: "4472C4" } }
        };
        
        for (let C = range.s.c; C <= range.e.c; ++C) {
          const cellAddress = XLSX.utils.encode_cell({ c: C, r: 0 });
          if (!ws[cellAddress]) continue;
          ws[cellAddress].s = headerStyle;
        }
      }

      XLSX.utils.book_append_sheet(wb, ws, 'Facturas');
      const fechaHoy = new Date().toISOString().split('T')[0];
      XLSX.writeFile(wb, `facturas_${fechaHoy}.xlsx`);
    } catch (error) {
      console.error('Error al exportar:', error);
      Swal.fire('Error', 'No se pudo exportar', 'error');
    }
  };

  return (
    <>
      <ComponenteReporteBase
        titulo="Búsqueda de Facturas FEL"
        descripcion="Visualice todas las ventas o busque facturas específicas"
        datos={datos}
        columnas={columnas}
        cargando={cargando || cargandoVentas}
        onExportar={exportarDatosPersonalizados}
      >
        <Row className="mb-3">
          <Col md={8}>
            <InputGroup>
              <Form.Control
                type="text"
                value={factura}
                onChange={(e) => setFactura(e.target.value)}
                placeholder="Ingrese número de factura (Ej: FEL 1234567890)"
                onKeyPress={(e) => e.key === 'Enter' && buscarFactura()}
              />
              <Button 
                variant="primary" 
                onClick={buscarFactura}
                disabled={cargando}
              >
                {cargando ? 'Buscando...' : '🔍 Buscar Factura'}
              </Button>
              <Button 
                variant="outline-secondary" 
                onClick={mostrarTodasLasVentas}
                disabled={cargandoVentas}
              >
                📋 Ver Todas las Ventas
              </Button>
            </InputGroup>
            <Form.Text className="text-muted">
              Ingrese el número completo de la factura FEL o vea todas las ventas
            </Form.Text>
          </Col>
          <Col md={4} className="d-flex align-items-end">
            <Button 
              variant="outline-info" 
              onClick={exportarDatosPersonalizados}
              disabled={datos.length === 0}
            >
              📊 Exportar Excel
            </Button>
          </Col>
        </Row>

        {error && (
          <Alert variant="danger" className="mb-3">
            <strong>Error: </strong> {error}
          </Alert>
        )}

        {datos.length === 1 && (
          <Alert variant="success" className="mb-3">
            <strong>Factura encontrada:</strong> Se encontró 1 resultado para la búsqueda.
          </Alert>
        )}

        {datos.length > 1 && (
          <Alert variant="info" className="mb-3">
            <strong>Mostrando todas las ventas:</strong> {datos.length} facturas ordenadas por fecha (más recientes primero)
          </Alert>
        )}

        {datos.length === 0 && !cargando && !cargandoVentas && (
          <Alert variant="warning">
            <strong>No se encontraron resultados:</strong> No hay ventas registradas en el sistema
          </Alert>
        )}
      </ComponenteReporteBase>

      {/* Modal para detalle de factura FEL */}
      <Modal show={showModalFactura} onHide={cerrarModal} size="lg">
        <Modal.Header closeButton>
          <Modal.Title>🎫 Factura Electrónica - FEL</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {facturaSeleccionada && (
            <div className="factura">
              <div className="text-center mb-3">
                <h4>FERRETERÍA EL CHIVO</h4>
                <p>NIT: 123456789 | Dirección: Calle Principal, Ciudad</p>
              </div>

              <Row className="mb-3">
                <Col md={6}>
                  <strong>Factura:</strong> {facturaSeleccionada.numero}<br />
                  <strong>Fecha:</strong> {new Date(facturaSeleccionada.fecha).toLocaleString()}<br />
                  <strong>Estado:</strong> <Badge bg="success">{facturaSeleccionada.estado}</Badge>
                </Col>
                <Col md={6}>
                  <strong>Cliente:</strong> {facturaSeleccionada.nombre_receptor}<br />
                  <strong>NIT:</strong> {facturaSeleccionada.nit_receptor}<br />
                  <strong>Dirección:</strong> {facturaSeleccionada.direccion_receptor}
                </Col>
              </Row>

              <Table striped bordered size="sm">
                <thead>
                  <tr>
                    <th>Cantidad</th>
                    <th>Descripción</th>
                    <th>Precio Unitario</th>
                    <th>Total</th>
                  </tr>
                </thead>
                <tbody>
                  {facturaSeleccionada.items.map((item, index) => (
                    <tr key={index}>
                      <td>{item.cantidad}</td>
                      <td>{item.descripcion}</td>
                      <td>Q{item.precio_unitario.toFixed(2)}</td>
                      <td>Q{item.total.toFixed(2)}</td>
                    </tr>
                  ))}
                </tbody>
                <tfoot>
                  <tr>
                    <td colSpan="3" className="text-end"><strong>Subtotal:</strong></td>
                    <td><strong>Q{facturaSeleccionada.subtotal.toFixed(2)}</strong></td>
                  </tr>
                  <tr>
                    <td colSpan="3" className="text-end"><strong>IVA (12%):</strong></td>
                    <td><strong>Q{facturaSeleccionada.impuestos.toFixed(2)}</strong></td>
                  </tr>
                  <tr>
                    <td colSpan="3" className="text-end"><strong>Total:</strong></td>
                    <td><strong>Q{facturaSeleccionada.total.toFixed(2)}</strong></td>
                  </tr>
                </tfoot>
              </Table>

              <div className="text-center mt-3">
                <img src={facturaSeleccionada.qr_code} alt="QR Code FEL" width="100" />
                <p className="mt-2">
                  <small>
                    <strong>Autorización:</strong> {facturaSeleccionada.numero_autorizacion}<br />
                    <strong>Serie FEL:</strong> {facturaSeleccionada.serie_fel}
                  </small>
                </p>
              </div>
            </div>
          )}
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={cerrarModal}>
            Cerrar
          </Button>
          <Button variant="primary" onClick={() => window.print()}>
            🖨️ Imprimir
          </Button>
        </Modal.Footer>
      </Modal>
    </>
  );
};

export default ComponenteReporteFacturas;