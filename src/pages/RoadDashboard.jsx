import { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid,
  Tooltip, Legend, ResponsiveContainer,
} from 'recharts';
import {
  ArrowLeft, RefreshCw, AlertCircle, Activity,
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
const isDevMode = () => localStorage.getItem('sdw_token') === 'hardcoded-dev-token';

// ─── Mock data (modo desarrollo) ──────────────────────────────────────────────
const MOCK_ROADS_MAP = {
  'mock-road-1': {
    _id: 'mock-road-1', name: 'A-5', fullName: 'Madrid – Badajoz',
    description: 'Autovía del Suroeste',
    coordinates: { lat: 40.3515, lng: -3.8806 },
  },
  'mock-road-2': {
    _id: 'mock-road-2', name: 'A-6', fullName: 'Madrid – La Coruña',
    description: 'Autovía del Noroeste',
    coordinates: { lat: 40.4897, lng: -3.8026 },
  },
  'mock-road-3': {
    _id: 'mock-road-3', name: 'A-1', fullName: 'Madrid – Burgos',
    description: 'Autovía del Norte',
    coordinates: { lat: 40.5204, lng: -3.6354 },
  },
  'mock-road-4': {
    _id: 'mock-road-4', name: 'A-3', fullName: 'Madrid – Valencia',
    description: 'Autovía del Este',
    coordinates: { lat: 40.3754, lng: -3.5274 },
  },
};

const MOCK_SESSION = {
  carVolume: 1842,
  avgSpeed:  97,
  weather: {
    description: 'cielo despejado', conditionCode: 800,
    temperature: 22, feelsLike: 21, humidity: 48,
    windSpeed: 14, visibility: 10000, cityName: 'Madrid',
  },
  incidents: [
    { _id: 'inc-001', type: 'accident',      description: 'Colisión entre dos vehículos en el km 18. Carril derecho cortado.', location: 'Km 18 dir. Badajoz', delay: 12, roadName: 'A-5' },
    { _id: 'inc-002', type: 'construction',  description: 'Obras de mantenimiento de pavimento. Reducción a un carril.',        location: 'Km 34 – 36',         delay: 5,  roadName: 'A-5' },
  ],
};

// ─── Genera datos históricos de velocidad/volumen (últimas 12 horas) ──────────
const generateSpeedHistory = (baseSpeed = 80) => {
  const now = new Date();
  return Array.from({ length: 12 }, (_, i) => {
    const h = new Date(now.getTime() - (11 - i) * 3_600_000).getHours();
    const isRush = (h >= 7 && h <= 9) || (h >= 17 && h <= 20);
    const noise  = Math.round(Math.random() * 12 - 6);
    const speed  = Math.max(20, Math.min(130, baseSpeed + (isRush ? -22 : 8) + noise));
    const volume = Math.round((isRush ? 2100 : 1300) + Math.random() * 400 - 200);
    return {
      hora:      `${String(h).padStart(2, '0')}:00`,
      velocidad: speed,
      volumen:   volume,
    };
  });
};

// ─── Tooltip personalizado del gráfico ────────────────────────────────────────
const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-white border border-gray-200 rounded-xl shadow-lg px-4 py-3 text-xs">
      <p className="font-bold text-gray-700 mb-2">{label}</p>
      {payload.map((p) => (
        <div key={p.dataKey} className="flex items-center gap-2 mb-1">
          <span className="w-2 h-2 rounded-full flex-shrink-0" style={{ background: p.color }} />
          <span className="text-gray-600">{p.name}:</span>
          <span className="font-bold text-gray-800 tabular-nums">{p.value}</span>
        </div>
      ))}
    </div>
  );
};

