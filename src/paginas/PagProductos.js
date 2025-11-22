import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { Container, Row, Col, Card, Button, Table, Modal, Form, InputGroup, Badge, Alert } from 'react-bootstrap';
import { FaSearch, FaEdit, FaTrash, FaPlus, FaExclamationTriangle } from 'react-icons/fa';
import Swal from 'sweetalert2';
import { productoService } from '../servicios/ServicioProducto';
import { loteService } from '../servicios/ServicioLote';
import { proveedorService } from '../servicios/ServicioProveedor';
import { unidadMedidaService } from '../servicios/ServicioUnidadMedida';

const PagProductos = () => {
  const { tienePermiso } = useAuth();
  const [productos, setProductos] = useState([]);
  const [productosFiltrados, setProductosFiltrados] = useState([]);
  const [lotes, setLotes] = useState([]);
  const [proveedores, setProveedores] = useState([]);
  const [unidadesMedida, setUnidadesMedida] = useState([]);
  const [terminoBusqueda, setTerminoBusqueda] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [formData, setFormData] = useState({
    codigo: '',
    nombre: '',
    categoria: '',
    loteFK: '',
    marca: '',
    precio: '',
    stock: '',
    fecha_vencimiento: '',
    proveedorFK: '',
    unidadmedidaFK: ''
  });

  // Verificar permisos
  const puedeEditar = tienePermiso([1, 2]); // Solo admin y bodega
  const esVendedor = tienePermiso([3]);

  useEffect(() => {
    cargarProductos();
    cargarLotes();
    cargarProveedores();
    cargarUnidadesMedida();
  }, []);

  useEffect(() => {
    filtrarProductos();
  }, [terminoBusqueda, productos]);

  const cargarProductos = async () => {
    try {
      const data = await productoService.obtenerTodos();
      setProductos(data);
    } catch (error) {
      console.error('Error cargando productos:', error);
      Swal.fire('Error', 'No se pudieron cargar los productos', 'error');
    }
  };

  const cargarLotes = async () => {
    try {
      const data = await loteService.obtenerTodos();
      setLotes(data);
    } catch (error) {
      console.error('Error cargando lotes:', error);
      Swal.fire('Error', 'No se pudieron cargar los lotes', 'error');
    }
  };

  const cargarProveedores = async () => {
    try {
      const data = await proveedorService.obtenerTodos();
      setProveedores(data);
    } catch (error) {
      console.error('Error cargando proveedores:', error);
      Swal.fire('Error', 'No se pudieron cargar los proveedores', 'error');
    }
  };

  const cargarUnidadesMedida = async () => {
    try {
      const data = await unidadMedidaService.obtenerTodos();
      setUnidadesMedida(data);
    } catch (error) {
      console.error('Error cargando unidades de medida:', error);
      Swal.fire('Error', 'No se pudieron cargar las unidades de medida', 'error');
    }
  };

  const filtrarProductos = () => {
    if (!terminoBusqueda.trim()) {
      setProductosFiltrados(productos);
      return;
    }

    const termino = terminoBusqueda.toLowerCase();
    const filtrados = productos.filter(producto =>
      producto.p_nombre?.toLowerCase().includes(termino) ||
      producto.p_codigo?.toLowerCase().includes(termino) ||
      producto.p_categoria?.toLowerCase().includes(termino) ||
      producto.p_marca?.toLowerCase().includes(termino) ||
      producto.lote_nombre?.toLowerCase().includes(termino) ||
      producto.proveedor_nombre?.toLowerCase().includes(termino) ||
      producto.unidad_medida?.toLowerCase().includes(termino)
    );
    setProductosFiltrados(filtrados);
  };

  const handleBuscar = async () => {
    if (!terminoBusqueda.trim()) {
      cargarProductos();
      return;
    }

    try {
      const data = await productoService.buscar(terminoBusqueda);
      setProductosFiltrados(data);
    } catch (error) {
      console.error('Error buscando productos:', error);
      Swal.fire('Error', 'Error al buscar productos', 'error');
    }
  };

  const handleShowModal = (producto = null) => {
    if (producto) {
      setEditingProduct(producto);
      
      // Formatear la fecha para el input type="date" (YYYY-MM-DD)
      const fechaVencimiento = producto.p_fecha_vencimiento 
        ? producto.p_fecha_vencimiento.split('T')[0] 
        : '';
      
      setFormData({
        codigo: producto.p_codigo || '',
        nombre: producto.p_nombre || '',
        categoria: producto.p_categoria || '',
        loteFK: producto.p_loteFK || '',
        marca: producto.p_marca || '',
        precio: producto.p_precio || '',
        stock: producto.p_stock || '',
        fecha_vencimiento: fechaVencimiento,
        proveedorFK: producto.p_proveedorFK || '',
        unidadmedidaFK: producto.p_unidadmedidaFK || ''
      });
    } else {
      setEditingProduct(null);
      setFormData({
        codigo: '',
        nombre: '',
        categoria: '',
        loteFK: '',
        marca: '',
        precio: '',
        stock: '',
        fecha_vencimiento: '',
        proveedorFK: '',
        unidadmedidaFK: ''
      });
    }
    setShowModal(true);
  };

  const handleCloseModal = () => {
    setShowModal(false);
    setEditingProduct(null);
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingProduct) {
        await productoService.actualizar(editingProduct.p_id, formData);
        Swal.fire('Éxito', 'Producto actualizado correctamente', 'success');
      } else {
        await productoService.crear(formData);
        Swal.fire('Éxito', 'Producto creado correctamente', 'success');
      }
      cargarProductos();
      handleCloseModal();
    } catch (error) {
      console.error('Error al guardar producto:', error);
      
      if (error.response && error.response.data && error.response.data.error) {
        if (error.response.data.error.includes('código') || error.response.data.error.includes('codigo')) {
          Swal.fire('Error', 'El código de producto ya existe', 'error');
        } else {
          Swal.fire('Error', error.response.data.error, 'error');
        }
      } else {
        Swal.fire('Error', 'Error al guardar el producto', 'error');
      }
    }
  };

  const handleEliminar = async (id) => {
    // Verificar si el producto está en uso antes de eliminar
    try {
      const ventasResult = await productoService.verificarUsoEnVentas(id);
      const inventarioResult = await productoService.verificarUsoEnInventario(id);
      
      if (ventasResult.count > 0) {
        Swal.fire('Error', 'No se puede eliminar: el producto tiene ventas asociadas', 'error');
        return;
      }
      
      if (inventarioResult.count > 0) {
        Swal.fire('Error', 'No se puede eliminar: el producto tiene movimientos de inventario', 'error');
        return;
      }
      
      // Si no está en uso, preguntar por confirmación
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
        await productoService.eliminar(id);
        Swal.fire('Eliminado', 'El producto ha sido eliminado', 'success');
        cargarProductos();
      }
    } catch (error) {
      console.error('Error eliminando producto:', error);
      Swal.fire('Error', 'Error al eliminar el producto', 'error');
    }
  };

  // Función para formatear fecha (solo fecha, sin hora)
  const formatearFecha = (fechaISO) => {
    if (!fechaISO) return 'N/A';
    return fechaISO.split('T')[0];
  };

  // Función para verificar si el producto está por agotarse (20% o menos del stock)
  const estaPorAgotarse = (producto) => {
    const stock = parseFloat(producto.p_stock);
    return stock <= 10; // Asumiendo que 10 unidades es el 20% de stock bajo
  };

  // Función para verificar si el producto está próximo a vencer (1 mes o menos)
  const estaProximoAVencer = (producto) => {
    if (!producto.p_fecha_vencimiento) return false;
    
    const fechaVencimiento = new Date(producto.p_fecha_vencimiento);
    const hoy = new Date();
    const unMesDespues = new Date();
    unMesDespues.setMonth(hoy.getMonth() + 1);
    
    return fechaVencimiento <= unMesDespues && fechaVencimiento >= hoy;
  };

  // Función para verificar si el producto está vencido
  const estaVencido = (producto) => {
    if (!producto.p_fecha_vencimiento) return false;
    
    const fechaVencimiento = new Date(producto.p_fecha_vencimiento);
    const hoy = new Date();
    hoy.setHours(0, 0, 0, 0);
    
    return fechaVencimiento < hoy;
  };

  // Función para obtener la clase CSS según el estado del producto
  const obtenerClaseFila = (producto) => {
    if (estaVencido(producto)) return 'table-danger';
    if (estaProximoAVencer(producto)) return 'table-warning';
    if (estaPorAgotarse(producto)) return 'table-info';
    return '';
  };

  return (
    <Container>
      <Row className="my-4">
        <Col>
          <h2>Gestión de Productos</h2>
          {esVendedor && (
            <Alert variant="info" className="mt-2">
              <FaExclamationTriangle className="me-2" />
              Modo solo lectura - Vendedor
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
              placeholder="Buscar por nombre, código, categoría, marca, lote o proveedor..."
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
          {puedeEditar && (
            <Button variant="primary" onClick={() => handleShowModal()}>
              <FaPlus className="me-1" /> Agregar Producto
            </Button>
          )}
        </Col>
      </Row>

      {/* Contador de resultados */}
      {productosFiltrados.length > 0 && (
        <Row className="mb-2">
          <Col>
            <Badge bg="secondary" className="p-2">
              Mostrando {productosFiltrados.length} de {productos.length} productos
              {terminoBusqueda && ` para "${terminoBusqueda}"`}
            </Badge>
          </Col>
        </Row>
      )}

      {/* Leyenda de colores */}
      <Row className="mb-2">
        <Col>
          <div className="d-flex gap-2 flex-wrap">
            <Badge bg="info">Stock bajo (≤10 unidades)</Badge>
            <Badge bg="warning">Próximo a vencer (≤1 mes)</Badge>
            <Badge bg="danger">Vencido</Badge>
          </div>
        </Col>
      </Row>

      <Row>
        <Col>
          <Card>
            <Card.Body>
              {productosFiltrados.length === 0 ? (
                <p className="text-center text-muted py-4">
                  {terminoBusqueda 
                    ? `No se encontraron productos para "${terminoBusqueda}"` 
                    : 'No hay productos registrados.'
                  }
                </p>
              ) : (
                <Table striped bordered hover responsive>
                  <thead>
                    <tr>
                      <th>Código</th>
                      <th>Nombre</th>
                      <th>Categoría</th>
                      <th>Lote</th>
                      <th>Marca</th>
                      <th>Precio</th>
                      <th>Stock</th>
                      <th>Unidad</th>
                      <th>Fecha Venc.</th>
                      <th>Proveedor</th>
                      {puedeEditar && <th>Acciones</th>}
                    </tr>
                  </thead>
                  <tbody>
                    {productosFiltrados.map((producto) => (
                      <tr key={producto.p_id} className={obtenerClaseFila(producto)}>
                        <td>{producto.p_codigo}</td>
                        <td>
                          {producto.p_nombre}
                          {estaPorAgotarse(producto) && (
                            <Badge bg="info" className="ms-1" title="Stock bajo (≤10 unidades)">
                              !
                            </Badge>
                          )}
                          {estaProximoAVencer(producto) && (
                            <Badge bg="warning" className="ms-1" title="Próximo a vencer (≤1 mes)">
                              ⚠️
                            </Badge>
                          )}
                          {estaVencido(producto) && (
                            <Badge bg="danger" className="ms-1" title="Producto vencido">
                              ✗
                            </Badge>
                          )}
                        </td>
                        <td>{producto.p_categoria}</td>
                        <td>{producto.lote_nombre || 'N/A'}</td>
                        <td>{producto.p_marca}</td>
                        <td>Q{parseFloat(producto.p_precio || 0).toFixed(2)}</td>
                        <td>
                          <span className={estaPorAgotarse(producto) ? 'fw-bold' : ''}>
                            {producto.p_stock}
                          </span>
                        </td>
                        <td>{producto.unidad_medida || 'N/A'}</td>
                        <td>{formatearFecha(producto.p_fecha_vencimiento)}</td>
                        <td>{producto.proveedor_nombre || 'N/A'}</td>
                        {puedeEditar && (
                          <td>
                            <Button
                              variant="warning"
                              size="sm"
                              className="me-2"
                              onClick={() => handleShowModal(producto)}
                              title="Editar"
                            >
                              <FaEdit />
                            </Button>
                            <Button
                              variant="danger"
                              size="sm"
                              onClick={() => handleEliminar(producto.p_id)}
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

      {/* Modal para agregar/editar producto - Solo visible para usuarios con permisos */}
      {puedeEditar && (
        <Modal show={showModal} onHide={handleCloseModal} size="lg">
          <Modal.Header closeButton>
            <Modal.Title>
              {editingProduct ? 'Editar Producto' : 'Agregar Producto'}
            </Modal.Title>
          </Modal.Header>
          <Form onSubmit={handleSubmit}>
            <Modal.Body>
              <Row>
                <Col md={6}>
                  <Form.Group className="mb-3">
                    <Form.Label>Código *</Form.Label>
                    <Form.Control
                      type="text"
                      name="codigo"
                      value={formData.codigo}
                      onChange={handleInputChange}
                      required
                    />
                  </Form.Group>
                </Col>
                <Col md={6}>
                  <Form.Group className="mb-3">
                    <Form.Label>Nombre *</Form.Label>
                    <Form.Control
                      type="text"
                      name="nombre"
                      value={formData.nombre}
                      onChange={handleInputChange}
                      required
                    />
                  </Form.Group>
                </Col>
              </Row>

              <Row>
                <Col md={6}>
                  <Form.Group className="mb-3">
                    <Form.Label>Categoría *</Form.Label>
                    <Form.Control
                      type="text"
                      name="categoria"
                      value={formData.categoria}
                      onChange={handleInputChange}
                      required
                    />
                  </Form.Group>
                </Col>
                <Col md={6}>
                  <Form.Group className="mb-3">
                    <Form.Label>Marca *</Form.Label>
                    <Form.Control
                      type="text"
                      name="marca"
                      value={formData.marca}
                      onChange={handleInputChange}
                      required
                    />
                  </Form.Group>
                </Col>
              </Row>

              <Row>
                <Col md={6}>
                  <Form.Group className="mb-3">
                    <Form.Label>Lote *</Form.Label>
                    <Form.Select
                      name="loteFK"
                      value={formData.loteFK}
                      onChange={handleInputChange}
                      required
                    >
                      <option value="">Seleccionar lote</option>
                      {lotes.map(lote => (
                        <option key={lote.l_id} value={lote.l_id}>
                          {lote.l_nombre} ({lote.l_codigo})
                        </option>
                      ))}
                    </Form.Select>
                  </Form.Group>
                </Col>
                <Col md={6}>
                  <Form.Group className="mb-3">
                    <Form.Label>Proveedor *</Form.Label>
                    <Form.Select
                      name="proveedorFK"
                      value={formData.proveedorFK}
                      onChange={handleInputChange}
                      required
                    >
                      <option value="">Seleccionar proveedor</option>
                      {proveedores.map(proveedor => (
                        <option key={proveedor.pr_id} value={proveedor.pr_id}>
                          {proveedor.pr_nombres} {proveedor.pr_apellidos}
                        </option>
                      ))}
                    </Form.Select>
                  </Form.Group>
                </Col>
              </Row>

              <Row>
                <Col md={4}>
                  <Form.Group className="mb-3">
                    <Form.Label>Precio *</Form.Label>
                    <Form.Control
                      type="number"
                      step="0.01"
                      min="0"
                      name="precio"
                      value={formData.precio}
                      onChange={handleInputChange}
                      required
                    />
                  </Form.Group>
                </Col>
                <Col md={4}>
                  <Form.Group className="mb-3">
                    <Form.Label>Stock *</Form.Label>
                    {editingProduct ? (
                      <>
                        <Form.Control
                          type="hidden"
                          name="stock"
                          value={formData.stock}
                        />
                        <Form.Control
                          type="number"
                          min="0"
                          value={formData.stock}
                          disabled
                          title="El stock no se puede editar. Use movimientos de inventario para modificar el stock."
                        />
                        <Form.Text className="text-muted">
                          Use movimientos de inventario para modificar el stock
                        </Form.Text>
                      </>
                    ) : (
                      <Form.Control
                        type="number"
                        min="0"
                        name="stock"
                        value={formData.stock}
                        onChange={handleInputChange}
                        required
                      />
                    )}
                  </Form.Group>
                </Col>
                <Col md={4}>
                  <Form.Group className="mb-3">
                    <Form.Label>Unidad de Medida *</Form.Label>
                    <Form.Select
                      name="unidadmedidaFK"
                      value={formData.unidadmedidaFK}
                      onChange={handleInputChange}
                      required
                    >
                      <option value="">Seleccionar unidad</option>
                      {unidadesMedida.map(unidad => (
                        <option key={unidad.m_id} value={unidad.m_id}>
                          {unidad.m_unidad}
                        </option>
                      ))}
                    </Form.Select>
                  </Form.Group>
                </Col>
              </Row>

              <Row>
                <Col md={6}>
                  <Form.Group className="mb-3">
                    <Form.Label>Fecha Vencimiento</Form.Label>
                    <Form.Control
                      type="date"
                      name="fecha_vencimiento"
                      value={formData.fecha_vencimiento}
                      onChange={handleInputChange}
                    />
                  </Form.Group>
                </Col>
              </Row>
            </Modal.Body>
            <Modal.Footer>
              <Button variant="secondary" onClick={handleCloseModal}>
                Cancelar
              </Button>
              <Button variant="primary" type="submit">
                {editingProduct ? 'Actualizar' : 'Crear'}
              </Button>
            </Modal.Footer>
          </Form>
        </Modal>
      )}
    </Container>
  );
};

export default PagProductos;