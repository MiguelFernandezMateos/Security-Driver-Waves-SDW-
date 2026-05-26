import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import LoginPage      from './pages/LoginPage';
import HomePage       from './pages/HomePage';
import RoadDashboard  from './pages/RoadDashboard';

// ─── Guardia de Ruta Protegida ────────────────────────────────────────────────
const ProtectedRoute = ({ children }) => {
  const token = localStorage.getItem('sdw_token');
  return token ? children : <Navigate to="/login" replace />;
};

// ─── Guardia de Ruta Pública (redirige si ya hay sesión activa) ───────────────
const PublicRoute = ({ children }) => {
  const token = localStorage.getItem('sdw_token');
  return token ? <Navigate to="/home" replace /> : children;
};

function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* ── Raíz → /home ──────────────────────────────────────────────────── */}
        <Route path="/" element={<Navigate to="/home" replace />} />

        {/* ── Ruta pública: Login ───────────────────────────────────────────── */}
        <Route
          path="/login"
          element={
            <PublicRoute>
              <LoginPage />
            </PublicRoute>
          }
        />

        {/* ── Ruta protegida: Home (mapa + lista de carreteras) ─────────────── */}
        <Route
          path="/home"
          element={
            <ProtectedRoute>
              <HomePage />
            </ProtectedRoute>
          }
        />

        {/* ── Ruta protegida: Panel de carretera específica ─────────────────── */}
        <Route
          path="/road/:id"
          element={
            <ProtectedRoute>
              <RoadDashboard />
            </ProtectedRoute>
          }
        />

        {/* ── Compatibilidad retroactiva con /dashboard ─────────────────────── */}
        <Route path="/dashboard" element={<Navigate to="/home" replace />} />

        {/* ── Fallback ──────────────────────────────────────────────────────── */}
        <Route path="*" element={<Navigate to="/home" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;