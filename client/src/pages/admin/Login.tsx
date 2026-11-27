import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { authApi } from '../../services/api';
import { useSiteConfig } from '../../context/SiteConfigContext';
import { Lock, Mail, ArrowRight, ShieldCheck, Key } from 'lucide-react';

export const Login: React.FC = () => {
  const { login, isAuthenticated } = useAuth();
  const { config } = useSiteConfig();
  const navigate = useNavigate();

  const [email, setEmail] = useState('admin@horacioloria.com.ar');
  const [password, setPassword] = useState('admin123');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (isAuthenticated) {
    navigate('/admin');
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const data = await authApi.login(email, password);
      login(data.token, data.user);
      navigate('/admin');
    } catch (err: any) {
      console.error('Error al iniciar sesión:', err);
      setError(err.response?.data?.error || 'Email o contraseña incorrectos.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-alabaster flex flex-col justify-center items-center p-4">
      <div className="w-full max-w-md">
        {/* Encabezado Editorial */}
        <div className="text-center mb-8">
          <span className="font-serif text-3xl font-bold tracking-[0.14em] text-charcoal uppercase block">
            {config?.name || 'HORACIO LORIA'}
          </span>
          <span className="text-xs tracking-[0.28em] text-stone-secondary uppercase font-medium">
            Panel de Administración
          </span>
        </div>

        {/* Tarjeta de Login */}
        <div className="bg-surface p-8 sm:p-10 border border-stone-border shadow-card">
          <div className="flex items-center gap-2 pb-4 mb-6 border-b border-stone-border">
            <Lock className="w-4 h-4 text-bronze" strokeWidth={1.5} />
            <h2 className="text-xs uppercase tracking-[0.18em] font-semibold text-charcoal">
              Acceso Restringido
            </h2>
          </div>

          {error && (
            <div className="mb-6 p-3 bg-red-50 border border-red-200 text-red-700 text-xs">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <div>
              <label className="block text-[11px] uppercase tracking-[0.12em] text-stone-secondary font-medium mb-1.5">
                Correo Electrónico
              </label>
              <div className="relative">
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="admin@horacioloria.com.ar"
                  className="w-full bg-alabaster border border-stone-border text-xs text-charcoal p-3 pl-10 focus:outline-none focus:border-bronze"
                />
                <Mail className="w-4 h-4 text-stone-secondary absolute left-3 top-3.5" strokeWidth={1.5} />
              </div>
            </div>

            <div>
              <label className="block text-[11px] uppercase tracking-[0.12em] text-stone-secondary font-medium mb-1.5">
                Contraseña
              </label>
              <div className="relative">
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full bg-alabaster border border-stone-border text-xs text-charcoal p-3 pl-10 focus:outline-none focus:border-bronze"
                />
                <Key className="w-4 h-4 text-stone-secondary absolute left-3 top-3.5" strokeWidth={1.5} />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="mt-4 w-full bg-charcoal hover:bg-bronze text-white py-3.5 text-xs uppercase tracking-[0.18em] font-medium transition-colors flex items-center justify-center gap-2 disabled:opacity-50"
            >
              <span>{loading ? 'Verificando...' : 'Ingresar al Panel'}</span>
              <ArrowRight className="w-4 h-4" strokeWidth={1.5} />
            </button>
          </form>

          {/* Credenciales precargadas de prueba para comodidad del usuario */}
          <div className="mt-8 pt-6 border-t border-stone-border bg-stone-tag/60 p-3">
            <span className="text-[10px] uppercase tracking-[0.14em] font-semibold text-charcoal block mb-1">
              Credenciales de Administrador:
            </span>
            <p className="text-[11px] text-stone-secondary font-mono">
              Usuario: <strong>admin@horacioloria.com.ar</strong><br />
              Clave: <strong>admin123</strong>
            </p>
          </div>
        </div>

        <div className="text-center mt-6">
          <Link to="/" className="text-xs text-stone-secondary hover:text-charcoal transition-colors">
            ← Volver a la página principal
          </Link>
        </div>
      </div>
    </div>
  );
};
