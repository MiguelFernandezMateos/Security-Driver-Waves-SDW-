import { useNavigate } from 'react-router-dom';
import { LogOut, Activity, Bell } from 'lucide-react';
import logoSdw from '../assets/SWD-logo.png';

/**
 * Navbar — Barra de navegación principal del panel SDW
 *
 * Props:
 *  - userName: string  (nombre del usuario autenticado)
 *  - lastUpdate: Date  (timestamp de la última actualización de datos)
 */
const Navbar = ({ userName, lastUpdate }) => {
  const navigate = useNavigate();

  const handleLogout = () => {
    localStorage.removeItem('sdw_token');
    localStorage.removeItem('sdw_user');
    navigate('/login', { replace: true });
  };

  const formattedTime = lastUpdate
    ? lastUpdate.toLocaleTimeString('es-ES', {
        hour:   '2-digit',
        minute: '2-digit',
        second: '2-digit',
      })
    : null;

  return (
    <header className="bg-blue-900 text-white shadow-lg sticky top-0 z-50">
      <div className="max-w-screen-2xl mx-auto px-6 h-16 flex items-center justify-between gap-4">

        {/* ─── Lado izquierdo: Logo + nombre plataforma ─────────────────────── */}
        <div className="flex items-center gap-3 flex-shrink-0">
          <img
            src={logoSdw}
            alt="Logo SDW"
            className="h-9 w-auto object-contain"
          />
          <div className="hidden sm:block">
            <p className="text-xs font-semibold tracking-widest text-blue-200 uppercase leading-none">
              Security · Driver · Waves
            </p>
            <p className="text-[10px] text-blue-300 tracking-wider mt-0.5">
              Monitorización Carretera A-5
            </p>
          </div>
        </div>

        {/* ─── Centro: Indicador en vivo ────────────────────────────────────── */}
        <div className="hidden md:flex items-center gap-2 bg-blue-800/60 rounded-full px-4 py-1.5">
          <span className="relative flex h-2 w-2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75" />
            <span className="relative inline-flex rounded-full h-2 w-2 bg-green-400" />
          </span>
          <Activity size={13} className="text-green-300" />
          <span className="text-xs font-medium text-blue-100">
            Sistema Operativo
          </span>
          {formattedTime && (
            <span className="text-xs text-blue-300 ml-1 font-mono">
              · Última actualización: {formattedTime}
            </span>
          )}
        </div>

        {/* ─── Lado derecho: usuario + cerrar sesión ────────────────────────── */}
        <div className="flex items-center gap-3">
          <button
            id="navbar-notifications-btn"
            className="p-2 rounded-lg hover:bg-blue-800 transition-colors"
            title="Notificaciones"
          >
            <Bell size={18} className="text-blue-200" />
          </button>

          <div className="hidden sm:flex flex-col items-end leading-tight">
            <span className="text-sm font-semibold text-white">
              {userName || 'Usuario'}
            </span>
            <span className="text-[11px] text-blue-300">
              Administrador de Tráfico
            </span>
          </div>

          {/* Avatar inicial */}
          <div className="w-8 h-8 rounded-full bg-blue-700 border-2 border-blue-500 flex items-center justify-center flex-shrink-0">
            <span className="text-xs font-bold text-white uppercase">
              {userName ? userName.charAt(0) : 'A'}
            </span>
          </div>

          <button
            id="navbar-logout-btn"
            onClick={handleLogout}
            className="flex items-center gap-1.5 text-sm text-blue-200 hover:text-white
                       hover:bg-blue-800 px-3 py-1.5 rounded-lg transition-colors duration-150"
            title="Cerrar sesión"
          >
            <LogOut size={15} />
            <span className="hidden sm:inline font-medium">Salir</span>
          </button>
        </div>
      </div>
    </header>
  );
};

export default Navbar;
