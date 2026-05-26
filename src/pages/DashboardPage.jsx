import { useState, useEffect, useCallback } from 'react';
import { RefreshCw, AlertCircle, Map } from 'lucide-react';
import Navbar from '../components/Navbar';
import TrafficStatsCard from '../components/TrafficStatsCard';
import WeatherCard from '../components/WeatherCard';
import IncidentList from '../components/IncidentList';
import { roadsService, sessionsService } from '../services/api';

// ─── Intervalo de refresco automático (ms) ────────────────────────────────────
const REFRESH_INTERVAL_MS = 5 * 60 * 1000; // 5 minutos

// ─── Modo desarrollo: datos mock cuando el token es el hardcodeado ────────────
// Evaluado en tiempo de ejecución (no en importación) para que funcione tras el login
const isDevMode = () => localStorage.getItem('sdw_token') === 'hardcoded-dev-token';

const MOCK_ROAD    = { _id: 'mock-road-1', name: 'A-5 (Madrid – Badajoz)' };
const MOCK_SESSION = {
  carVolume: 1_842,
  avgSpeed:  97,
  weather: {
    description:   'cielo despejado',
    conditionCode: 800,
    temperature:   22,
    feelsLike:     21,
    humidity:      48,
    windSpeed:     14,
    visibility:    10_000,
    cityName:      'Madrid',
  },
  incidents: [
    {
      _id:         'inc-001',
      type:        'accident',
      description: 'Colisión entre dos vehículos en el km 18. Carril derecho cortado.',
      location:    'Km 18 dirección Badajoz',
      delay:       12,
      roadName:    'A-5',
    },
    {
      _id:         'inc-002',
      type:        'construction',
      description: 'Obras de mantenimiento de pavimento. Reducción a un carril.',
      location:    'Km 34 – 36',
      delay:       5,
      roadName:    'A-5',
    },
  ],
};

