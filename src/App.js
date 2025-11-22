import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import 'bootstrap/dist/css/bootstrap.min.css';
import './estilos/Estilos.css';

// Context
import { AuthProvider, useAuth } from './context/AuthContext';

// Componentes
import Navegacion from './componentes/Navegacion';
import PagInicio from './paginas/PagInicio';
import PagProductos from './paginas/PagProductos';
import PagInventario from './paginas/PagInventario';
import PagVentas from './paginas/PagVentas';
import PagLogin from './paginas/PagLogin';
import PagUsuarios from './paginas/PagUsuarios';
import PagClientes from './paginas/PagClientes';
import PagProveedores from './paginas/PagProveedores';
import PagLotes from './paginas/PagLotes';
import PagUnidadesMedida from './paginas/PagUnidadesMedida';
import PagCaja from './paginas/PagCaja';
import PagReportes from './paginas/PagReportes';

// Componentes de Reportes - Importación individual
import ComponenteReporteLotes from './componentes/reportes/ComponenteReporteLotes';
import ComponenteReporteLotesFechas from './componentes/reportes/ComponenteReporteLotesFechas';
import ComponenteReporteVentasFechas from './componentes/reportes/ComponenteReporteVentasFechas';
import ComponenteReporteVentasGenerales from './componentes/reportes/ComponenteReporteVentasGenerales';
import ComponenteReporteFacturas from './componentes/reportes/ComponenteReporteFacturas';
import ComponenteReporteInventario from './componentes/reportes/ComponenteReporteInventario';
import ComponenteReporteVencimientos from './componentes/reportes/ComponenteReporteVencimientos';

// Componente protegido
const RutaProtegida = ({ children, permisos }) => {
  const { estaAutenticado, tienePermiso, cargando } = useAuth();

  if (cargando) {
    return (
      <div className="d-flex justify-content-center align-items-center" style={{ height: '50vh' }}>
        <div className="text-center">
          <div className="spinner-border text-primary" role="status">
            <span className="visually-hidden">Cargando...</span>
          </div>
          <p className="mt-2">Cargando...</p>
        </div>
      </div>
    );
  }

  if (!estaAutenticado) {
    return <Navigate to="/login" />;
  }

  if (permisos && !tienePermiso(permisos)) {
    return (
      <div className="container mt-5">
        <div className="alert alert-danger text-center">
          <h4>Acceso Denegado</h4>
          <p>No tienes permisos para acceder a esta página</p>
          <a href="/" className="btn btn-primary">Volver al Inicio</a>
        </div>
      </div>
    );
  }

  return children;
};

function AppContent() {
  return (
    <Router>
      <Navegacion />
      <div className="container-fluid mt-3">
        <Routes>
          {/* Ruta pública */}
          <Route path="/login" element={<PagLogin />} />
          
          {/* Rutas protegidas */}
          <Route path="/" element={
            <RutaProtegida>
              <PagInicio />
            </RutaProtegida>
          } />

          <Route path="/clientes" element={
            <RutaProtegida permisos={[1, 3]}> {/* Solo admin y vendedores */}
              <PagClientes />
            </RutaProtegida>
          } />

          <Route path="/unidadesmedidas" element={
            <RutaProtegida permisos={[1]}> {/* Solo administradores */}
              <PagUnidadesMedida />
            </RutaProtegida>
          } />

          <Route path="/proveedores" element={
            <RutaProtegida permisos={[1]}> {/* Solo administradores */}
              <PagProveedores />
            </RutaProtegida>
          } />
          
          <Route path="/lotes" element={
            <RutaProtegida permisos={[1, 2]}> {/* Solo administradores y bodega */}
              <PagLotes />
            </RutaProtegida>
          } />

          <Route path="/caja" element={
            <RutaProtegida permisos={[1]}> {/* Solo administradores */}
              <PagCaja />
            </RutaProtegida>
          } />
          
          <Route path="/usuarios" element={
            <RutaProtegida permisos={[1]}> {/* Solo administradores */}
              <PagUsuarios />
            </RutaProtegida>
          } />
          
          <Route path="/productos" element={
            <RutaProtegida permisos={[1, 2, 3]}>
              <PagProductos />
            </RutaProtegida>
          } />
          
          <Route path="/inventario" element={
            <RutaProtegida permisos={[1, 2]}>
              <PagInventario />
            </RutaProtegida>
          } />
          
          <Route path="/ventas" element={
            <RutaProtegida permisos={[1, 3]}>
              <PagVentas />
            </RutaProtegida>
          } />

          {/* Ruta principal de reportes */}
          <Route path="/reportes" element={
            <RutaProtegida permisos={[1, 2, 3]}>
              <PagReportes />
            </RutaProtegida>
          } />

          {/* Reportes específicos */}
          <Route path="/reportes/productos-lotes" element={
            <RutaProtegida permisos={[1, 2, 3]}>
              <ComponenteReporteLotes />
            </RutaProtegida>
          } />

          <Route path="/reportes/productos-lotes-fechas" element={
            <RutaProtegida permisos={[1, 2]}>
              <ComponenteReporteLotesFechas />
            </RutaProtegida>
          } />

          <Route path="/reportes/ventas-fechas" element={
            <RutaProtegida permisos={[1, 3]}>
              <ComponenteReporteVentasFechas />
            </RutaProtegida>
          } />

          <Route path="/reportes/ventas-generales" element={
            <RutaProtegida permisos={[1, 3]}>
              <ComponenteReporteVentasGenerales />
            </RutaProtegida>
          } />

          <Route path="/reportes/buscar-factura" element={
            <RutaProtegida permisos={[1, 3]}>
              <ComponenteReporteFacturas />
            </RutaProtegida>
          } />

          <Route path="/reportes/movimientos-inventario" element={
            <RutaProtegida permisos={[1, 2]}>
              <ComponenteReporteInventario />
            </RutaProtegida>
          } />

          <Route path="/reportes/productos-vencimiento" element={
            <RutaProtegida permisos={[1, 2]}>
              <ComponenteReporteVencimientos />
            </RutaProtegida>
          } />
          
          {/* Redirección por defecto */}
          <Route path="*" element={<Navigate to="/" />} />
        </Routes>
      </div>
    </Router>
  );
}

function App() {
  return (
    <AuthProvider>
      <div className="App">
        <AppContent />
      </div>
    </AuthProvider>
  );
}

export default App;