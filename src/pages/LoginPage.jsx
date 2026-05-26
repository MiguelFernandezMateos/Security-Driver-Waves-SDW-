import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Shield, Mail, Lock, AlertCircle, Loader2 } from 'lucide-react';
import { authService } from '../services/api';
import logoSdw from '../assets/SWD-logo.png';

const LoginPage = () => {
  const [email, setEmail]       = useState('');
  const [password, setPassword] = useState('');
  const [error, setError]       = useState('');
  const [loading, setLoading]   = useState(false);
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');

    if (!email || !password) {
      setError('Por favor, rellena todos los campos.');
      return;
    }

    // ── Usuario de prueba hardcodeado (eliminar en producción) ──────────────
    if (email === 'admin' && password === 'admin') {
      localStorage.setItem('sdw_token', 'hardcoded-dev-token');
      localStorage.setItem('sdw_user',  JSON.stringify({ name: 'Administrador', email: 'admin' }));
      navigate('/dashboard', { replace: true });
      return;
    }
    // ────────────────────────────────────────────────────────────────────────

    setLoading(true);
    try {
      const { data } = await authService.login(email, password);
      const token = data.token || data.accessToken;
      const user  = data.user  || { email };
      localStorage.setItem('sdw_token', token);
      localStorage.setItem('sdw_user',  JSON.stringify(user));
      navigate('/dashboard', { replace: true });
    } catch (err) {
      const msg =
        err.response?.data?.message ||
        err.response?.data?.error   ||
        'Credenciales incorrectas. Inténtalo de nuevo.';
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-950 to-slate-900 flex items-center justify-center p-4">

      {/* Fondo decorativo: grid sutil */}
      <div className="absolute inset-0 opacity-5"
        style={{
          backgroundImage:
            'linear-gradient(#fff 1px,transparent 1px),linear-gradient(90deg,#fff 1px,transparent 1px)',
          backgroundSize: '48px 48px',
        }}
      />

      <div className="relative w-full max-w-md">

        {/* Tarjeta principal */}
        <div className="bg-white rounded-2xl shadow-2xl overflow-hidden">

          {/* Header azul corporativo */}
          <div className="bg-blue-900 px-8 py-8 flex flex-col items-center gap-3">
            <img
              src={logoSdw}
              alt="Logo SDW"
              className="h-16 w-auto object-contain"
            />
            <div className="text-center">
              <h1 className="text-white text-xl font-bold tracking-wide">
                Security · Driver · Waves
              </h1>
              <p className="text-blue-200 text-sm mt-1 tracking-widest uppercase">
                Sistema de Monitorización A-5
              </p>
            </div>
          </div>

          {/* Cuerpo del formulario */}
          <div className="px-8 py-8">
            <div className="flex items-center gap-2 mb-6">
              <Shield size={16} className="text-blue-900" />
              <p className="text-sm font-medium text-gray-500 uppercase tracking-wider">
                Acceso Restringido — Solo Personal Autorizado
              </p>
            </div>

            {/* Mensaje de error */}
            {error && (
              <div className="flex items-start gap-2 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-5 text-sm">
                <AlertCircle size={16} className="mt-0.5 flex-shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <form onSubmit={handleLogin} className="space-y-5">
              {/* Email */}
              <div>
                <label
                  htmlFor="email-input"
                  className="block text-sm font-semibold text-gray-700 mb-1.5"
                >
                  Correo Electrónico
                </label>
                <div className="relative">
                  <Mail
                    size={16}
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none"
                  />
                  <input
                    id="email-input"
                    type="text"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full pl-10 pr-4 py-2.5 border border-gray-300 rounded-lg text-sm
                               focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none
                               transition-all bg-gray-50 focus:bg-white"
                    placeholder="gerente@sdw.es"
                    autoComplete="email"
                    disabled={loading}
                  />
                </div>
              </div>

              {/* Contraseña */}
              <div>
                <label
                  htmlFor="password-input"
                  className="block text-sm font-semibold text-gray-700 mb-1.5"
                >
                  Contraseña
                </label>
                <div className="relative">
                  <Lock
                    size={16}
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none"
                  />
                  <input
                    id="password-input"
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full pl-10 pr-4 py-2.5 border border-gray-300 rounded-lg text-sm
                               focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none
                               transition-all bg-gray-50 focus:bg-white"
                    placeholder="••••••••"
                    autoComplete="current-password"
                    disabled={loading}
                  />
                </div>
              </div>

              {/* Botón de acceso */}
              <button
                id="login-btn"
                type="submit"
                disabled={loading}
                className="w-full bg-blue-900 hover:bg-blue-800 disabled:bg-blue-700
                           text-white font-semibold py-2.5 px-4 rounded-lg
                           transition-colors duration-200 flex items-center justify-center gap-2
                           mt-2 shadow-md shadow-blue-900/30"
              >
                {loading ? (
                  <>
                    <Loader2 size={16} className="animate-spin" />
                    Verificando...
                  </>
                ) : (
                  'Iniciar Sesión'
                )}
              </button>
            </form>
          </div>

          {/* Footer */}
          <div className="bg-gray-50 border-t border-gray-100 px-8 py-3 text-center">
            <p className="text-xs text-gray-400">
              © {new Date().getFullYear()} SDW — Uso interno. Acceso registrado y auditado.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;