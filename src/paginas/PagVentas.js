import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Button, Table, Modal, Form, Badge, Alert, InputGroup } from 'react-bootstrap';
import Swal from 'sweetalert2';
import { ventaService } from '../servicios/ServicioVenta';
import { clienteService } from '../servicios/ServicioCliente';
import { productoService } from '../servicios/ServicioProducto';
import { cajaService } from '../servicios/ServicioCaja';
import { useAuth } from '../context/AuthContext';

const PagVentas = () => {
  const { usuario } = useAuth();
  
  const [carrito, setCarrito] = useState([]);
  const [productos, setProductos] = useState([]);
  const [clientes, setClientes] = useState([]);
  const [clienteSeleccionado, setClienteSeleccionado] = useState(null);
  const [busquedaProducto, setBusquedaProducto] = useState('');
  const [busquedaCliente, setBusquedaCliente] = useState('');
  const [showModalCliente, setShowModalCliente] = useState(false);
  const [showModalFactura, setShowModalFactura] = useState(false);
  const [factura, setFactura] = useState(null);
  const [cargando, setCargando] = useState(false);
  const [modoBusquedaCliente, setModoBusquedaCliente] = useState(true);
  const [cajaAbierta, setCajaAbierta] = useState(null);
  const [unidadesMedida, setUnidadesMedida] = useState({});

  const [nuevoCliente, setNuevoCliente] = useState({
    identificacion: '',
    nombres: '',
    apellidos: '',
    email: '',
    ciudad: '',
    direccion: '',
    celular: ''
  });

  useEffect(() => {
    cargarProductos();
    verificarCajaAbierta();
    cargarUnidadesMedida();
  }, []);

  // Función para cargar unidades de medida
  const cargarUnidadesMedida = async () => {
    try {
      // Esta función debería existir en tu servicio de productos o unidades
      const data = await productoService.obtenerUnidadesMedida();
      const unidadesMap = {};
      data.forEach(unidad => {
        unidadesMap[unidad.m_id] = unidad.m_unidad;
      });
      setUnidadesMedida(unidadesMap);
    } catch (error) {
      console.error('Error cargando unidades de medida:', error);
    }
  };

  // Función para verificar si hay caja abierta
  const verificarCajaAbierta = async () => {
  try {
    const cajaData = await cajaService.obtenerUltimaCajaAbierta();
    setCajaAbierta(cajaData);
  } catch (error) {
    console.log('No hay caja abierta:', error);
    setCajaAbierta(null);
  }
};

  const cargarProductos = async () => {
    try {
      const data = await productoService.obtenerTodos();
      const productosConPrecioNumerico = data.map(producto => ({
        ...producto,
        p_precio: parseFloat(producto.p_precio) || 0
      }));
      setProductos(productosConPrecioNumerico);
    } catch (error) {
      Swal.fire('Error', 'No se pudieron cargar los productos', 'error');
    }
  };

  const buscarClientes = async (termino) => {
    if (termino.length < 2) return;
    
    try {
      const data = await clienteService.buscar(termino);
      setClientes(data);
    } catch (error) {
      console.error('Error buscando clientes:', error);
    }
  };

  const agregarAlCarrito = (producto) => {
    // Verificar que hay caja abierta
    if (!cajaAbierta) {
      Swal.fire('Error', 'No se puede agregar productos. No hay caja abierta.', 'error');
      return;
    }

    // Validar que se haya seleccionado un cliente primero
    if (!clienteSeleccionado) {
      Swal.fire('Advertencia', 'Debe seleccionar un cliente antes de agregar productos al carrito', 'warning');
      return;
    }

    const existe = carrito.find(item => item.id_producto === producto.p_id);
    
    if (existe) {
      setCarrito(carrito.map(item =>
        item.id_producto === producto.p_id
          ? { ...item, cantidad: item.cantidad + 1 }
          : item
      ));
    } else {
      setCarrito([...carrito, {
        id_producto: producto.p_id,
        nombre: producto.p_nombre,
        codigo: producto.p_codigo,
        precio: parseFloat(producto.p_precio) || 0,
        cantidad: 1,
        stock: producto.p_stock,
        unidad_medida: unidadesMedida[producto.p_unidadmedidaFK] || 'Unidad' // Agregar unidad de medida
      }]);
    }
    
    setBusquedaProducto('');
  };

  const eliminarDelCarrito = (id) => {
    setCarrito(carrito.filter(item => item.id_producto !== id));
  };

  const actualizarCantidad = (id, cantidad) => {
    if (cantidad <= 0) {
      eliminarDelCarrito(id);
      return;
    }

    setCarrito(carrito.map(item =>
      item.id_producto === id
        ? { ...item, cantidad: Math.min(cantidad, item.stock) }
        : item
    ));
  };

  const calcularTotales = () => {
    const subtotal = carrito.reduce((total, item) => total + (item.precio * item.cantidad), 0);
    const impuestos = subtotal * 0.12;
    const total = subtotal + impuestos;

    return { subtotal, impuestos, total };
  };

  const handleBuscarCliente = async () => {
    if (!busquedaCliente) {
      Swal.fire('Advertencia', 'Ingrese un número de identificación', 'warning');
      return;
    }

    try {
      const cliente = await clienteService.obtenerPorIdentificacion(busquedaCliente);
      if (cliente) {
        setClienteSeleccionado(cliente);
        setBusquedaCliente('');
        setModoBusquedaCliente(false);
        Swal.fire('Éxito', `Cliente encontrado: ${cliente.c_nombres} ${cliente.c_apellidos}`, 'success');
      } else {
        setNuevoCliente({ ...nuevoCliente, identificacion: busquedaCliente });
        setShowModalCliente(true);
      }
    } catch (error) {
      setNuevoCliente({ ...nuevoCliente, identificacion: busquedaCliente });
      setShowModalCliente(true);
    }
  };

  const handleCrearCliente = async () => {
    if (!nuevoCliente.identificacion || !nuevoCliente.nombres || !nuevoCliente.apellidos) {
      Swal.fire('Error', 'Identificación, nombres y apellidos son obligatorios', 'error');
      return;
    }

    try {
      const resultado = await clienteService.crear(nuevoCliente);
      // Usar la información del cliente directamente (no esperar a que se guarde en BD)
      setClienteSeleccionado({
        c_id: null, // No tiene ID aún
        c_identificacion: nuevoCliente.identificacion,
        c_nombres: nuevoCliente.nombres,
        c_apellidos: nuevoCliente.apellidos,
        c_email: nuevoCliente.email,
        c_ciudad: nuevoCliente.ciudad,
        c_direccion: nuevoCliente.direccion,
        c_celular: nuevoCliente.celular
      });
      setShowModalCliente(false);
      setModoBusquedaCliente(false);
      setNuevoCliente({
        identificacion: '',
        nombres: '',
        apellidos: '',
        email: '',
        ciudad: '',
        direccion: '',
        celular: ''
      });
      Swal.fire('Éxito', 'Cliente listo para la venta', 'success');
    } catch (error) {
      Swal.fire('Error', 'No se pudo crear el cliente', 'error');
    }
  };

 const handleFinalizarVenta = async () => {
  if (carrito.length === 0) {
    Swal.fire('Error', 'El carrito está vacío', 'error');
    return;
  }

  if (!clienteSeleccionado) {
    Swal.fire('Error', 'Debe seleccionar un cliente para realizar la venta', 'error');
    return;
  }

  // Mostrar advertencia antes de procesar
  const confirmacion = await Swal.fire({
    title: '¿Confirmar venta?',
    text: `Esta acción registrará la venta para ${clienteSeleccionado.c_nombres} ${clienteSeleccionado.c_apellidos}. ¿Desea continuar?`,
    icon: 'warning',
    showCancelButton: true,
    confirmButtonColor: '#3085d6',
    cancelButtonColor: '#d33',
    confirmButtonText: 'Sí, procesar venta',
    cancelButtonText: 'Cancelar'
  });

  if (!confirmacion.isConfirmed) {
    return;
  }

  setCargando(true);

  try {
    const ventaData = {
      id_cliente: clienteSeleccionado.c_id,
      id_usuario: usuario.id,
      items: carrito.map(item => ({
        id_producto: item.id_producto,
        cantidad: item.cantidad,
        precio: item.precio
      })),
      metodo_pago: 'efectivo',
      cliente_info: clienteSeleccionado.c_id ? null : {
        identificacion: clienteSeleccionado.c_identificacion,
        nombres: clienteSeleccionado.c_nombres,
        apellidos: clienteSeleccionado.c_apellidos,
        email: clienteSeleccionado.c_email,
        ciudad: clienteSeleccionado.c_ciudad,
        direccion: clienteSeleccionado.c_direccion,
        celular: clienteSeleccionado.c_celular
      }
      // NOTA: id_caja ya NO se envía aquí, el servicio lo obtiene automáticamente
    };

    const resultado = await ventaService.crear(ventaData);
    setFactura(resultado.facturaFEL);
    setShowModalFactura(true);
    
    // Limpiar carrito pero mantener cliente
    setCarrito([]);
    
    Swal.fire('¡Éxito!', 'Venta procesada correctamente. Pago contraentrega.', 'success');
  } catch (error) {
    console.error('Error en venta:', error);
    const mensajeError = error.message || error.response?.data?.error || 'Error al procesar la venta';
    Swal.fire('Error', mensajeError, 'error');
  } finally {
    setCargando(false);
  }
};

  const cambiarCliente = () => {
    setClienteSeleccionado(null);
    setModoBusquedaCliente(true);
    setBusquedaCliente('');
  };

  const { subtotal, impuestos, total } = calcularTotales();

  const productosFiltrados = productos.filter(producto =>
    producto.p_nombre.toLowerCase().includes(busquedaProducto.toLowerCase()) ||
    producto.p_codigo.toLowerCase().includes(busquedaProducto.toLowerCase())
  );

  return (
    <Container>
      <Row className="my-4">
        <Col>
          <h2>🏪 Punto de Venta</h2>
          
          {/* Mostrar estado de caja */}
          {cajaAbierta ? (
            <Alert variant="success">
              <strong>✅ Caja Abierta:</strong> #{cajaAbierta.ca_id} - 
              Monto inicial: Q{cajaAbierta.ca_monto_inicial} - 
              Fecha: {new Date(cajaAbierta.ca_fecha_apertura).toLocaleString()}
            </Alert>
          ) : (
            <Alert variant="danger">
              <strong>❌ Caja Cerrada:</strong> No se pueden realizar ventas. 
              <Button 
                variant="link" 
                onClick={() => window.location.href = '/caja'}
                className="p-0 ms-2"
              >
                Abrir caja
              </Button>
            </Alert>
          )}
          
          <Alert variant="info">
            <strong>Importante:</strong> Debe seleccionar un cliente antes de agregar productos al carrito
          </Alert>
        </Col>
      </Row>

      {/* Deshabilitar interfaz si no hay caja abierta */}
      <div style={{ opacity: cajaAbierta ? 1 : 0.5, pointerEvents: cajaAbierta ? 'auto' : 'none' }}>
        <Row>
          {/* Columna de Búsqueda de Cliente */}
          <Col md={4}>
            <Card className="mb-3">
              <Card.Body>
                <h5>👥 Gestión de Cliente</h5>
                
                {modoBusquedaCliente ? (
                  <>
                    <InputGroup className="mb-3">
                      <Form.Control
                        type="text"
                        placeholder="Número de identificación"
                        value={busquedaCliente}
                        onChange={(e) => {
                          setBusquedaCliente(e.target.value);
                          buscarClientes(e.target.value);
                        }}
                        onKeyPress={(e) => e.key === 'Enter' && handleBuscarCliente()}
                      />
                      <Button variant="primary" onClick={handleBuscarCliente}>
                        Buscar
                      </Button>
                    </InputGroup>

                    {clientes.length > 0 && (
                      <div style={{ maxHeight: '200px', overflowY: 'auto' }}>
                        {clientes.map(cliente => (
                          <div key={cliente.c_id} className="border p-2 mb-2 rounded">
                            <div><strong>{cliente.c_nombres} {cliente.c_apellidos}</strong></div>
                            <div>NIT: {cliente.c_identificacion}</div>
                            <Button
                              size="sm"
                              variant="success"
                              onClick={() => {
                                setClienteSeleccionado(cliente);
                                setModoBusquedaCliente(false);
                                setBusquedaCliente('');
                              }}
                              className="mt-1"
                            >
                              Seleccionar
                            </Button>
                          </div>
                        ))}
                      </div>
                    )}
                  </>
                ) : (
                  <Alert variant="success">
                    <strong>Cliente seleccionado:</strong><br />
                    {clienteSeleccionado.c_nombres} {clienteSeleccionado.c_apellidos}<br />
                    <strong>NIT:</strong> {clienteSeleccionado.c_identificacion}<br />
                    <Button
                      variant="outline-secondary"
                      size="sm"
                      onClick={cambiarCliente}
                      className="mt-2"
                    >
                      Cambiar Cliente
                    </Button>
                  </Alert>
                )}
              </Card.Body>
            </Card>

            {/* Búsqueda de Productos (solo visible cuando hay cliente seleccionado) */}
            {clienteSeleccionado && (
              <Card>
                <Card.Body>
                  <h5>🔍 Buscar Producto</h5>
                  <InputGroup className="mb-3">
                    <Form.Control
                      type="text"
                      placeholder="Código o nombre del producto"
                      value={busquedaProducto}
                      onChange={(e) => setBusquedaProducto(e.target.value)}
                    />
                  </InputGroup>

                  {busquedaProducto && (
                    <div style={{ maxHeight: '300px', overflowY: 'auto' }}>
                      {productosFiltrados.map(producto => (
                        <div key={producto.p_id} className="border p-2 mb-2 rounded">
                          <div><strong>{producto.p_nombre}</strong></div>
                          <div>Código: {producto.p_codigo} | Precio: Q{producto.p_precio.toFixed(2)}</div>
                          <div>Stock: {producto.p_stock} {unidadesMedida[producto.p_unidadmedidaFK] || 'Unidad'}</div>
                          <Button
                            size="sm"
                            variant="primary"
                            onClick={() => agregarAlCarrito(producto)}
                            disabled={producto.p_stock <= 0}
                            className="mt-2"
                          >
                            Agregar
                          </Button>
                        </div>
                      ))}
                    </div>
                  )}
                </Card.Body>
              </Card>
            )}
          </Col>

          {/* Columna del Carrito (solo visible cuando hay cliente seleccionado) */}
          {clienteSeleccionado && (
            <Col md={8}>
              <Card>
                <Card.Body>
                  <h5>🛒 Carrito de Compra</h5>
                  
                  {carrito.length === 0 ? (
                    <Alert variant="info">Agregue productos al carrito</Alert>
                  ) : (
                    <>
                      <Table striped bordered hover size="sm">
                        <thead>
                          <tr>
                            <th>Producto</th>
                            <th>Precio</th>
                            <th>Cantidad</th>
                            <th>Unidad</th>
                            <th>Total</th>
                            <th>Acción</th>
                          </tr>
                        </thead>
                        <tbody>
                          {carrito.map(item => (
                            <tr key={item.id_producto}>
                              <td>{item.nombre} ({item.codigo})</td>
                              <td>Q{item.precio.toFixed(2)}</td>
                              <td>
                                <InputGroup size="sm" style={{ width: '100px' }}>
                                  <Button
                                    variant="outline-secondary"
                                    onClick={() => actualizarCantidad(item.id_producto, item.cantidad - 1)}
                                  >
                                    -
                                  </Button>
                                  <Form.Control
                                    type="number"
                                    value={item.cantidad}
                                    onChange={(e) => actualizarCantidad(item.id_producto, parseInt(e.target.value))}
                                    min="1"
                                    max={item.stock}
                                  />
                                  <Button
                                    variant="outline-secondary"
                                    onClick={() => actualizarCantidad(item.id_producto, item.cantidad + 1)}
                                    disabled={item.cantidad >= item.stock}
                                  >
                                    +
                                  </Button>
                                </InputGroup>
                              </td>
                              <td>{item.unidad_medida}</td>
                              <td>Q{(item.precio * item.cantidad).toFixed(2)}</td>
                              <td>
                                <Button
                                  variant="danger"
                                  size="sm"
                                  onClick={() => eliminarDelCarrito(item.id_producto)}
                                >
                                  ✕
                                </Button>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </Table>

                      <div className="border-top pt-3">
                        <Row>
                          <Col md={6}>
                            <strong>Subtotal:</strong> Q{subtotal.toFixed(2)}<br />
                            <strong>IVA (12%):</strong> Q{impuestos.toFixed(2)}<br />
                            <strong>Total:</strong> <span className="h5">Q{total.toFixed(2)}</span>
                          </Col>
                          <Col md={6} className="text-end">
                            <Button
                              variant="success"
                              size="lg"
                              onClick={handleFinalizarVenta}
                              disabled={cargando || carrito.length === 0 || !cajaAbierta}
                            >
                              {cargando ? 'Procesando...' : '💳 Finalizar Venta'}
                            </Button>
                          </Col>
                        </Row>
                      </div>
                    </>
                  )}
                </Card.Body>
              </Card>
            </Col>
          )}
        </Row>
      </div>

      {/* Modal para nuevo cliente */}
      <Modal show={showModalCliente} onHide={() => setShowModalCliente(false)}>
        <Modal.Header closeButton>
          <Modal.Title>Crear Nuevo Cliente</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Form>
            <Form.Group className="mb-3">
              <Form.Label>Identificación *</Form.Label>
              <Form.Control
                type="text"
                value={nuevoCliente.identificacion}
                onChange={(e) => setNuevoCliente({...nuevoCliente, identificacion: e.target.value})}
                required
              />
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label>Nombres *</Form.Label>
              <Form.Control
                type="text"
                value={nuevoCliente.nombres}
                onChange={(e) => setNuevoCliente({...nuevoCliente, nombres: e.target.value})}
                required
              />
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label>Apellidos *</Form.Label>
              <Form.Control
                type="text"
                value={nuevoCliente.apellidos}
                onChange={(e) => setNuevoCliente({...nuevoCliente, apellidos: e.target.value})}
                required
              />
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label>Email</Form.Label>
              <Form.Control
                type="email"
                value={nuevoCliente.email}
                onChange={(e) => setNuevoCliente({...nuevoCliente, email: e.target.value})}
              />
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label>Teléfono</Form.Label>
              <Form.Control
                type="tel"
                value={nuevoCliente.celular}
                onChange={(e) => setNuevoCliente({...nuevoCliente, celular: e.target.value})}
              />
            </Form.Group>
          </Form>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowModalCliente(false)}>
            Cancelar
          </Button>
          <Button variant="primary" onClick={handleCrearCliente}>
            Crear Cliente
          </Button>
        </Modal.Footer>
      </Modal>

      {/* Modal de factura */}
      <Modal show={showModalFactura} onHide={() => setShowModalFactura(false)} size="lg">
        <Modal.Header closeButton>
          <Modal.Title>🎫 Factura Electrónica - FEL</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {factura && (
            <div className="factura">
              <div className="text-center mb-3">
                <h4>FERRETERÍA EL CHIVO</h4>
                <p>NIT: 123456789 | Dirección: Calle Principal, Ciudad</p>
              </div>

              <Row className="mb-3">
                <Col md={6}>
                  <strong>Factura:</strong> {factura.numero}<br />
                  <strong>Fecha:</strong> {new Date(factura.fecha).toLocaleString()}<br />
                  <strong>Estado:</strong> <Badge bg="success">{factura.estado}</Badge>
                </Col>
                <Col md={6}>
                  <strong>Cliente:</strong> {factura.nombre_receptor}<br />
                  <strong>NIT:</strong> {factura.nit_receptor}<br />
                  <strong>Dirección:</strong> {factura.direccion_receptor}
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
                  {factura.items.map((item, index) => (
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
                    <td><strong>Q{factura.subtotal.toFixed(2)}</strong></td>
                  </tr>
                  <tr>
                    <td colSpan="3" className="text-end"><strong>IVA (12%):</strong></td>
                    <td><strong>Q{factura.impuestos.toFixed(2)}</strong></td>
                  </tr>
                  <tr>
                    <td colSpan="3" className="text-end"><strong>Total:</strong></td>
                    <td><strong>Q{factura.total.toFixed(2)}</strong></td>
                  </tr>
                </tfoot>
              </Table>

              <div className="text-center mt-3">
                <img src={factura.qr_code} alt="QR Code FEL" width="100" />
                <p className="mt-2">
                  <small>
                    <strong>Autorización:</strong> {factura.numero_autorizacion}<br />
                    <strong>Serie FEL:</strong> {factura.serie_fel}
                  </small>
                </p>
              </div>
            </div>
          )}
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowModalFactura(false)}>
            Cerrar
          </Button>
          <Button variant="primary" onClick={() => window.print()}>
            🖨️ Imprimir
          </Button>
        </Modal.Footer>
      </Modal>
    </Container>
  );
};

export default PagVentas;