// ─── Componente principal ─────────────────────────────────────────────────────
const RoadDashboard = () => {
  const { id: roadId } = useParams();
  const navigate = useNavigate();

  const [road,        setRoad]        = useState(null);
  const [session,     setSession]     = useState(null);
  const [chartData,   setChartData]   = useState([]);
  const [lastUpdate,  setLastUpdate]  = useState(null);
  const [loading,     setLoading]     = useState(true);
  const [refreshing,  setRefreshing]  = useState(false);
  const [error,       setError]       = useState('');

  const storedUser = JSON.parse(localStorage.getItem('sdw_user') || '{}');
  const userName   = storedUser?.name || storedUser?.email || 'Administrador';

  // ── Carga de datos ──────────────────────────────────────────────────────────
  const loadData = useCallback(async () => {
    if (isDevMode()) {
      const mockRoad = MOCK_ROADS_MAP[roadId] || Object.values(MOCK_ROADS_MAP)[0];
      setRoad(mockRoad);
      setSession(MOCK_SESSION);
      setChartData(generateSpeedHistory(MOCK_SESSION.avgSpeed));
      setLastUpdate(new Date());
      setLoading(false);
      return;
    }

    try {
      // 1. Obtener carretera por ID desde la lista
      const { data: roadsData } = await roadsService.getRoads();
      const list  = Array.isArray(roadsData) ? roadsData : roadsData.roads || [];
      const found = list.find((r) => r._id === roadId);
      if (!found) { setError('Carretera no encontrada.'); setLoading(false); return; }
      setRoad(found);

      // 2. Crear sesión (reporte fusionado)
      const { data: sessionData } = await sessionsService.createSession(roadId);
      setSession(sessionData);
      setChartData(generateSpeedHistory(sessionData.avgSpeed ?? 80));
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
  const weather   = session?.weather   || {};
  const incidents = session?.incidents || [];
  const carVolume = session?.carVolume;
  const avgSpeed  = session?.avgSpeed;

  // Coordenadas del mapa: usa las de la carretera o fallback a Madrid
  const mapCenter = {
    lat: road?.coordinates?.lat ?? road?.lat ?? 40.4168,
    lng: road?.coordinates?.lng ?? road?.lng ?? -3.7038,
  };

  const mapMarkers = road ? [{
    id:       road._id,
    position: mapCenter,
    title:    road.name,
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
              avgSpeed >= 80  ? 'green' :
              avgSpeed >= 40  ? 'yellow' : 'red'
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

            {/* Gráfico de velocidad y movimiento */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-5">
              <div className="flex items-center justify-between mb-1">
                <div className="flex items-center gap-2">
                  <Activity size={15} className="text-blue-900" />
                  <h2 className="text-sm font-bold text-gray-700 uppercase tracking-wider">
                    Velocidad y Movimiento Real
                  </h2>
                </div>
                <span className="text-xs text-gray-400 font-medium">Últimas 12 horas</span>
              </div>
              <p className="text-xs text-gray-400 mb-4 ml-6">
                Evolución horaria de la velocidad media (km/h) y volumen de vehículos
              </p>

              {loading ? (
                <div className="h-52 bg-gray-100 rounded-lg animate-pulse" />
              ) : (
                <ResponsiveContainer width="100%" height={210}>
                  <LineChart data={chartData} margin={{ top: 5, right: 20, left: -10, bottom: 5 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#f3f4f6" />
                    <XAxis
                      dataKey="hora"
                      tick={{ fontSize: 10, fill: '#9ca3af' }}
                      axisLine={{ stroke: '#e5e7eb' }}
                      tickLine={false}
                    />
                    <YAxis
                      yAxisId="speed"
                      orientation="left"
                      domain={[0, 140]}
                      tick={{ fontSize: 10, fill: '#9ca3af' }}
                      axisLine={false}
                      tickLine={false}
                      unit=" km/h"
                      width={65}
                    />
                    <YAxis
                      yAxisId="volume"
                      orientation="right"
                      tick={{ fontSize: 10, fill: '#9ca3af' }}
                      axisLine={false}
                      tickLine={false}
                      unit=" veh"
                      width={65}
                    />
                    <Tooltip content={<CustomTooltip />} />
                    <Legend
                      wrapperStyle={{ fontSize: '11px', paddingTop: '8px' }}
                      iconType="circle"
                      iconSize={8}
                    />
                    <Line
                      yAxisId="speed"
                      type="monotone"
                      dataKey="velocidad"
                      name="Vel. media (km/h)"
                      stroke="#1e3a8a"
                      strokeWidth={2.5}
                      dot={{ r: 3, fill: '#1e3a8a', strokeWidth: 0 }}
                      activeDot={{ r: 5, strokeWidth: 2, stroke: '#fff' }}
                    />
                    <Line
                      yAxisId="volume"
                      type="monotone"
                      dataKey="volumen"
                      name="Volumen (veh/h)"
                      stroke="#0d9488"
                      strokeWidth={2}
                      strokeDasharray="5 3"
                      dot={{ r: 2.5, fill: '#0d9488', strokeWidth: 0 }}
                      activeDot={{ r: 4, strokeWidth: 2, stroke: '#fff' }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              )}
            </div>
          </div>

          {/* Columna derecha (2/5) */}
          <div className="lg:col-span-2 flex flex-col gap-5">
            <WeatherCard
              description={weather.description}
              conditionCode={weather.conditionCode ?? weather.id}
              temperature={weather.temperature   ?? weather.temp}
              feelsLike={weather.feelsLike       ?? weather.feels_like}
              humidity={weather.humidity}
              windSpeed={weather.windSpeed        ?? weather.wind_speed}
              visibility={weather.visibility}
              cityName={weather.cityName          ?? weather.name ?? road?.name}
              loading={loading}
            />
            <TrafficStatsCard
              roadName={road?.name || 'A-5'}
              carVolume={carVolume}
              avgSpeed={avgSpeed}
              incidents={incidents}
              loading={loading}
            />
            <IncidentList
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
  green:  { bg: 'bg-green-50',  border: 'border-green-100',  text: 'text-green-700'  },
  yellow: { bg: 'bg-yellow-50', border: 'border-yellow-100', text: 'text-yellow-700' },
  red:    { bg: 'bg-red-50',    border: 'border-red-100',    text: 'text-red-700'    },
  teal:   { bg: 'bg-teal-50',   border: 'border-teal-100',   text: 'text-teal-700'   },
  orange: { bg: 'bg-orange-50', border: 'border-orange-100', text: 'text-orange-700' },
  gray:   { bg: 'bg-gray-50',   border: 'border-gray-200',   text: 'text-gray-500'   },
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
