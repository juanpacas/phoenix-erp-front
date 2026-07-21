'use client';
import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { useRouter } from 'next/navigation';

interface Usuario {
  id: number;
  nombre: string;
  rol: string;
  empresa: string;
}

interface AuthContextType {
  usuario: Usuario | null;
  token: string | null;
  loginSession: (token: string, usuario: Usuario) => void;
  logoutSession: () => void;
  loading: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [usuario, setUsuario] = useState<Usuario | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    const cargarSesion = () => {
      const storedToken = localStorage.getItem('phoenix_token');
      const storedUser = localStorage.getItem('phoenix_user');

      if (storedToken && storedUser) {
        try {
          setToken(storedToken);
          setUsuario(JSON.parse(storedUser));
        } catch (error) {
          console.error("Error al parsear el usuario del localStorage", error);
          localStorage.removeItem('phoenix_token');
          localStorage.removeItem('phoenix_user');
        }
      }
      setLoading(false);
    };

    cargarSesion();
  }, []);

  const loginSession = (newToken: string, nuevoUsuario: Usuario) => {
    setToken(newToken);
    setUsuario(nuevoUsuario);
    localStorage.setItem('phoenix_token', newToken);
    localStorage.setItem('phoenix_user', JSON.stringify(nuevoUsuario));
    router.push('/dashboard/soporte');
  };

  const logoutSession = () => {
    setToken(null);
    setUsuario(null);
    localStorage.removeItem('phoenix_token');
    localStorage.removeItem('phoenix_user');
    router.push('/login');
  };

  return (
    <AuthContext.Provider value={{ usuario, token, loginSession, logoutSession, loading }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth debe usarse dentro de un AuthProvider');
  return context;
};