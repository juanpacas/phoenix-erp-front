'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation'; // ⚠️ Debe ser 'next/navigation', no 'next/router'
import { useAuth } from '@/context/AuthContext';

export default function LoginPage() {
  const router = useRouter(); // 👈 2. Inicializar router aquí
  const [correo, setCorreo] = useState('');
  const [contrasena, setContrasena] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const { loginSession } = useAuth();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);

    try {
      const res = await fetch('http://localhost:4000/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ correo, contrasena }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || 'Error al iniciar sesión');
      }

      loginSession(data.token, data.usuario);
      // ⚠️ Asegúrate de guardar ÚNICAMENTE la cadena del token
  localStorage.setItem('token', data.token); 
  
  // Si también guardas el usuario:
  localStorage.setItem('usuario', JSON.stringify(data.usuario));
  // 2. Definir redirección según el rol
  const rolId = Number(data.usuario.rol_id);

  switch (rolId) {
    case 1: // Coordinador Soporte
    case 7: // 👈 SuperAdmin
    router.push('/dashboard/empresas');
    break;
    case 5: // Operativo Mantenimiento
      router.push('/dashboard/soporte');
      break;

    case 2: // Comercial
      router.push('/dashboard/comercial');
      break;

    case 3: // Facturación
      router.push('/dashboard/facturacion');
      break;

    case 6: // Admin Empresa
      router.push('/dashboard/usuarios');
      break;

    default:
      router.push('/dashboard'); // Vista general por defecto
      break;
  }
    } catch (err: unknown) {
    if (err instanceof Error) {
      setError(err.message);
    } else {
      setError('Ocurrió un error inesperado');
    }
  } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-900 px-4">
      <div className="max-w-md w-full bg-slate-800 rounded-xl p-8 shadow-2xl border border-slate-700">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-white tracking-wide">PHOENIX <span className="text-sky-500">ERP</span></h1>
          <p className="text-slate-400 text-sm mt-2">Sistema de Gestión Multitenant Comercial y Operativo</p>
        </div>

        {error && (
          <div className="bg-red-500/10 border border-red-500 text-red-400 text-sm p-3 rounded-lg mb-6">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-1">Correo Electrónico</label>
            <input
              type="email"
              required
              value={correo}
              onChange={(e) => setCorreo(e.target.value)}
              className="w-full px-4 py-2.5 bg-slate-950 border border-slate-700 rounded-lg text-white focus:outline-none focus:border-sky-500 transition-colors"
              placeholder="ejemplo@empresa.com"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-300 mb-1">Contraseña</label>
            <input
              type="password"
              required
              value={contrasena}
              onChange={(e) => setContrasena(e.target.value)}
              className="w-full px-4 py-2.5 bg-slate-950 border border-slate-700 rounded-lg text-white focus:outline-none focus:border-sky-500 transition-colors"
              placeholder="••••••••"
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full py-3 px-4 bg-sky-600 hover:bg-sky-500 text-white font-medium rounded-lg shadow-lg hover:shadow-sky-600/20 transition-all disabled:opacity-50"
          >
            {submitting ? 'Autenticando...' : 'Ingresar al Sistema'}
          </button>
        </form>
      </div>
    </div>
  );
}