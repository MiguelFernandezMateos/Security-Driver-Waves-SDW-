import { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  ArrowLeft, RefreshCw, AlertCircle,
  Car, Gauge, AlertTriangle, Thermometer, Map,
} from 'lucide-react';
import Navbar from '../components/Navbar';
import MapView from '../components/MapView';
import TrafficStatsCard from '../components/TrafficStatsCard';
import WeatherCard from '../components/WeatherCard';
import IncidentList from '../components/IncidentList';
import { roadsService, sessionsService } from '../services/api';

// ─── Constantes ───────────────────────────────────────────────────────────────
const REFRESH_INTERVAL_MS = 5 * 60 * 1000;



// ─── Componente principal ─────────────────────────────────────────────────────
const RoadDashboard = () => {
  const { id: roadId } = useParams();
  const navigate = useNavigate();

  const [road, setRoad] = useState(null);
  const [session, setSession] = useState(null);
  const [lastUpdate, setLastUpdate] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');

  const storedUser = JSON.parse(localStorage.getItem('sdw_user') || '{}');
  const userName = storedUser?.name || storedUser?.email || 'Administrador';

  // ── Carga de datos reales desde el backend ─────────────────────────────────
  const loadData = useCallback(async () => {
    try {
      // 1. Obtener carretera por ID desde la lista
      const { data: roadsData } = await roadsService.getRoads();
      const list = Array.isArray(roadsData) ? roadsData : roadsData.roads || [];
      const found = list.find((r) => r._id === roadId);
      if (!found) { setError('Carretera no encontrada.'); setLoading(false); return; }
      setRoad(found);

      // 2. Crear sesión (reporte fusionado: tráfico + clima + incidentes)
      const { data: sessionData } = await sessionsService.createSession(roadId);
      setSession(sessionData);

      // 3. (Gráfico eliminado según los requisitos)

      setLastUpdate(new Date());
      setError('');
    } catch (err) {
      console.error('[RoadDashboard] loadData error:', err);
      setError('No se pudo cargar el panel. Verifica la conexión con el backend.');
    } finally {
      setLoading(false);
    }
  }, [roadId]);

  // ── Inicialización + refresco automático ────────────────────────────────────
  useEffect(() => {
    loadData();
    const interval = setInterval(loadData, REFRESH_INTERVAL_MS);
    return () => clearInterval(interval);
  }, [loadData]);

  // ── Refresco manual ─────────────────────────────────────────────────────────
  const handleRefresh = async () => {
    if (refreshing) return;
    setRefreshing(true);
    await loadData();
    setRefreshing(false);
  };

  // ── Desestructurar datos ────────────────────────────────────────────────────
  const weather = session?.weather || {};
  const incidents = session?.incidents || [];
  const carVolume = session?.carVolume;
  const avgSpeed = session?.avgSpeed;

  // Coordenadas del mapa: usa las de la carretera o fallback a Madrid
  const mapCenter = {
    lat: road?.coordinates?.lat ?? road?.lat ?? 40.4168,
    lng: road?.coordinates?.lng ?? road?.lng ?? -3.7038,
  };

  const mapMarkers = road ? [{
    id: road._id,
    position: mapCenter,
    title: road.name,
    subtitle: road.fullName,
  }] : [];

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">

      {/* ── Navbar ───────────────────────────────────────────────────────────── */}
      <Navbar userName={userName} lastUpdate={lastUpdate} />

      {/* ── Contenido ─────────────────────────────────────────────────────────── */}
      <main className="flex-1 max-w-screen-2xl mx-auto w-full px-6 py-6">

        {/* ─── Cabecera ────────────────────────────────────────────────────────── */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-6">
          <div className="flex items-center gap-3">
            <button
              onClick={() => navigate('/home')}
              className="flex items-center gap-1.5 text-sm text-gray-500 hover:text-blue-900
                         hover:bg-white border border-transparent hover:border-gray-200
                         px-3 py-2 rounded-lg transition-all"
            >
              <ArrowLeft size={15} />
              <span className="hidden sm:inline">Todas las carreteras</span>
            </button>
            <div className="h-5 w-px bg-gray-300" />
            <div className="flex items-center gap-2">
              <Map size={18} className="text-blue-900" />
              <div>
                <h1 className="text-xl font-bold text-gray-900 leading-none">
                  {road?.fullName || road?.name || 'Cargando...'}
                </h1>
                {road?.description && (
                  <p className="text-xs text-gray-500 mt-0.5">{road.description}</p>
                )}
              </div>
              {road && (
                <span className="ml-2 bg-blue-900 text-white text-xs font-bold px-2.5 py-1 rounded-lg">
                  {road.name}
                </span>
              )}
            </div>
          </div>

          <button
            id="road-refresh-btn"
            onClick={handleRefresh}
            disabled={loading || refreshing}
            className="flex items-center gap-2 px-4 py-2 rounded-lg border border-gray-200
                       bg-white text-sm font-medium text-gray-700 shadow-sm
                       hover:bg-gray-50 hover:border-gray-300 transition-all
                       disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <RefreshCw size={14} className={`text-blue-900 ${refreshing ? 'animate-spin' : ''}`} />
            Actualizar
          </button>
        </div>

        {/* ─── Error global ─────────────────────────────────────────────────── */}
        {error && (
          <div className="flex items-start gap-2 bg-red-50 border border-red-200 text-red-700
                          px-4 py-3 rounded-xl mb-5 text-sm shadow-sm">
            <AlertCircle size={16} className="mt-0.5 flex-shrink-0" />
            <div>
              <p className="font-semibold">Error al cargar datos</p>
              <p className="text-red-600 text-xs mt-0.5">{error}</p>
            </div>
          </div>
        )}

        {/* ─── Franja de KPIs ──────────────────────────────────────────────── */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          <KpiCard
            icon={<Gauge size={20} className="text-blue-900" />}
            label="Velocidad Media"
            value={avgSpeed !== undefined ? `${Math.round(avgSpeed)} km/h` : '—'}
            color={
              avgSpeed === undefined ? 'gray' :
                avgSpeed >= 80 ? 'green' :
                  avgSpeed >= 40 ? 'yellow' : 'red'
            }
            loading={loading}
          />
          <KpiCard
            icon={<Car size={20} className="text-teal-600" />}
            label="Volumen / hora"
            value={carVolume !== undefined ? carVolume.toLocaleString('es-ES') : '—'}
            suffix="veh/h"
            color="teal"
            loading={loading}
          />
          <KpiCard
            icon={<AlertTriangle size={20} className="text-red-500" />}
            label="Incidencias"
            value={incidents.length}
            color={incidents.length === 0 ? 'green' : 'red'}
            loading={loading}
          />
          <KpiCard
            icon={<Thermometer size={20} className="text-orange-500" />}
            label="Temperatura"
            value={weather.temperature !== undefined ? `${Math.round(weather.temperature)} °C` : '—'}
            color="orange"
            loading={loading}
          />
        </div>

        {/* ─── Grid principal ───────────────────────────────────────────────── */}
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">

          {/* Columna izquierda (3/5) */}
          <div className="lg:col-span-3 flex flex-col gap-6">

            {/* Mapa de la carretera */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
              <div className="px-5 py-3 border-b border-gray-100 flex items-center gap-2">
                <Map size={15} className="text-blue-900" />
                <h2 className="text-sm font-bold text-gray-700 uppercase tracking-wider">
                  Localización — {road?.name || ''}
                </h2>
              </div>
              <MapView
                center={mapCenter}
                zoom={12}
                markers={mapMarkers}
                className="w-full h-64 z-0 relative"
              />
            </div>

            {/* Lista detallada de incidencias */}
            <IncidentList
              incidents={incidents}
              loading={loading}
            />
          </div>

          {/* Columna derecha (2/5) */}
          <div className="lg:col-span-2 flex flex-col gap-5">
            <WeatherCard
              description={weather.description}
              conditionCode={weather.conditionCode ?? weather.id}
              temperature={weather.temperature ?? weather.temp}
              feelsLike={weather.feelsLike ?? weather.feels_like}
              humidity={weather.humidity}
              windSpeed={weather.windSpeed ?? weather.wind_speed}
              visibility={weather.visibility}
              cityName={weather.cityName ?? weather.name ?? road?.name}
              loading={loading}
            />
            <TrafficStatsCard
              roadName={road?.name || ''}
              carVolume={carVolume}
              avgSpeed={avgSpeed}
              incidents={incidents}
              loading={loading}
            />
          </div>
        </div>
      </main>

      {/* ── Footer ────────────────────────────────────────────────────────────── */}
      <footer className="bg-white border-t border-gray-200 py-3 px-6 mt-4">
        <p className="text-xs text-center text-gray-400">
          SDW — Security · Driver · Waves &nbsp;|&nbsp; {road?.fullName || 'Carretera'} &nbsp;|&nbsp;
          TomTom Traffic &amp; OpenWeatherMap
        </p>
      </footer>
    </div>
  );
};

// ─── KPI Card ─────────────────────────────────────────────────────────────────
const colorMap = {
  green: { bg: 'bg-green-50', border: 'border-green-100', text: 'text-green-700' },
  yellow: { bg: 'bg-yellow-50', border: 'border-yellow-100', text: 'text-yellow-700' },
  red: { bg: 'bg-red-50', border: 'border-red-100', text: 'text-red-700' },
  teal: { bg: 'bg-teal-50', border: 'border-teal-100', text: 'text-teal-700' },
  orange: { bg: 'bg-orange-50', border: 'border-orange-100', text: 'text-orange-700' },
  gray: { bg: 'bg-gray-50', border: 'border-gray-200', text: 'text-gray-500' },
};

const KpiCard = ({ icon, label, value, suffix, color = 'gray', loading }) => {
  const c = colorMap[color] || colorMap.gray;
  if (loading) {
    return <div className="bg-white rounded-xl border border-gray-200 p-4 h-24 animate-pulse" />;
  }
  return (
    <div className={`${c.bg} border ${c.border} rounded-xl p-4`}>
      <div className="flex items-center gap-2 mb-2">
        {icon}
        <span className="text-xs font-semibold text-gray-500 uppercase tracking-wider">{label}</span>
      </div>
      <p className={`text-2xl font-bold tabular-nums ${c.text} leading-none`}>
        {value}
      </p>
      {suffix && <p className="text-xs text-gray-400 mt-1">{suffix}</p>}
    </div>
  );
};

export default RoadDashboard;
