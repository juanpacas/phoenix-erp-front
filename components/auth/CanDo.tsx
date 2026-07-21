'use client';

import { ReactNode, useEffect, useState } from 'react';

interface CanDoProps {
  rolesPermitidos: number[];
  children: ReactNode;
  fallback?: ReactNode; // Opcional: qué mostrar si NO tiene permiso (ej. un mensaje de aviso)
}

export default function CanDo({ rolesPermitidos, children, fallback = null }: CanDoProps) {
  const [rolUsuario, setRolUsuario] = useState<number | null>(null);
  const [cargando, setCargando] = useState(true);

  useEffect(() => {
    // Obtenemos los datos almacenados en la sesión local
    const usuarioStr = localStorage.getItem('usuario');
    if (usuarioStr) {
      try {
        const usuario = JSON.parse(usuarioStr);
        setRolUsuario(Number(usuario.rol_id));
      } catch (e) {
        console.error('Error al decodificar usuario en localstorage', e);
      }
    }
    setCargando(false);
  }, []);

  if (cargando) return null; // Esperar a leer localStorage

  // Si el rol del usuario está dentro de los permitidos, renderiza los componentes hijos
  if (rolUsuario !== null && rolesPermitidos.includes(rolUsuario)) {
    return <>{children}</>;
  }

  // Si no tiene permisos, muestra el fallback (por defecto nada)
  return <>{fallback}</>;
}