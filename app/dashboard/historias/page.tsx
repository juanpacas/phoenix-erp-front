'use client';

import { useState, useEffect } from 'react';

interface Historia {
  id: number;
  empleado_nombre: string;
  cargo_area: string;
  proceso_actual: string;
  historia_usuario: string;
  dolor_principal: string;
  propuesta_mejora: string;
  prioridad: string;
  estado: string;
  fecha_entrevista: string;
}

interface LogEntry {
  id: number;
  usuario_nombre: string;
  estado_anterior: string;
  estado_nuevo: string;
  prioridad_anterior: string;
  prioridad_nueva: string;
  observacion: string;
  creado_en: string;
}

export default function HistoriasUsuarioPage() {
  const [historias, setHistorias] = useState<Historia[]>([]);
  const [modalAbierto, setModalAbierto] = useState(false);
  const [reloadSignal, setReloadSignal] = useState(0);

  // Modal de Trazabilidad / Log
  const [modalLogAbierto, setModalLogAbierto] = useState(false);
  const [logs, setLogs] = useState<LogEntry[]>([]);
  const [historiaSeleccionada, setHistoriaSeleccionada] = useState<Historia | null>(null);

  // 🔴 ESTADOS PARA EL MODAL DE CONFIRMACIÓN DE CAMBIO DE ESTADO
  const [modalConfirmacionAbierto, setModalConfirmacionAbierto] = useState(false);
  const [cambioPendiente, setCambioPendiente] = useState<{
    historia: Historia;
    nuevoEstado: string;
  } | null>(null);
  const [observacionCambio, setObservacionCambio] = useState('');

  const [form, setForm] = useState({
    empleado_nombre: '',
    cargo_area: '',
    proceso_actual: '',
    historia_usuario: '',
    dolor_principal: '',
    propuesta_mejora: '',
    prioridad: 'Media'
  });

  const refrescar = () => setReloadSignal((prev) => prev + 1);

  useEffect(() => {
    let cancelado = false;
    const fetchHistorias = async () => {
      const token = localStorage.getItem('token');
      try {
        const res = await fetch('http://localhost:4000/api/historias', {
          headers: { Authorization: `Bearer ${token}` }
        });
        if (res.ok) {
          const data = await res.json();
          if (!cancelado) setHistorias(data);
        }
      } catch (err) {
        console.error('Error cargando historias:', err);
      }
    };

    fetchHistorias();
    return () => { cancelado = true; };
  }, [reloadSignal]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const token = localStorage.getItem('token');

    try {
      const res = await fetch('http://localhost:4000/api/historias', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(form)
      });

      if (res.ok) {
        setForm({
          empleado_nombre: '',
          cargo_area: '',
          proceso_actual: '',
          historia_usuario: '',
          dolor_principal: '',
          propuesta_mejora: '',
          prioridad: 'Media'
        });
        setModalAbierto(false);
        refrescar();
      }
    } catch (err) {
      console.error(err);
    }
  };

  // 1. Cuando cambian el select, NO guardamos directo: abrimos el modal
  const solicitarCambioEstado = (historia: Historia, nuevoEstado: string) => {
    if (historia.estado === nuevoEstado) return; // Si seleccionó el mismo, no hace nada

    setCambioPendiente({ historia, nuevoEstado });
    setObservacionCambio('');
    setModalConfirmacionAbierto(true);
  };

  // 2. Ejecuta la petición solo cuando presiona "Confirmar" en el modal
  const confirmarCambioEstado = async () => {
    if (!cambioPendiente) return;

    const token = localStorage.getItem('token');
    try {
      const res = await fetch(`http://localhost:4000/api/historias/${cambioPendiente.historia.id}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          estado: cambioPendiente.nuevoEstado,
          observacion: observacionCambio.trim() || 'Cambio de estado verificado'
        })
      });

      if (res.ok) {
        setModalConfirmacionAbierto(false);
        setCambioPendiente(null);
        refrescar();
      }
    } catch (err) {
      console.error('Error actualizando estado:', err);
    }
  };

  const verHistorial = async (historia: Historia) => {
    setHistoriaSeleccionada(historia);
    const token = localStorage.getItem('token');
    try {
      const res = await fetch(`http://localhost:4000/api/historias/${historia.id}/log`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setLogs(data);
        setModalLogAbierto(true);
      }
    } catch (err) {
      console.error('Error al cargar trazabilidad:', err);
    }
  };

  return (
    <div className="p-6 space-y-6 text-white">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-blue-400">Levantamiento de Historias de Usuario</h1>
          <p className="text-sm text-slate-400">Requerimientos internos y procesos con trazabilidad de cambios.</p>
        </div>
        <button
          onClick={() => setModalAbierto(true)}
          className="bg-blue-600 hover:bg-blue-500 text-white font-medium px-4 py-2 rounded text-sm transition-all"
        >
          + Nueva Historia
        </button>
      </div>

      {/* Tarjetas de Historias */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {historias.map((h) => (
          <div key={h.id} className="bg-slate-800 border border-slate-700 p-5 rounded-lg space-y-3 shadow-md">
            <div className="flex justify-between items-start">
              <div>
                <h3 className="font-bold text-lg text-white">{h.empleado_nombre}</h3>
                <span className="text-xs text-blue-400 font-medium">{h.cargo_area}</span>
              </div>
              
              {/* Select con Interceptación */}
              <select
                value={h.estado}
                onChange={(e) => solicitarCambioEstado(h, e.target.value)}
                className="bg-slate-900 border border-slate-700 rounded px-2 py-1 text-xs text-slate-300 font-semibold cursor-pointer"
              >
                <option value="En Levantamiento">En Levantamiento</option>
                <option value="En Análisis">En Análisis</option>
                <option value="En Desarrollo">En Desarrollo</option>
                <option value="Implementado">Implementado</option>
                <option value="Descartado">Descartado</option>
              </select>
            </div>

            <div className="bg-slate-900/60 p-3 rounded text-sm space-y-2 border border-slate-700/50">
              <p><strong className="text-slate-400">Proceso:</strong> {h.proceso_actual}</p>
              <p><strong className="text-amber-400">Dolor:</strong> {h.dolor_principal}</p>
              <p><strong className="text-blue-300">Historia:</strong> {h.historia_usuario}</p>
            </div>

            <div className="flex justify-between items-center text-xs text-slate-400 pt-1">
              <span>Prioridad: <strong className="text-white">{h.prioridad}</strong></span>
              <button
                onClick={() => verHistorial(h)}
                className="text-blue-400 hover:underline flex items-center gap-1 font-medium"
              >
                📜 Ver Trazabilidad / Log
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* 🔴 MODAL DE CONFIRMACIÓN DE CAMBIO DE ESTADO */}
      {modalConfirmacionAbierto && cambioPendiente && (
        <div className="fixed inset-0 bg-black/75 flex items-center justify-center z-50 p-4">
          <div className="bg-slate-900 border border-slate-700 rounded-lg p-6 w-full max-w-md space-y-4 shadow-xl">
            <h2 className="text-lg font-bold text-amber-400">⚠️ Confirmar Cambio de Estado</h2>
            
            <p className="text-sm text-slate-300">
              ¿Estás seguro de cambiar el estado de la historia de{' '}
              <strong className="text-white">{cambioPendiente.historia.empleado_nombre}</strong>?
            </p>

            <div className="bg-slate-800 p-3 rounded border border-slate-700 text-xs space-y-1">
              <p className="text-slate-400">
                Estado actual: <span className="text-red-400 font-semibold">{cambioPendiente.historia.estado}</span>
              </p>
              <p className="text-slate-400">
                Nuevo estado: <span className="text-emerald-400 font-semibold">{cambioPendiente.nuevoEstado}</span>
              </p>
            </div>

            <div>
              <label className="block text-xs text-slate-400 mb-1">Motivo / Observación (Opcional):</label>
              <textarea
                rows={2}
                value={observacionCambio}
                onChange={(e) => setObservacionCambio(e.target.value)}
                placeholder="Ej. Aprobado en reunión semanal para iniciar desarrollo..."
                className="w-full bg-slate-800 border border-slate-700 rounded p-2 text-xs text-white"
              />
            </div>

            <div className="flex justify-end space-x-2 pt-2">
              <button
                onClick={() => {
                  setModalConfirmacionAbierto(false);
                  setCambioPendiente(null);
                }}
                className="px-4 py-2 bg-slate-700 hover:bg-slate-600 rounded text-slate-300 text-xs font-medium"
              >
                Cancelar
              </button>
              <button
                onClick={confirmarCambioEstado}
                className="px-4 py-2 bg-amber-600 hover:bg-amber-500 rounded text-white text-xs font-bold"
              >
                Sí, Cambiar Estado
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal Trazabilidad / Log */}
      {modalLogAbierto && historiaSeleccionada && (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4">
          <div className="bg-slate-900 border border-slate-700 rounded-lg p-6 w-full max-w-lg space-y-4 max-h-[85vh] overflow-y-auto">
            <div className="flex justify-between items-center border-b border-slate-800 pb-3">
              <div>
                <h2 className="text-lg font-bold text-blue-400">Historial de Cambios</h2>
                <p className="text-xs text-slate-400">Historia de: {historiaSeleccionada.empleado_nombre}</p>
              </div>
              <button
                onClick={() => setModalLogAbierto(false)}
                className="text-slate-400 hover:text-white font-bold text-lg"
              >
                ✕
              </button>
            </div>

            <div className="space-y-3 text-sm">
              {logs.map((log) => (
                <div key={log.id} className="bg-slate-800/80 border border-slate-700/60 p-3 rounded space-y-1">
                  <div className="flex justify-between items-center text-xs text-slate-400">
                    <span className="font-semibold text-blue-300">👤 {log.usuario_nombre}</span>
                    <span>⏰ {new Date(log.creado_en).toLocaleString()}</span>
                  </div>
                  {log.estado_nuevo && (
                    <p className="text-xs text-slate-300">
                      Estado: <span className="line-through text-slate-500">{log.estado_anterior || 'N/A'}</span> ➔ <strong className="text-emerald-400">{log.estado_nuevo}</strong>
                    </p>
                  )}
                  {log.observacion && (
                    <p className="text-xs text-slate-400 italic">{"\""}{log.observacion}{"\""}</p>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Modal Crear Historia */}
      {modalAbierto && (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4">
          <div className="bg-slate-900 border border-slate-700 rounded-lg p-6 w-full max-w-lg space-y-4">
            <h2 className="text-xl font-bold text-blue-400">Nueva Historia de Usuario</h2>
            <form onSubmit={handleSubmit} className="space-y-3 text-sm">
              <input
                type="text"
                required
                placeholder="Nombre del Empleado"
                value={form.empleado_nombre}
                onChange={(e) => setForm({ ...form, empleado_nombre: e.target.value })}
                className="w-full bg-slate-800 border border-slate-700 rounded p-2 text-white"
              />
              <input
                type="text"
                required
                placeholder="Cargo / Área"
                value={form.cargo_area}
                onChange={(e) => setForm({ ...form, cargo_area: e.target.value })}
                className="w-full bg-slate-800 border border-slate-700 rounded p-2 text-white"
              />
              <textarea
                required
                placeholder="Proceso actual..."
                value={form.proceso_actual}
                onChange={(e) => setForm({ ...form, proceso_actual: e.target.value })}
                className="w-full bg-slate-800 border border-slate-700 rounded p-2 text-white"
              />
              <textarea
                required
                placeholder="Dolor o problema principal..."
                value={form.dolor_principal}
                onChange={(e) => setForm({ ...form, dolor_principal: e.target.value })}
                className="w-full bg-slate-800 border border-slate-700 rounded p-2 text-white"
              />
              <textarea
                required
                placeholder="Como [rol], quiero [x] para [y]..."
                value={form.historia_usuario}
                onChange={(e) => setForm({ ...form, historia_usuario: e.target.value })}
                className="w-full bg-slate-800 border border-slate-700 rounded p-2 text-white"
              />
              <div className="flex justify-end space-x-2 pt-2">
                <button
                  type="button"
                  onClick={() => setModalAbierto(false)}
                  className="px-4 py-2 bg-slate-700 rounded"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-blue-600 rounded text-white"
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