const DashboardPage = () => {
  // ── Estado de datos ───────────────────────────────────────────────────────
  const [road,        setRoad]        = useState(null);
  const [session,     setSession]     = useState(null);
  const [lastUpdate,  setLastUpdate]  = useState(null);

  // ── Estado de UI ──────────────────────────────────────────────────────────
  const [loadingRoad,    setLoadingRoad]    = useState(true);
  const [loadingSession, setLoadingSession] = useState(true);
  const [error,          setError]          = useState('');
  const [refreshing,     setRefreshing]     = useState(false);

  // ── Usuario actual ────────────────────────────────────────────────────────
  const storedUser = JSON.parse(localStorage.getItem('sdw_user') || '{}');
  const userName   = storedUser?.name || storedUser?.email || 'Administrador';

  // ─── 1. Cargar carretera A-5 ──────────────────────────────────────────────
  const fetchRoad = useCallback(async () => {
    // Modo dev: datos mock
    if (isDevMode()) {
      setRoad(MOCK_ROAD);
      setLoadingRoad(false);
      return MOCK_ROAD;
    }
    try {
      const { data } = await roadsService.getRoads();
      const roads = Array.isArray(data) ? data : data.roads || [];
      setRoad(roads[0] || null);
      return roads[0];
    } catch (err) {
      console.error('[DashboardPage] fetchRoad error:', err);
      setError('No se pudo cargar la información de la carretera.');
      return null;
    } finally {
      setLoadingRoad(false);
    }
  }, []);

  // ─── 2. Crear sesión (reporte fusionado) ──────────────────────────────────
  const fetchSession = useCallback(async (roadId) => {
    if (!roadId) return;
    // Modo dev: datos mock
    if (isDevMode()) {
      setSession(MOCK_SESSION);
      setLastUpdate(new Date());
      setLoadingSession(false);
      return;
    }
    try {
      const { data } = await sessionsService.createSession(roadId);
      setSession(data);
      setLastUpdate(new Date());
      setError('');
    } catch (err) {
      console.error('[DashboardPage] fetchSession error:', err);
      setError('No se pudo generar el reporte de sesión.');
    } finally {
      setLoadingSession(false);
    }
  }, []);

  // ─── 3. Inicialización + refresco automático ─────────────────────────────
  useEffect(() => {
    const init = async () => {
      const fetchedRoad = await fetchRoad();
      if (fetchedRoad?._id) {
        await fetchSession(fetchedRoad._id);
      } else {
        setLoadingSession(false);
      }
    };
    init();

    // Refresco periódico
    const interval = setInterval(() => {
      if (road?._id) fetchSession(road._id);
    }, REFRESH_INTERVAL_MS);

    return () => clearInterval(interval);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // ─── 4. Refresco manual ───────────────────────────────────────────────────
  const handleManualRefresh = async () => {
    if (refreshing) return;
    setRefreshing(true);
    setLoadingSession(true);
    await fetchSession(road?._id);
    setRefreshing(false);
  };

  // ─── Desestructurar datos de sesión ──────────────────────────────────────
  const weather   = session?.weather   || {};
  const incidents = session?.incidents || [];
  const carVolume = session?.carVolume;
  const avgSpeed  = session?.avgSpeed;

  const isLoading = loadingRoad || loadingSession;

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">

      {/* ── Navbar ─────────────────────────────────────────────────────────── */}
      <Navbar userName={userName} lastUpdate={lastUpdate} />

      {/* ── Contenido principal ────────────────────────────────────────────── */}
      <main className="flex-1 max-w-screen-2xl mx-auto w-full px-6 py-6">

        {/* Barra de título + acciones */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-6">
          <div>
            <div className="flex items-center gap-2">
              <Map size={20} className="text-blue-900" />
              <h1 className="text-xl font-bold text-gray-900">
                Panel de Monitorización — {road?.name || 'Carretera A-5'}
              </h1>
            </div>
            <p className="text-sm text-gray-500 mt-0.5 ml-7">
              Datos de tráfico, meteorología e incidencias en tiempo real
            </p>
          </div>

          <button
            id="dashboard-refresh-btn"
            onClick={handleManualRefresh}
            disabled={isLoading || refreshing}
            className="flex items-center gap-2 px-4 py-2 rounded-lg border border-gray-200
                       bg-white text-sm font-medium text-gray-700 shadow-sm
                       hover:bg-gray-50 hover:border-gray-300 transition-all
                       disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <RefreshCw
              size={15}
              className={`${refreshing ? 'animate-spin' : ''} text-blue-900`}
            />
            Actualizar datos
          </button>
        </div>

        {/* ── Alerta de error global ─────────────────────────────────────────── */}
        {error && (
          <div className="flex items-start gap-2 bg-red-50 border border-red-200 text-red-700
                          px-4 py-3 rounded-xl mb-5 text-sm shadow-sm">
            <AlertCircle size={16} className="mt-0.5 flex-shrink-0" />
            <div>
              <p className="font-semibold">Error de conexión</p>
              <p className="text-red-600 text-xs mt-0.5">{error}</p>
            </div>
          </div>
        )}

        {/* ── Cuadrícula principal ──────────────────────────────────────────── */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

          {/* Columna izquierda (2/3 del ancho) */}
          <div className="lg:col-span-2 flex flex-col gap-6">

            {/* ─ Fila 1: Estadísticas de tráfico ─────────────────────────── */}
            <TrafficStatsCard
              roadName={road?.name || 'A-5'}
              carVolume={carVolume}
              avgSpeed={avgSpeed}
              incidents={incidents}
              loading={isLoading}
            />

            {/* ─ Fila 2: Lista de incidentes ──────────────────────────────── */}
            <IncidentList
              incidents={incidents}
              loading={isLoading}
            />
          </div>

          {/* Columna derecha (1/3): Meteorología */}
          <div className="lg:col-span-1">
            <WeatherCard
              description={weather.description}
              conditionCode={weather.conditionCode || weather.id}
              temperature={weather.temperature ?? weather.temp}
              feelsLike={weather.feelsLike ?? weather.feels_like}
              humidity={weather.humidity}
              windSpeed={weather.windSpeed ?? weather.wind_speed}
              visibility={weather.visibility}
              cityName={weather.cityName ?? weather.name ?? road?.name}
              loading={isLoading}
            />
          </div>
        </div>

        {/* ── KPI bar de resumen (debajo de la cuadrícula) ─────────────────── */}
        {!isLoading && session && (
          <SummaryKpiBar
            incidents={incidents}
            carVolume={carVolume}
            avgSpeed={avgSpeed}
            weather={weather}
          />
        )}
      </main>

      {/* ── Pie de página ──────────────────────────────────────────────────── */}
      <footer className="bg-white border-t border-gray-200 py-3 px-6">
        <p className="text-xs text-center text-gray-400">
          SDW — Security · Driver · Waves &nbsp;|&nbsp; Carretera A-5 &nbsp;|&nbsp;
          Datos provistos por TomTom Traffic &amp; OpenWeatherMap
        </p>
      </footer>
    </div>
  );
};

// ─── Barra de KPIs de resumen ─────────────────────────────────────────────────
const SummaryKpiBar = ({ incidents, carVolume, avgSpeed, weather }) => {
  const kpis = [
    {
      id:    'kpi-vehicles',
      label: 'Vehículos / h',
      value: carVolume !== undefined ? carVolume.toLocaleString('es-ES') : '—',
      color: 'text-blue-900',
    },
    {
      id:    'kpi-speed',
      label: 'Vel. media',
      value: avgSpeed !== undefined ? `${Math.round(avgSpeed)} km/h` : '—',
      color: avgSpeed >= 80 ? 'text-green-700' : avgSpeed >= 40 ? 'text-yellow-700' : 'text-red-700',
    },
    {
      id:    'kpi-incidents',
      label: 'Incidentes',
      value: incidents.length,
      color: incidents.length === 0 ? 'text-green-700' : 'text-red-700',
    },
    {
      id:    'kpi-temp',
      label: 'Temperatura',
      value: weather?.temperature !== undefined ? `${Math.round(weather.temperature)} °C` : '—',
      color: 'text-gray-800',
    },
    {
      id:    'kpi-humidity',
      label: 'Humedad',
      value: weather?.humidity !== undefined ? `${weather.humidity}%` : '—',
      color: 'text-gray-800',
    },
  ];

  return (
    <div className="mt-6 bg-white rounded-xl shadow-sm border border-gray-200 px-6 py-4">
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-4 divide-x divide-gray-100">
        {kpis.map((kpi, idx) => (
          <div
            key={kpi.id}
            id={kpi.id}
            className={`${idx > 0 ? 'pl-4' : ''} flex flex-col`}
          >
            <span className="text-xs text-gray-500 font-medium uppercase tracking-wider">
              {kpi.label}
            </span>
            <span className={`text-2xl font-bold tabular-nums mt-1 ${kpi.color}`}>
              {kpi.value}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
};

export default DashboardPage;
