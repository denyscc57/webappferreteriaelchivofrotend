import React, { createContext, useState, useContext, useEffect } from 'react';
import { authService } from '../servicios/authService';

const AuthContext = createContext();

export const useAuth = () => {
  return useContext(AuthContext);
};

export const AuthProvider = ({ children }) => {
  const [usuario, setUsuario] = useState(null);
  const [cargando, setCargando] = useState(true);
  const [token, setToken] = useState(localStorage.getItem('token'));

  useEffect(() => {
    verificarAutenticacion();
  }, []);

  const verificarAutenticacion = async () => {
    const tokenGuardado = localStorage.getItem('token');
    
    if (tokenGuardado) {
      try {
        const response = await authService.verificarToken(tokenGuardado);
        if (response.valido) {
          setUsuario(response.usuario);
          setToken(tokenGuardado);
        } else {
          logout();
        }
      } catch (error) {
        console.error('Error verificando token:', error);
        logout();
      }
    }
    setCargando(false);
  };

 const login = async (email, contrasena) => {
  try {
    const response = await authService.login(email, contrasena);
    if (response.token) {
      localStorage.setItem('token', response.token);
      setToken(response.token);
      setUsuario(response.usuario); // Asegúrate de que response.usuario tenga id/u_id
      return { exito: true, usuario: response.usuario };
    }
  } catch (error) {
    return { exito: false, error: error.response?.data?.error || 'Error en login' };
  }
};

  const logout = () => {
    localStorage.removeItem('token');
    setToken(null);
    setUsuario(null);
  };

  const tienePermiso = (permisosRequeridos) => {
    if (!usuario) return false;
    
    // Administrador tiene todos los permisos
    if (usuario.tipo === 1) return true;
    
    // Verificar permisos específicos
    return permisosRequeridos.includes(usuario.tipo);
  };

  const valor = {
    usuario,
    token,
    cargando,
    login,
    logout,
    tienePermiso,
    estaAutenticado: !!usuario
  };

  return (
    <AuthContext.Provider value={valor}>
      {children}
    </AuthContext.Provider>
  );
};