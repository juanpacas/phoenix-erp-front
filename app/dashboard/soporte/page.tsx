'use client';

import { useState, useEffect, useCallback } from 'react';

interface Ticket {
  id: number;
  titulo: string;
  descripcion: string;
  prioridad: string;
  estado: string;
  usuario_nombre: string;
  creado_en: string;
}

export default function SoportePage() {
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [modalAbierto, setModalAbierto] = useState(false);
  const [titulo, setTitulo] = useState('');
  const [descripcion, setDescripcion] = useState('');
  const [prioridad, setPrioridad] = useState('Media');
  const [error, setError] = useState<string | null>(null);

  // Estado para forzar recarga de tickets
  const [reloadSignal, setReloadSignal] = useState(0);

  const refrescarTickets = () => setReloadSignal((prev) => prev + 1);

  useEffect(() => {
    let cancelado = false;

    const fetchTickets = async () => {
      const token = localStorage.getItem('token');
      try {
        const res = await fetch('http://localhost:4000/api/soporte', {
          headers: { Authorization: `Bearer ${token}` }
        });
        if (res.ok) {
          const data = await res.json();
          if (!cancelado) setTickets(data);
        }
      } catch (err) {
        console.error('Error cargando tickets:', err);
      }
    };

    fetchTickets();

    return () => {
      cancelado = true; // Previene actualizaciones si el componente se desmonta
    };
  }, [reloadSignal]);

  const handleCrearTicket = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const token = localStorage.getItem('token');

    try {
      const res = await fetch('http://localhost:4000/api/soporte', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ titulo, descripcion, prioridad })
      });

      if (!res.ok) {
        const errData = await res.json();
        throw new Error(errData.error || 'Error al crear ticket');
      }

      setTitulo('');
      setDescripcion('');
      setModalAbierto(false);
      refrescarTickets();
    } catch (err: unknown) {
  if (err instanceof Error) {
    setError(err.message);
  } else {
    setError('Ocurrió un error inesperado');
  }
}
  };

  const cambiarEstado = async (id: number, nuevoEstado: string) => {
    const token = localStorage.getItem('token');
    try {
      await fetch(`http://localhost:4000/api/soporte/${id}/estado`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ estado: nuevoEstado })
      });
      refrescarTickets();
    } catch (err) {
      console.error('Error al cambiar estado:', err);
    }
  };

  return (
    <div className="p-6 space-y-6 text-white">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-blue-400">Módulo de Soporte Técnico</h1>
          <p className="text-sm text-slate-400">Gestiona las solicitudes de incidentes y requerimientos.</p>
        </div>
        <button
          onClick={() => setModalAbierto(true)}
          className="bg-blue-600 hover:bg-blue-500 text-white font-medium px-4 py-2 rounded text-sm transition-all"
        >
          + Nuevo Ticket
        </button>
      </div>

      {/* Tabla de Tickets */}
      <div className="bg-slate-800 p-6 rounded-lg border border-slate-700 shadow-md">
        <table className="w-full text-left text-sm text-slate-300">
          <thead className="bg-slate-900/50 text-slate-400 uppercase text-xs">
            <tr>
              <th className="p-3">ID</th>
              <th className="p-3">Título</th>
              <th className="p-3">Solicitante</th>
              <th className="p-3">Prioridad</th>
              <th className="p-3">Estado</th>
              <th className="p-3">Acciones</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-700">
            {tickets.map((t) => (
              <tr key={t.id} className="hover:bg-slate-700/50">
                <td className="p-3">#{t.id}</td>
                <td className="p-3 font-medium text-white">{t.titulo}</td>
                <td className="p-3">{t.usuario_nombre}</td>
                <td className="p-3">
                  <span className={`px-2 py-1 rounded text-xs font-semibold ${
                    t.prioridad === 'Critica' ? 'bg-red-500/20 text-red-400' :
                    t.prioridad === 'Alta' ? 'bg-orange-500/20 text-orange-400' :
                    'bg-blue-500/20 text-blue-400'
                  }`}>
                    {t.prioridad}
                  </span>
                </td>
                <td className="p-3">
                  <span className={`px-2 py-1 rounded text-xs font-semibold ${
                    t.estado === 'Resuelto' ? 'bg-emerald-500/20 text-emerald-400' :
                    t.estado === 'En Proceso' ? 'bg-amber-500/20 text-amber-400' :
                    'bg-slate-600 text-slate-300'
                  }`}>
                    {t.estado}
                  </span>
                </td>
                <td className="p-3">
                  <select
                    value={t.estado}
                    onChange={(e) => cambiarEstado(t.id, e.target.value)}
                    className="bg-slate-900 border border-slate-600 rounded px-2 py-1 text-xs text-white"
                  >
                    <option value="Pendiente">Pendiente</option>
                    <option value="En Proceso">En Proceso</option>
                    <option value="Resuelto">Resuelto</option>
                  </select>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Modal Crear Ticket */}
      {modalAbierto && (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4">
          <div className="bg-slate-900 border border-slate-700 rounded-lg p-6 w-full max-w-md space-y-4">
            <h2 className="text-xl font-bold text-blue-400">Crear Ticket de Soporte</h2>
            {error && <p className="text-red-400 text-sm">{error}</p>}
            <form onSubmit={handleCrearTicket} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-slate-400">Título / Asunto</label>
                <input
                  type="text"
                  required
                  value={titulo}
                  onChange={(e) => setTitulo(e.target.value)}
                  className="w-full bg-slate-800 border border-slate-700 rounded p-2 text-sm text-white mt-1"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-400">Prioridad</label>
                <select
                  value={prioridad}
                  onChange={(e) => setPrioridad(e.target.value)}
                  className="w-full bg-slate-800 border border-slate-700 rounded p-2 text-sm text-white mt-1"
                >
                  <option value="Baja">Baja</option>
                  <option value="Media">Media</option>
                  <option value="Alta">Alta</option>
                  <option value="Critica">Crítica</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-400">Descripción detallada</label>
                <textarea
                  required
                  rows={3}
                  value={descripcion}
                  onChange={(e) => setDescripcion(e.target.value)}
                  className="w-full bg-slate-800 border border-slate-700 rounded p-2 text-sm text-white mt-1"
                />
              </div>
              <div className="flex justify-end space-x-2 pt-2">
                <button
                  type="button"
                  onClick={() => setModalAbierto(false)}
                  className="px-4 py-2 bg-slate-700 hover:bg-slate-600 rounded text-sm text-white"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-blue-600 hover:bg-blue-500 rounded text-sm text-white font-medium"
                >
                  Guardar
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}