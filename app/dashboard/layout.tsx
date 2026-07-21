'use client';

import { useAuth } from '@/context/AuthContext';
import { useRouter, usePathname } from 'next/navigation';
import { useEffect } from 'react';
import Link from 'next/link';

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const { usuario, logoutSession, loading } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (!loading && !usuario) {
      router.push('/login');
    }
  }, [usuario, loading, router]);

  if (loading || !usuario) {
    return (
      <div className="min-h-screen bg-slate-950 text-white flex items-center justify-center">
        Cargando aplicación...
      </div>
    );
  }

  // Definición de ítems del menú con sus roles permitidos
  const menuItems = [
    {
      label: '🏢 Empresas',
      path: '/dashboard/empresas',
      // Solo el súper admin puede administrar o ver las empresas
      roles: ['super_admin', 'admin']
    },
    {
      label: '👥 Usuarios',
      path: '/dashboard/usuarios',
      // Tanto el super_admin como el admin de la empresa pueden gestionar usuarios
      roles: ['super_admin', 'admin', 'admin_empresa']
    },
    {
      label: '🎧 Área de Soporte',
      path: '/dashboard/soporte',
      roles: ['super_admin', 'admin', 'admin_empresa', 'soporte', 'tecnico']
    },
    {
      label: '📜 Historias de Usuario',
      path: '/dashboard/historias',
      roles: ['super_admin', 'admin', 'admin_empresa', 'soporte', 'desarrollador']
    }
  ];

  // Helper para aplicar estilos según si la ruta está activa
  const getLinkClasses = (path: string) => {
    const isActive = pathname === path;
    return `block px-4 py-2 text-sm rounded-lg font-medium transition-colors ${
      isActive
        ? 'bg-sky-600/20 text-sky-400 border border-sky-500/30'
        : 'text-slate-400 hover:bg-slate-800 hover:text-slate-200'
    }`;
  };

  // Filtrar los elementos del menú según el rol actual del usuario
  const menuFiltrado = menuItems.filter((item) =>
    item.roles.includes(usuario.rol)
  );

  return (
    <div className="flex h-screen bg-slate-950 text-slate-100 overflow-hidden">
      {/* Sidebar */}
      <aside className="w-64 bg-slate-900 border-r border-slate-800 flex flex-col justify-between">
        <div className="p-6">
          <div className="mb-6">
            <h2 className="text-xl font-bold tracking-wider text-sky-400">PHOENIX ERP</h2>
            <span className="text-xs bg-slate-800 text-slate-400 px-2 py-0.5 rounded border border-slate-700 block mt-1 truncate">
              🏢 {usuario.empresa}
            </span>
          </div>

          <nav className="space-y-1.5">
            {/* Renderizado dinámico según roles */}
            {menuFiltrado.map((item) => (
              <Link key={item.path} href={item.path} className={getLinkClasses(item.path)}>
                {item.label}
              </Link>
            ))}

            <span className="block px-4 py-2 rounded-lg text-slate-500 cursor-not-allowed text-xs pt-3 font-semibold uppercase tracking-wider">
              Próximamente
            </span>

            <span className="block px-4 py-1.5 rounded-lg text-slate-500 cursor-not-allowed text-sm">
              💼 Sistema Comercial
            </span>
            <span className="block px-4 py-1.5 rounded-lg text-slate-500 cursor-not-allowed text-sm">
              🧾 Facturación y Cartera
            </span>
            <span className="block px-4 py-1.5 rounded-lg text-slate-500 cursor-not-allowed text-sm">
              ⚙️ Operaciones Técnicas
            </span>
          </nav>
        </div>

        {/* Perfil & Logout */}
        <div className="p-4 border-t border-slate-800 bg-slate-950/50">
          <div className="mb-3">
            <p className="text-sm font-semibold truncate text-slate-200">{usuario.nombre}</p>
            <p className="text-xs text-sky-500 font-medium capitalize">
              {usuario.rol ? usuario.rol.replace('_', ' ') : 'Usuario'}
            </p>
          </div>
          <button
            onClick={logoutSession}
            className="w-full text-left text-xs text-red-400 hover:text-red-300 transition-colors font-medium flex items-center gap-1.5"
          >
            🚪 Cerrar Sesión
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 overflow-y-auto p-8 bg-slate-950">
        {children}
      </main>
    </div>
  );
}