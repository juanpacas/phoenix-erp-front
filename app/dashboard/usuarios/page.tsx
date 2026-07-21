'use client';

import { useState, useEffect } from 'react';
import CanDo from '@/components/auth/CanDo';
import { ROLES } from '../../config/roles';

interface Usuario {
  id: number;
  nombre: string;
  correo: string;
  rol_id: number;
  rol_nombre: string;
  creado_en?: string;
}
interface UsuarioPayload {
  nombre: string;
  correo: string;
  rol_id: number;
  contrasena?: string;
}

export default function GestionUsuariosPage() {
  const [usuarios, setUsuarios] = useState<Usuario[]>([]);
  const [modalAbierto, setModalAbierto] = useState(false);
  const [usuarioEditando, setUsuarioEditando] = useState<Usuario | null>(null);

  const [formData, setFormData] = useState({
    nombre: '',
    correo: '',
    contrasena: '',
    rol_id: '2' // Rol por defecto (ej. Comercial)
  });
  const [mensaje, setMensaje] = useState<{ tipo: 'exito' | 'error'; texto: string } | null>(null);

  // 1. Señal de recarga
  const [reloadSignal, setReloadSignal] = useState(0);
  const refrescarUsuarios = () => setReloadSignal((prev) => prev + 1);

  // 2. useEffect seguro para cargar usuarios
  useEffect(() => {
    let cancelado = false;

    const fetchUsuarios = async () => {
      const token = localStorage.getItem('token');
      try {
        const res = await fetch('http://localhost:4000/api/usuarios', {
          headers: { Authorization: `Bearer ${token}` }
        });
        if (res.ok) {
          const data = await res.json();
          if (!cancelado) setUsuarios(data);
        }
      } catch (err) {
        console.error('Error cargando usuarios:', err);
      }
    };

    fetchUsuarios();

    return () => {
      cancelado = true;
    };
  }, [reloadSignal]);

  // Abrir modal en modo Creación
  const abrirModalCrear = () => {
    setUsuarioEditando(null);
    setFormData({ nombre: '', correo: '', contrasena: '', rol_id: '2' });
    setMensaje(null);
    setModalAbierto(true);
  };

  // Abrir modal en modo Edición
  const abrirModalEditar = (usuario: Usuario) => {
    setUsuarioEditando(usuario);
    setFormData({
      nombre: usuario.nombre,
      correo: usuario.correo,
      contrasena: '', // Se deja vacía por defecto al editar
      rol_id: String(usuario.rol_id)
    });
    setMensaje(null);
    setModalAbierto(true);
  };

  // Guardar (Crear o Editar)
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setMensaje(null);
    const token = localStorage.getItem('token');

    const esEdicion = Boolean(usuarioEditando);
    const url = esEdicion
      ? `http://localhost:4000/api/usuarios/${usuarioEditando?.id}`
      : 'http://localhost:4000/api/usuarios';

    const method = esEdicion ? 'PUT' : 'POST';

    // Si editamos y la contraseña está vacía, no la enviamos
    const payload: UsuarioPayload = {
  nombre: formData.nombre,
  correo: formData.correo,
  rol_id: Number(formData.rol_id)
};

    if (formData.contrasena.trim() !== '') {
      payload.contrasena = formData.contrasena;
    }

    try {
      const res = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(payload)
      });

      const data = await res.json();

      if (res.ok) {
        setMensaje({ tipo: 'exito', texto: data.mensaje || (esEdicion ? 'Usuario actualizado con éxito' : 'Usuario creado con éxito') });
        refrescarUsuarios();
        setTimeout(() => setModalAbierto(false), 1200);
      } else {
        setMensaje({ tipo: 'error', texto: data.error || 'Error al procesar la solicitud.' });
      }
    } catch (err) {
      setMensaje({ tipo: 'error', texto: 'No se pudo conectar con el servidor.' });
    }
  };

  // Eliminar Usuario
  const handleEliminar = async (id: number, nombre: string) => {
    if (!confirm(`¿Estás seguro de que deseas eliminar al usuario "${nombre}"?`)) {
      return;
    }

    const token = localStorage.getItem('token');
    try {
      const res = await fetch(`http://localhost:4000/api/usuarios/${id}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      const data = await res.json();

      if (res.ok) {
        refrescarUsuarios();
      } else {
        alert(data.error || 'No se pudo eliminar el usuario.');
      }
    } catch (err) {
      console.error('Error eliminando usuario:', err);
      alert('Error de conexión al intentar eliminar.');
    }
  };

  return (
    <div className="p-6 space-y-6 text-white">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-blue-400">Gestión de Usuarios del Sistema</h1>
          <p className="text-sm text-slate-400">Administra los colaboradores con acceso a tu empresa.</p>
        </div>

        {/* 🔒 Botón accesible solo para administradores */}
        <CanDo rolesPermitidos={[ROLES.ADMIN_EMPRESA, ROLES.COORDINADOR_SOPORTE]}>
          <button
            onClick={abrirModalCrear}
            className="bg-blue-600 hover:bg-blue-500 text-white font-medium px-4 py-2 rounded text-sm transition-all"
          >
            + Nuevo Usuario
          </button>
        </CanDo>
      </div>

      {/* Tabla de Usuarios */}
      <div className="bg-slate-800 p-6 rounded-lg border border-slate-700 shadow-md">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm text-slate-300">
            <thead className="bg-slate-900 text-xs text-slate-400 uppercase">
              <tr>
                <th className="p-3">ID</th>
                <th className="p-3">Nombre</th>
                <th className="p-3">Correo Electrónico</th>
                <th className="p-3">Rol</th>
                <th className="p-3 text-center">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-700">
              {usuarios.map((usr) => (
                <tr key={usr.id} className="hover:bg-slate-700/50">
                  <td className="p-3 font-mono">{usr.id}</td>
                  <td className="p-3 font-medium text-white">{usr.nombre}</td>
                  <td className="p-3">{usr.correo}</td>
                  <td className="p-3">
                    <span className="bg-blue-900/60 text-blue-300 text-xs px-2.5 py-0.5 rounded-full border border-blue-700">
                      {usr.rol_nombre}
                    </span>
                  </td>
                  <td className="p-3 text-center">
                    <CanDo rolesPermitidos={[ROLES.ADMIN_EMPRESA, ROLES.COORDINADOR_SOPORTE]}>
                      <div className="flex justify-center space-x-2">
                        <button
                          onClick={() => abrirModalEditar(usr)}
                          className="bg-slate-700 hover:bg-slate-600 text-amber-300 hover:text-amber-200 text-xs px-2.5 py-1.5 rounded transition-all"
                          title="Editar Usuario"
                        >
                          ✏️ Editar
                        </button>
                        <button
                          onClick={() => handleEliminar(usr.id, usr.nombre)}
                          className="bg-slate-700 hover:bg-slate-600 text-red-400 hover:text-red-300 text-xs px-2.5 py-1.5 rounded transition-all"
                          title="Eliminar Usuario"
                        >
                          🗑️ Eliminar
                        </button>
                      </div>
                    </CanDo>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal para Crear/Editar Usuario */}
      {modalAbierto && (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4">
          <div className="bg-slate-800 border border-slate-700 w-full max-w-md rounded-lg p-6 shadow-xl space-y-4">
            <div className="flex justify-between items-center">
              <h3 className="text-lg font-bold text-blue-400">
                {usuarioEditando ? 'Editar Usuario' : 'Registrar Nuevo Usuario'}
              </h3>
              <button onClick={() => setModalAbierto(false)} className="text-slate-400 hover:text-white text-lg font-bold">&times;</button>
            </div>

            {mensaje && (
              <div className={`p-3 rounded text-sm ${mensaje.tipo === 'exito' ? 'bg-green-900/50 text-green-300 border border-green-700' : 'bg-red-900/50 text-red-300 border border-red-700'}`}>
                {mensaje.texto}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-3">
              <div>
                <label className="block text-xs text-slate-400 mb-1">Nombre Completo</label>
                <input
                  type="text"
                  required
                  className="w-full bg-slate-900 border border-slate-700 rounded p-2 text-white text-sm focus:outline-none focus:border-blue-500"
                  value={formData.nombre}
                  onChange={(e) => setFormData({ ...formData, nombre: e.target.value })}
                />
              </div>

              <div>
                <label className="block text-xs text-slate-400 mb-1">Correo Electrónico</label>
                <input
                  type="email"
                  required
                  className="w-full bg-slate-900 border border-slate-700 rounded p-2 text-white text-sm focus:outline-none focus:border-blue-500"
                  value={formData.correo}
                  onChange={(e) => setFormData({ ...formData, correo: e.target.value })}
                />
              </div>

              <div>
                <label className="block text-xs text-slate-400 mb-1">
                  Contraseña {usuarioEditando && <span className="text-slate-500">(Opcional si no deseas cambiarla)</span>}
                </label>
                <input
                  type="password"
                  required={!usuarioEditando} // Requerido solo si estamos creando
                  className="w-full bg-slate-900 border border-slate-700 rounded p-2 text-white text-sm focus:outline-none focus:border-blue-500"
                  placeholder={usuarioEditando ? '••••••••' : ''}
                  value={formData.contrasena}
                  onChange={(e) => setFormData({ ...formData, contrasena: e.target.value })}
                />
              </div>

              <div>
                <label className="block text-xs text-slate-400 mb-1">Rol Asignado</label>
                <select
                  className="w-full bg-slate-900 border border-slate-700 rounded p-2 text-white text-sm focus:outline-none focus:border-blue-500"
                  value={formData.rol_id}
                  onChange={(e) => setFormData({ ...formData, rol_id: e.target.value })}
                >
                  <option value="1">Coordinador Soporte</option>
                  <option value="2">Comercial</option>
                  <option value="3">Facturación</option>
                  <option value="4">Operativo Análisis</option>
                  <option value="5">Operativo Mantenimiento</option>
                  <option value="6">Admin Empresa</option>
                </select>
              </div>

              <div className="flex justify-end space-x-2 pt-2">
                <button
                  type="button"
                  onClick={() => setModalAbierto(false)}
                  className="bg-slate-700 hover:bg-slate-600 text-white px-4 py-2 rounded text-sm"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="bg-blue-600 hover:bg-blue-500 text-white px-4 py-2 rounded text-sm font-medium"
                >
                  {usuarioEditando ? 'Actualizar' : 'Guardar'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}