import React, { useState } from 'react';
import { Navbar, Nav, Container, Button, NavDropdown } from 'react-bootstrap';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { 
  FaPowerOff, 
  FaUser, 
  FaCog, 
  FaUsers, 
  FaTruck, 
  FaRuler, 
  FaCashRegister, 
  FaChartBar,
  FaBox,           // Icono para Productos
  FaWarehouse,     // Icono para Inventario
  FaShoppingCart,  // Icono para Ventas
  FaPallet,        // Icono para Lotes
  FaUserFriends,   // Icono para Clientes
  FaIdBadge        // Icono para Nómina
} from 'react-icons/fa';

const Navegacion = () => {
  const { usuario, logout, tienePermiso } = useAuth();
  const navigate = useNavigate();
  const [showAdminDropdown, setShowAdminDropdown] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <Navbar bg="dark" variant="dark" expand="lg" className="navbar-custom">
      <Container fluid>
        <Navbar.Brand href="/" className="d-flex align-items-center">
          <img
            src="/img/logo.png"
            alt="Ferretería El Chivo"
            height="40"
            className="d-inline-block align-top me-2 brand-logo"
          />
          <span className="brand-text">FERRETERIA EL CHIVO</span>
        </Navbar.Brand>
        <Navbar.Toggle aria-controls="basic-navbar-nav" className="navbar-toggle" />
        <Navbar.Collapse id="basic-navbar-nav">
          <Nav className="me-auto">
            {usuario && (
              <>

               {(usuario.tipo === 1 || usuario.tipo === 2 || usuario.tipo === 3) && (
                   <Nav.Link href="/productos" className="nav-link-custom">
                  <FaBox className="me-1" /> Productos
                </Nav.Link>
                )}
                
                {(usuario.tipo === 1 || usuario.tipo === 2) && (
                    <Nav.Link href="/inventario" className="nav-link-custom">
                  <FaWarehouse className="me-1" /> Inventario
                </Nav.Link>
                )}
               
                {(usuario.tipo === 1 || usuario.tipo === 3) && (
                  <Nav.Link href="/ventas" className="nav-link-custom">
                    <FaShoppingCart className="me-1" /> Ventas
                  </Nav.Link>
                )}
                
                {(usuario.tipo === 1 || usuario.tipo === 2) && (
                  <Nav.Link href="/lotes" className="nav-link-custom">
                    <FaPallet className="me-1" /> Lotes
                  </Nav.Link>
                )}
                
                {tienePermiso([1, 3]) && (
                  <Nav.Link href="/clientes" className="nav-link-custom">
                    <FaUserFriends className="me-1" /> Clientes
                  </Nav.Link>
                  
                )}

                
                
                {/* Admin Menu Dropdown */}
                {usuario.tipo === 1 && (
                  <NavDropdown 
                    title={
                      <span className="d-flex align-items-center">
                        <FaCog className="me-1" /> Admin
                      </span>
                    } 
                    id="admin-nav-dropdown" 
                    className="admin-dropdown"
                    show={showAdminDropdown}
                    onToggle={(isOpen) => setShowAdminDropdown(isOpen)}
                  >
                    <NavDropdown.Item href="/usuarios" className="dropdown-item-custom">
                      <FaIdBadge className="me-2" /> Nómina
                    </NavDropdown.Item>
                    <NavDropdown.Item href="/proveedores" className="dropdown-item-custom">
                      <FaTruck className="me-2" /> Proveedores
                    </NavDropdown.Item>
                    <NavDropdown.Item href="/unidadesmedidas" className="dropdown-item-custom">
                      <FaRuler className="me-2" /> Unidad de Medidas
                    </NavDropdown.Item>
                    <NavDropdown.Item href="/caja" className="dropdown-item-custom">
                      <FaCashRegister className="me-2" /> Caja
                    </NavDropdown.Item>
                    <NavDropdown.Item href="/reportes" className="dropdown-item-custom">
                      <FaChartBar className="me-2" /> Reportes
                    </NavDropdown.Item>
                  </NavDropdown>
                )}
              </>
            )}
          </Nav>
          <Nav>
            {usuario ? (
              <div className="d-flex align-items-center user-section">
                <div className="user-info me-3 text-nowrap text-center">
                  <div className="d-flex align-items-center justify-content-center">
                    <FaUser className="me-2 user-icon" />
                    <span className="welcome-text"><strong className="user-name">{usuario.nombres}</strong></span>
                  </div>
                  <small className="user-role">
                    ({usuario.tipo === 1 ? 'Administrador' : usuario.tipo === 2 ? 'Bodega' : 'Vendedor'})
                  </small>
                </div>
                <Button variant="outline-light" onClick={handleLogout} className="logout-btn">
                  <FaPowerOff className="logout-icon" />
                </Button>
              </div>
            ) : null}
          </Nav>
        </Navbar.Collapse>
      </Container>
    </Navbar>
  );
};

export default Navegacion;