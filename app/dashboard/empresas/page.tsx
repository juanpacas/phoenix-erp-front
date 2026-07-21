'use client';

import { useState, useEffect } from 'react';
import { useAuth } from '@/context/AuthContext';

interface Empresa {
  id: number;
  nit: string;
  razon_social: string;
  plan_suscripcion: string;
  activa: boolean;
  creada_en: string;
}

export default function EmpresasPage() {
  const { usuario, loading } = useAuth();

  const [empresas, setEmpresas] = useState<Empresa[]>([]);
  const [formData, setFormData] = useState({
    nit: '',
    razon_social: '',
    plan_suscripcion: 'Basico'
  });
  const [mensaje, setMensaje] = useState<{ tipo: 'exito' | 'error'; texto: string } | null>(null);

  // Estados para el Modal de Creación de Usuario
  const [modalAbierto, setModalAbierto] = useState(false);
  const [empresaSeleccionada, setEmpresaSeleccionada] = useState<Empresa | null>(null);
  const [userForm, setUserForm] = useState({
    nombre: '',
    correo: '',
    contrasena: '',
    rol_id: '6' // Por defecto Admin_Empresa
  });
  const [userMensaje, setUserMensaje] = useState<{ tipo: 'exito' | 'error'; texto: string } | null>(null);

  // Cargar empresas
  const obtenerEmpresas = async () => {
    try {
      const res = await fetch('http://localhost:4000/api/auth/empresas');
      if (res.ok) {
        const data = await res.json();
        setEmpresas(data);
      }
    } catch (err) {
      console.error('Error cargando empresas:', err);
    }
  };

  useEffect(() => {
    if (usuario && (usuario.rol === 'super_admin' || usuario.rol === 'admin')) {
      obtenerEmpresas();
    }
  }, [usuario]);

  // 🔴 VALIDACIÓN DE PERMISOS / ROLES
  if (loading) {
    return <div className="p-6 text-slate-400">Verificando permisos...</div>;
  }

  const rolesPermitidos = ['super_admin', 'admin'];
  if (!usuario || !rolesPermitidos.includes(usuario.rol)) {
    return (
      <div className="p-6 bg-red-950/40 border border-red-800/50 rounded-lg text-red-200">
        <h2 className="text-lg font-bold mb-1">⛔ Acceso Denegado</h2>
        <p className="text-sm">No tienes permisos suficientes para acceder a la gestión global de empresas.</p>
      </div>
    );
  }

  // Registrar nueva empresa
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setMensaje(null);

    try {
      const res = await fetch('http://localhost:4000/api/auth/empresas', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });

      const data = await res.json();

      if (res.ok) {
        setMensaje({ tipo: 'exito', texto: data.mensaje });
        setFormData({ nit: '', razon_social: '', plan_suscripcion: 'Basico' });
        obtenerEmpresas();
      } else {
        setMensaje({ tipo: 'error', texto: data.error || 'Error al registrar la empresa.' });
      }
    } catch (err) {
      setMensaje({ tipo: 'error', texto: 'No se pudo conectar con el servidor.' });
    }
  };

  // Abrir Modal de Usuario
  const abrirModalUsuario = (empresa: Empresa) => {
    setEmpresaSeleccionada(empresa);
    setUserForm({ nombre: '', correo: '', contrasena: '', rol_id: '6' });
    setUserMensaje(null);
    setModalAbierto(true);
  };

  // Enviar Creación de Usuario
  const handleUserSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!empresaSeleccionada) return;
    setUserMensaje(null);

    try {
      const res = await fetch('http://localhost:4000/api/auth/usuarios', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          empresa_id: empresaSeleccionada.id,
          ...userForm,
          rol_id: Number(userForm.rol_id)
        })
      });

      const data = await res.json();

      if (res.ok) {
        setUserMensaje({ tipo: 'exito', texto: data.mensaje });
        setTimeout(() => {
          setModalAbierto(false);
        }, 1500);
      } else {
        setUserMensaje({ tipo: 'error', texto: data.error || 'Error al registrar usuario.' });
      }
    } catch (err) {
      setUserMensaje({ tipo: 'error', texto: 'No se pudo conectar con el servidor.' });
    }
  };

  return (
    <div className="p-6 space-y-8 text-white relative">
      <div>
        <h1 className="text-2xl font-bold text-blue-400">Gestión de Empresas (Tenants)</h1>
        <p className="text-sm text-slate-400">Administra las organizaciones registradas y sus usuarios de acceso.</p>
      </div>

      {/* Formulario Empresa */}
      <div className="bg-slate-800 p-6 rounded-lg border border-slate-700 shadow-md">
        <h2 className="text-lg font-semibold mb-4">Registrar Nueva Empresa</h2>

        {mensaje && (
          <div className={`p-3 mb-4 rounded text-sm ${mensaje.tipo === 'exito' ? 'bg-green-900/50 text-green-300 border border-green-700' : 'bg-red-900/50 text-red-300 border border-red-700'}`}>
            {mensaje.texto}
          </div>
        )}

        <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs text-slate-400 mb-1">NIT / Documento</label>
            <input
              type="text"
              required
              className="w-full bg-slate-900 border border-slate-700 rounded p-2 text-white text-sm focus:outline-none focus:border-blue-500"
              placeholder="Ej: 900123456"
              value={formData.nit}
              onChange={(e) => setFormData({ ...formData, nit: e.target.value })}
            />
          </div>

          <div>
            <label className="block text-xs text-slate-400 mb-1">Razón Social</label>
            <input
              type="text"
              required
              className="w-full bg-slate-900 border border-slate-700 rounded p-2 text-white text-sm focus:outline-none focus:border-blue-500"
              placeholder="Nombre de la empresa"
              value={formData.razon_social}
              onChange={(e) => setFormData({ ...formData, razon_social: e.target.value })}
            />
          </div>

          <div>
            <label className="block text-xs text-slate-400 mb-1">Plan de Suscripción</label>
            <select
              className="w-full bg-slate-900 border border-slate-700 rounded p-2 text-white text-sm focus:outline-none focus:border-blue-500"
              value={formData.plan_suscripcion}
              onChange={(e) => setFormData({ ...formData, plan_suscripcion: e.target.value })}
            >
              <option value="Basico">Básico</option>
              <option value="Pro">Pro</option>
              <option value="Enterprise">Enterprise</option>
            </select>
          </div>

          <div className="md:col-span-3 flex justify-end mt-2">
            <button
              type="submit"
              className="bg-blue-600 hover:bg-blue-500 text-white font-medium px-5 py-2 rounded text-sm transition-all"
            >
              + Registrar Empresa
            </button>
          </div>
        </form>
      </div>

      {/* Tabla de Empresas */}
      <div className="bg-slate-800 p-6 rounded-lg border border-slate-700 shadow-md">
        <h2 className="text-lg font-semibold mb-4">Empresas Registradas</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm text-slate-300">
            <thead className="bg-slate-900 text-xs text-slate-400 uppercase">
              <tr>
                <th className="p-3">ID</th>
                <th className="p-3">NIT</th>
                <th className="p-3">Razón Social</th>
                <th className="p-3">Plan</th>
                <th className="p-3">Estado</th>
                <th className="p-3">Fecha</th>
                <th className="p-3 text-center">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-700">
              {empresas.map((emp) => (
                <tr key={emp.id} className="hover:bg-slate-700/50">
                  <td className="p-3">{emp.id}</td>
                  <td className="p-3 font-mono">{emp.nit}</td>
                  <td className="p-3 font-medium text-white">{emp.razon_social}</td>
                  <td className="p-3">
                    <span className="bg-blue-900/60 text-blue-300 text-xs px-2.5 py-0.5 rounded-full border border-blue-700">
                      {emp.plan_suscripcion}
                    </span>
                  </td>
                  <td className="p-3">
                    <span className={`text-xs px-2.5 py-0.5 rounded-full ${emp.activa ? 'bg-green-900/60 text-green-300 border border-green-700' : 'bg-red-900/60 text-red-300 border border-red-700'}`}>
                      {emp.activa ? 'Activa' : 'Inactiva'}
                    </span>
                  </td>
                  <td className="p-3 text-xs text-slate-400">
                    {new Date(emp.creada_en).toLocaleDateString()}
                  </td>
                  <td className="p-3 text-center">
                    <button
                      onClick={() => abrirModalUsuario(emp)}
                      className="bg-emerald-600 hover:bg-emerald-500 text-white text-xs px-3 py-1.5 rounded transition-all font-medium"
                    >
                      + Usuario
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal para Crear Usuario */}
      {modalAbierto && empresaSeleccionada && (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4">
          <div className="bg-slate-800 border border-slate-700 w-full max-w-md rounded-lg p-6 shadow-xl space-y-4">
            <div className="flex justify-between items-center">
              <h3 className="text-lg font-bold text-blue-400">Crear Usuario para Empresa</h3>
              <button 
                onClick={() => setModalAbierto(false)}
                className="text-slate-400 hover:text-white font-bold text-lg"
              >
                &times;
              </button>
            </div>

            <p className="text-xs text-slate-300 bg-slate-900 p-2.5 rounded border border-slate-800">
              Empresa: <strong className="text-white">{empresaSeleccionada.razon_social}</strong> (NIT: {empresaSeleccionada.nit})
            </p>

            {userMensaje && (
              <div className={`p-3 rounded text-sm ${userMensaje.tipo === 'exito' ? 'bg-green-900/50 text-green-300 border border-green-700' : 'bg-red-900/50 text-red-300 border border-red-700'}`}>
                {userMensaje.texto}
              </div>
            )}

            <form onSubmit={handleUserSubmit} className="space-y-3">
              <div>
                <label className="block text-xs text-slate-400 mb-1">Nombre Completo</label>
                <input
                  type="text"
                  required
                  className="w-full bg-slate-900 border border-slate-700 rounded p-2 text-white text-sm focus:outline-none focus:border-blue-500"
                  placeholder="Ej: Carlos Pérez"
                  value={userForm.nombre}
                  onChange={(e) => setUserForm({ ...userForm, nombre: e.target.value })}
                />
              </div>

              <div>
                <label className="block text-xs text-slate-400 mb-1">Correo Electrónico</label>
                <input
                  type="email"
                  required
                  className="w-full bg-slate-900 border border-slate-700 rounded p-2 text-white text-sm focus:outline-none focus:border-blue-500"
                  placeholder="correo@empresa.com"
                  value={userForm.correo}
                  onChange={(e) => setUserForm({ ...userForm, correo: e.target.value })}
                />
              </div>

              <div>
                <label className="block text-xs text-slate-400 mb-1">Contraseña Inicial</label>
                <input
                  type="password"
                  required
                  className="w-full bg-slate-900 border border-slate-700 rounded p-2 text-white text-sm focus:outline-none focus:border-blue-500"
                  placeholder="********"
                  value={userForm.contrasena}
                  onChange={(e) => setUserForm({ ...userForm, contrasena: e.target.value })}
                />
              </div>

              <div>
                <label className="block text-xs text-slate-400 mb-1">Rol en el Sistema</label>
                <select
                  className="w-full bg-slate-900 border border-slate-700 rounded p-2 text-white text-sm focus:outline-none focus:border-blue-500"
                  value={userForm.rol_id}
                  onChange={(e) => setUserForm({ ...userForm, rol_id: e.target.value })}
                >
                  <option value="6">Admin Empresa</option>
                  <option value="1">Coordinador Soporte</option>
                  <option value="2">Comercial</option>
                  <option value="3">Facturación</option>
                  <option value="4">Operativo Análisis</option>
                  <option value="5">Operativo Mantenimiento</option>
                </select>
              </div>

              <div className="flex justify-end space-x-2 pt-2">
                <button
                  type="button"
                  onClick={() => setModalAbierto(false)}
                  className="bg-slate-700 hover:bg-slate-600 text-white px-4 py-2 rounded text-sm transition-all"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="bg-emerald-600 hover:bg-emerald-500 text-white px-4 py-2 rounded text-sm transition-all font-medium"
                >
                  Crear Usuario
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}