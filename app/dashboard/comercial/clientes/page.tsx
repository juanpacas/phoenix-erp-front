'use client';

import { useState, useEffect } from 'react';
import CanDo from '@/components/auth/CanDo';
// Ajusta la ruta de ROLES según tu estructura (ej: '../../../../config/roles' o '@/config/roles')
import { ROLES } from '@/config/roles'; 

interface Cliente {
  id: number;
  razon_social: string;
  nit_cedula: string;
  contacto_nombre: string;
  correo: string;
  telefono: string;
  direccion: string;
  estado: 'PROSPECTO' | 'CLIENTE' | 'INACTIVO';
  creado_en?: string;
}

export default function GestionClientesPage() {
  const [clientes, setClientes] = useState<Cliente[]>([]);
  const [modalAbierto, setModalAbierto] = useState(false);
  const [clienteEditando, setClienteEditando] = useState<Cliente | null>(null);

  const [formData, setFormData] = useState({
    razon_social: '',
    nit_cedula: '',
    contacto_nombre: '',
    correo: '',
    telefono: '',
    direccion: '',
    estado: 'PROSPECTO'
  });
  
  const [mensaje, setMensaje] = useState<{ tipo: 'exito' | 'error'; texto: string } | null>(null);
  const [reloadSignal, setReloadSignal] = useState(0);

  const refrescarClientes = () => setReloadSignal((prev) => prev + 1);

  // Cargar clientes
  useEffect(() => {
    let cancelado = false;

    const fetchClientes = async () => {
      const token = localStorage.getItem('token');
      try {
        const res = await fetch('http://localhost:4000/api/clientes', {
          headers: { Authorization: `Bearer ${token}` }
        });
        if (res.ok) {
          const data = await res.json();
          if (!cancelado) setClientes(data);
        }
      } catch (err) {
        console.error('Error cargando clientes:', err);
      }
    };

    fetchClientes();

    return () => { cancelado = true; };
  }, [reloadSignal]);

  // Abrir Modal para Crear
  const abrirModalCrear = () => {
    setClienteEditando(null);
    setFormData({
      razon_social: '', nit_cedula: '', contacto_nombre: '',
      correo: '', telefono: '', direccion: '', estado: 'PROSPECTO'
    });
    setMensaje(null);
    setModalAbierto(true);
  };

  // Abrir Modal para Editar
  const abrirModalEditar = (cliente: Cliente) => {
    setClienteEditando(cliente);
    setFormData({
      razon_social: cliente.razon_social,
      nit_cedula: cliente.nit_cedula,
      contacto_nombre: cliente.contacto_nombre || '',
      correo: cliente.correo || '',
      telefono: cliente.telefono || '',
      direccion: cliente.direccion || '',
      estado: cliente.estado
    });
    setMensaje(null);
    setModalAbierto(true);
  };

  // Enviar Formulario (Crear o Actualizar)
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setMensaje(null);
    const token = localStorage.getItem('token');

    const esEdicion = Boolean(clienteEditando);
    const url = esEdicion
      ? `http://localhost:4000/api/clientes/${clienteEditando?.id}`
      : 'http://localhost:4000/api/clientes';
    const method = esEdicion ? 'PUT' : 'POST';

    try {
      const res = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(formData)
      });

      const data = await res.json();

      if (res.ok) {
        setMensaje({ tipo: 'exito', texto: data.mensaje || (esEdicion ? 'Cliente actualizado.' : 'Cliente registrado.') });
        refrescarClientes();
        setTimeout(() => setModalAbierto(false), 1200);
      } else {
        setMensaje({ tipo: 'error', texto: data.error || 'Error al procesar la solicitud.' });
      }
    } catch (err) {
      setMensaje({ tipo: 'error', texto: 'No se pudo conectar con el servidor.' });
    }
  };

  // Eliminar Cliente
  const handleEliminar = async (id: number, razon_social: string) => {
    if (!confirm(`¿Estás seguro de eliminar a "${razon_social}"? Esta acción no se puede deshacer.`)) return;

    const token = localStorage.getItem('token');
    try {
      const res = await fetch(`http://localhost:4000/api/clientes/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });

      const data = await res.json();
      if (res.ok) {
        refrescarClientes();
      } else {
        alert(data.error || 'No se pudo eliminar.');
      }
    } catch (err) {
      alert('Error de conexión al intentar eliminar.');
    }
  };

  // Función para dar color al badge de estado
  const colorEstado = (estado: string) => {
    switch (estado) {
      case 'CLIENTE': return 'bg-emerald-900/60 text-emerald-300 border-emerald-700';
      case 'PROSPECTO': return 'bg-amber-900/60 text-amber-300 border-amber-700';
      case 'INACTIVO': return 'bg-red-900/60 text-red-300 border-red-700';
      default: return 'bg-slate-900/60 text-slate-300 border-slate-700';
    }
  };

  return (
    <div className="p-6 space-y-6 text-white">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-blue-400">Directorio de Clientes</h1>
          <p className="text-sm text-slate-400">Gestiona tus prospectos y clientes comerciales.</p>
        </div>

        {/* 🔒 Protegemos la creación para roles específicos */}
        <CanDo rolesPermitidos={[ROLES.ADMIN_EMPRESA, ROLES.COMERCIAL]}>
          <button
            onClick={abrirModalCrear}
            className="bg-blue-600 hover:bg-blue-500 text-white font-medium px-4 py-2 rounded text-sm transition-all"
          >
            + Nuevo Cliente
          </button>
        </CanDo>
      </div>

      {/* Tabla de Clientes */}
      <div className="bg-slate-800 p-6 rounded-lg border border-slate-700 shadow-md">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm text-slate-300">
            <thead className="bg-slate-900 text-xs text-slate-400 uppercase">
              <tr>
                <th className="p-3">NIT / C.C.</th>
                <th className="p-3">Razón Social</th>
                <th className="p-3">Contacto</th>
                <th className="p-3">Teléfono</th>
                <th className="p-3 text-center">Estado</th>
                <th className="p-3 text-center">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-700">
              {clientes.map((cli) => (
                <tr key={cli.id} className="hover:bg-slate-700/50">
                  <td className="p-3 font-mono text-xs">{cli.nit_cedula}</td>
                  <td className="p-3 font-medium text-white">{cli.razon_social}</td>
                  <td className="p-3">
                    {cli.contacto_nombre ? (
                      <div className="flex flex-col">
                        <span>{cli.contacto_nombre}</span>
                        <span className="text-xs text-slate-500">{cli.correo}</span>
                      </div>
                    ) : (
                      <span className="text-slate-500 italic">Sin contacto</span>
                    )}
                  </td>
                  <td className="p-3">{cli.telefono || '-'}</td>
                  <td className="p-3 text-center">
                    <span className={`text-xs px-2.5 py-0.5 rounded-full border ${colorEstado(cli.estado)}`}>
                      {cli.estado}
                    </span>
                  </td>
                  <td className="p-3 text-center">
                    <CanDo rolesPermitidos={[ROLES.ADMIN_EMPRESA, ROLES.COMERCIAL]}>
                      <div className="flex justify-center space-x-2">
                        <button
                          onClick={() => abrirModalEditar(cli)}
                          className="bg-slate-700 hover:bg-slate-600 text-amber-300 hover:text-amber-200 text-xs px-2.5 py-1.5 rounded transition-all"
                          title="Editar"
                        >
                          ✏️
                        </button>
                        <button
                          onClick={() => handleEliminar(cli.id, cli.razon_social)}
                          className="bg-slate-700 hover:bg-slate-600 text-red-400 hover:text-red-300 text-xs px-2.5 py-1.5 rounded transition-all"
                          title="Eliminar"
                        >
                          🗑️
                        </button>
                      </div>
                    </CanDo>
                  </td>
                </tr>
              ))}
              {clientes.length === 0 && (
                <tr>
                  <td colSpan={6} className="p-6 text-center text-slate-500">
                    No hay clientes registrados aún.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal para Crear/Editar Cliente */}
      {modalAbierto && (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4">
          <div className="bg-slate-800 border border-slate-700 w-full max-w-2xl rounded-lg p-6 shadow-xl space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center mb-2">
              <h3 className="text-lg font-bold text-blue-400">
                {clienteEditando ? 'Editar Cliente' : 'Registrar Nuevo Cliente'}
              </h3>
              <button onClick={() => setModalAbierto(false)} className="text-slate-400 hover:text-white text-lg font-bold">&times;</button>
            </div>

            {mensaje && (
              <div className={`p-3 rounded text-sm ${mensaje.tipo === 'exito' ? 'bg-green-900/50 text-green-300 border border-green-700' : 'bg-red-900/50 text-red-300 border border-red-700'}`}>
                {mensaje.texto}
              </div>
            )}

            <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-4">
              
              {/* Razón Social */}
              <div className="md:col-span-2">
                <label className="block text-xs text-slate-400 mb-1">Razón Social o Nombre <span className="text-red-400">*</span></label>
                <input
                  type="text"
                  required
                  className="w-full bg-slate-900 border border-slate-700 rounded p-2 text-white text-sm focus:outline-none focus:border-blue-500"
                  value={formData.razon_social}
                  onChange={(e) => setFormData({ ...formData, razon_social: e.target.value })}
                />
              </div>

              {/* NIT / Cédula */}
              <div>
                <label className="block text-xs text-slate-400 mb-1">NIT / Cédula <span className="text-red-400">*</span></label>
                <input
                  type="text"
                  required
                  className="w-full bg-slate-900 border border-slate-700 rounded p-2 text-white text-sm focus:outline-none focus:border-blue-500"
                  value={formData.nit_cedula}
                  onChange={(e) => setFormData({ ...formData, nit_cedula: e.target.value })}
                />
              </div>

              {/* Estado */}
              <div>
                <label className="block text-xs text-slate-400 mb-1">Estado</label>
                <select
                  className="w-full bg-slate-900 border border-slate-700 rounded p-2 text-white text-sm focus:outline-none focus:border-blue-500"
                  value={formData.estado}
                  onChange={(e) => setFormData({ ...formData, estado: e.target.value })}
                >
                  <option value="PROSPECTO">Prospecto (En negociación)</option>
                  <option value="CLIENTE">Cliente Activo</option>
                  <option value="INACTIVO">Inactivo</option>
                </select>
              </div>

              {/* Nombre de Contacto */}
              <div>
                <label className="block text-xs text-slate-400 mb-1">Nombre del Contacto</label>
                <input
                  type="text"
                  className="w-full bg-slate-900 border border-slate-700 rounded p-2 text-white text-sm focus:outline-none focus:border-blue-500"
                  value={formData.contacto_nombre}
                  onChange={(e) => setFormData({ ...formData, contacto_nombre: e.target.value })}
                />
              </div>

              {/* Teléfono */}
              <div>
                <label className="block text-xs text-slate-400 mb-1">Teléfono</label>
                <input
                  type="text"
                  className="w-full bg-slate-900 border border-slate-700 rounded p-2 text-white text-sm focus:outline-none focus:border-blue-500"
                  value={formData.telefono}
                  onChange={(e) => setFormData({ ...formData, telefono: e.target.value })}
                />
              </div>

              {/* Correo */}
              <div className="md:col-span-2">
                <label className="block text-xs text-slate-400 mb-1">Correo Electrónico</label>
                <input
                  type="email"
                  className="w-full bg-slate-900 border border-slate-700 rounded p-2 text-white text-sm focus:outline-none focus:border-blue-500"
                  value={formData.correo}
                  onChange={(e) => setFormData({ ...formData, correo: e.target.value })}
                />
              </div>

              {/* Dirección */}
              <div className="md:col-span-2">
                <label className="block text-xs text-slate-400 mb-1">Dirección Física</label>
                <input
                  type="text"
                  className="w-full bg-slate-900 border border-slate-700 rounded p-2 text-white text-sm focus:outline-none focus:border-blue-500"
                  value={formData.direccion}
                  onChange={(e) => setFormData({ ...formData, direccion: e.target.value })}
                />
              </div>

              {/* Botones */}
              <div className="md:col-span-2 flex justify-end space-x-2 pt-4 mt-2 border-t border-slate-700">
                <button
                  type="button"
                  onClick={() => setModalAbierto(false)}
                  className="bg-slate-700 hover:bg-slate-600 text-white px-4 py-2 rounded text-sm transition-all"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="bg-blue-600 hover:bg-blue-500 text-white px-5 py-2 rounded text-sm font-medium transition-all"
                >
                  {clienteEditando ? 'Guardar Cambios' : 'Registrar Cliente'}
                </button>
              </div>

            </form>
          </div>
        </div>
      )}
    </div>
  );
}