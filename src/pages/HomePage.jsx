import { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Map, ChevronRight, AlertTriangle,
  Activity, Car, Search, Signal, Filter, ArrowUpDown
} from 'lucide-react';
import Navbar from '../components/Navbar';
import MapView from '../components/MapView';
import { roadsService } from '../services/api';

// ─── Constantes ───────────────────────────────────────────────────────────────
const MADRID_CENTER = { lat: 40.4168, lng: -3.7038 };
const isDevMode = () => localStorage.getItem('sdw_token') === 'hardcoded-dev-token';

// ─── Datos mock (modo desarrollo) ─────────────────────────────────────────────
const MOCK_ROADS = [
  {
    _id: 'mock-road-1',
    name: 'A-5',
    fullName: 'Madrid – Badajoz',
    description: 'Autovía del Suroeste',
    coordinates: { lat: 40.3515, lng: -3.8806 },
    incidentCount: 2,
    avgSpeed: 97,
    length: '402 km',
  },
  {
    _id: 'mock-road-2',
    name: 'A-6',
    fullName: 'Madrid – La Coruña',
    description: 'Autovía del Noroeste',
    coordinates: { lat: 40.4897, lng: -3.8026 },
    incidentCount: 0,
    avgSpeed: 112,
    length: '596 km',
  },
  {
    _id: 'mock-road-3',
    name: 'A-1',
    fullName: 'Madrid – Burgos',
    description: 'Autovía del Norte',
    coordinates: { lat: 40.5204, lng: -3.6354 },
    incidentCount: 1,
    avgSpeed: 88,
    length: '351 km',
  },
  {
    _id: 'mock-road-4',
    name: 'A-3',
    fullName: 'Madrid – Valencia',
    description: 'Autovía del Este',
    coordinates: { lat: 40.3754, lng: -3.5274 },
    incidentCount: 0,
    avgSpeed: 105,
    length: '362 km',
  },
];

// ─── Componente principal ─────────────────────────────────────────────────────
const HomePage = () => {
  const [roads, setRoads] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // ── Estados de Filtro y Ordenación ──────────────────────────────────────────
  const [search, setSearch] = useState('');
  const [filterIncidents, setFilterIncidents] = useState(false);
  const [sortIncidents, setSortIncidents] = useState('none');

  const navigate = useNavigate();
  const storedUser = JSON.parse(localStorage.getItem('sdw_user') || '{}');
  const userName = storedUser?.name || storedUser?.email || 'Administrador';

  // ── Fetch carreteras ────────────────────────────────────────────────────────
  useEffect(() => {
    const fetchRoads = async () => {
      if (isDevMode()) {
        setRoads(MOCK_ROADS);
        setLoading(false);
        return;
      }
      try {
        const { data } = await roadsService.getRoads();
        const list = Array.isArray(data) ? data : data.roads || [];
        setRoads(list);
      } catch (err) {
        console.error('[HomePage] fetchRoads:', err);
        setError('No se pudieron cargar las carreteras.');
      } finally {
        setLoading(false);
      }
    };
    fetchRoads();
  }, []);

  // ── Filtro y Ordenación derivados (useMemo) ─────────────────────────────────
  const filteredAndSortedRoads = useMemo(() => {
    let result = roads.filter((r) => {
      // 1. Filtrado por texto (búsqueda)
      const term = search.toLowerCase();
      const matchSearch =
        r.name?.toLowerCase().includes(term) ||
        r.fullName?.toLowerCase().includes(term) ||
        r.description?.toLowerCase().includes(term);

      // 2. Filtrado por incidencias
      const matchIncidents = filterIncidents ? (r.incidentCount || 0) > 0 : true;

      return matchSearch && matchIncidents;
    });

    // 3. Ordenación por número de incidencias
    if (sortIncidents !== 'none') {
      result.sort((a, b) => {
        const countA = a.incidentCount || 0;
        const countB = b.incidentCount || 0;

        if (sortIncidents === 'desc') return countB - countA;
        if (sortIncidents === 'asc') return countA - countB;
        return 0;
      });
    }

    return result;
  }, [roads, search, filterIncidents, sortIncidents]);

  // ── Marcadores del mapa ─────────────────────────────────────────────────────
  const markers = roads.map((r) => ({
    id: r._id,
    position: {
      lat: r.coordinates?.lat ?? r.lat ?? MADRID_CENTER.lat,
      lng: r.coordinates?.lng ?? r.lng ?? MADRID_CENTER.lng,
    },
    title: `${r.name}`,
    subtitle: r.fullName,
  }));

  return (
    <div className="flex flex-col h-screen overflow-hidden bg-gray-50">

      {/* ── Navbar ───────────────────────────────────────────────────────────── */}
      <Navbar userName={userName} lastUpdate={null} />

      {/* ── Contenido: mapa + sidebar ─────────────────────────────────────────── */}
      <main className="flex flex-1 overflow-hidden">

        {/* ─── Área del mapa ─────────────────────────────────────────────────── */}
        <div className="flex-1 relative">
          <MapView
            center={MADRID_CENTER}
            zoom={10}
            markers={markers}
            className="w-full h-full z-0 relative"
            onMarkerClick={(marker) => {
              const road = roads.find((r) => r._id === marker.id);
              if (road) navigate(`/road/${road._id}`);
            }}
          />

          {/* Badge superpuesto al mapa */}
          <div className="absolute top-4 left-4 bg-white/95 backdrop-blur-sm rounded-xl shadow-lg px-4 py-3 flex items-center gap-3 pointer-events-none z-10">
            <div className="relative flex h-3 w-3">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75" />
              <span className="relative inline-flex rounded-full h-3 w-3 bg-green-500" />
            </div>
            <div>
              <p className="text-xs font-bold text-gray-800 uppercase tracking-wider leading-none">
                SDW — Sistema Operativo
              </p>
              <p className="text-xs text-gray-500 mt-0.5">
                {roads.length} carretera{roads.length !== 1 ? 's' : ''} monitorizadas
              </p>
            </div>
          </div>

          {/* Instrucción de clic */}
          <div className="absolute bottom-4 left-4 right-4 flex justify-center pointer-events-none z-10">
            <div className="bg-blue-900/85 backdrop-blur-sm text-white text-xs rounded-full px-4 py-2 font-medium shadow-lg">
              Selecciona una carretera en el panel lateral para ver su análisis detallado
            </div>
          </div>
        </div>

        {/* ─── Panel lateral ─────────────────────────────────────────────────── */}
        <aside className="w-80 xl:w-96 bg-white border-l border-gray-200 flex flex-col shadow-xl overflow-hidden">

          {/* Cabecera del panel */}
          <div className="px-5 pt-5 pb-4 border-b border-gray-100 flex-shrink-0">
            <div className="flex items-center gap-2.5 mb-4">
              <div className="p-2 bg-blue-900 rounded-lg">
                <Signal size={15} className="text-white" />
              </div>
              <div>
                <h2 className="text-sm font-bold text-gray-900 uppercase tracking-wider leading-none">
                  Carreteras Monitorizadas
                </h2>
                <p className="text-xs text-gray-500 mt-0.5">
                  Haz clic para ver el panel de control
                </p>
              </div>
            </div>

            {/* Buscador */}
            <div className="relative mb-3">
              <Search
                size={14}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none"
              />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Buscar carretera..."
                className="w-full pl-9 pr-3 py-2.5 text-sm bg-gray-50 border border-gray-200 rounded-lg
                           focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all"
              />
            </div>

            {/* Panel de filtros avanzado */}
            <div className="flex flex-col gap-3 bg-gray-50/80 p-3 rounded-lg border border-gray-100">

              <div className="flex items-center justify-between">
                {/* Custom Checkbox corporativo */}
                <label className="flex items-center gap-2 cursor-pointer group">
                  <div className={`w-4 h-4 rounded border flex items-center justify-center transition-colors 
                                   ${filterIncidents ? 'bg-blue-900 border-blue-900' : 'bg-white border-gray-300 group-hover:border-blue-400'}`}>
                    {filterIncidents && (
                      <svg className="w-3 h-3 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                      </svg>
                    )}
                  </div>
                  <span className="text-xs font-medium text-gray-700 select-none group-hover:text-blue-900 transition-colors">
                    Solo con incidencias
                  </span>
                  <input
                    type="checkbox"
                    className="hidden"
                    checked={filterIncidents}
                    onChange={() => setFilterIncidents(!filterIncidents)}
                  />
                </label>
                <Filter size={12} className="text-gray-400" />
              </div>

              {/* Select de ordenación minimalista */}
              <div className="flex items-center gap-2 relative">
                <ArrowUpDown size={14} className="text-gray-400 flex-shrink-0" />
                <select
                  value={sortIncidents}
                  onChange={(e) => setSortIncidents(e.target.value)}
                  className="w-full text-xs bg-white border border-gray-200 rounded-md py-1.5 pl-2 pr-7 
                             text-gray-700 outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 
                             transition-all cursor-pointer appearance-none shadow-sm"
                  style={{
                    backgroundImage: `url("data:image/svg+xml,%3csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 20 20'%3e%3cpath stroke='%239ca3af' stroke-linecap='round' stroke-linejoin='round' stroke-width='1.5' d='M6 8l4 4 4-4'/%3e%3c/svg%3e")`,
                    backgroundPosition: 'right 0.25rem center',
                    backgroundRepeat: 'no-repeat',
                    backgroundSize: '1.2em 1.2em'
                  }}
                >
                  <option value="none">Orden por defecto</option>
                  <option value="desc">Más incidencias primero</option>
                  <option value="asc">Menos incidencias primero</option>
                </select>
              </div>

            </div>
          </div>

          {/* Resumen estadístico global (sobre el total sin filtrar) */}
          {!loading && roads.length > 0 && (
            <div className="px-5 py-3 border-y border-gray-100 grid grid-cols-3 gap-3 bg-white flex-shrink-0 shadow-sm z-10 relative">
              <StatMini
                label="Carreteras"
                value={roads.length}
                color="text-blue-900"
              />
              <StatMini
                label="Incidencias"
                value={roads.reduce((s, r) => s + (r.incidentCount || 0), 0)}
                color={roads.reduce((s, r) => s + (r.incidentCount || 0), 0) > 0 ? 'text-red-600' : 'text-green-600'}
              />
              <StatMini
                label="Vel. media"
                value={`${Math.round(roads.reduce((s, r) => s + (r.avgSpeed || 0), 0) / roads.length)} km/h`}
                color="text-teal-700"
              />
            </div>
          )}

          {/* Lista de carreteras (Filtrada y ordenada) */}
          <div className="flex-1 overflow-y-auto p-3 bg-gray-50/50">
            {loading ? (
              <LoadingSkeleton />
            ) : error ? (
              <ErrorBanner message={error} />
            ) : filteredAndSortedRoads.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-full text-center py-10 px-4">
                <div className="w-12 h-12 bg-gray-100 rounded-full flex items-center justify-center mb-3">
                  <Search size={20} className="text-gray-400" />
                </div>
                <p className="text-sm font-semibold text-gray-700 mb-1">No se encontraron resultados</p>
                <p className="text-xs text-gray-500">
                  Prueba a ajustar los filtros o los términos de búsqueda.
                </p>
                {(search || filterIncidents || sortIncidents !== 'none') && (
                  <button
                    onClick={() => {
                      setSearch('');
                      setFilterIncidents(false);
                      setSortIncidents('none');
                    }}
                    className="mt-4 text-xs font-medium text-blue-700 hover:text-blue-900 bg-blue-50 hover:bg-blue-100 px-3 py-1.5 rounded-lg transition-colors"
                  >
                    Limpiar filtros
                  </button>
                )}
              </div>
            ) : (
              <ul className="space-y-2 pb-4">
                {filteredAndSortedRoads.map((road) => (
                  <RoadCard
                    key={road._id}
                    road={road}
                    onClick={() => navigate(`/road/${road._id}`)}
                  />
                ))}
              </ul>
            )}
          </div>
        </aside>
      </main>
    </div>
  );
};

// ─── Tarjeta de carretera ─────────────────────────────────────────────────────
const RoadCard = ({ road, onClick }) => {
  const hasIncidents = (road.incidentCount ?? 0) > 0;
  const speedColor =
    (road.avgSpeed ?? 0) >= 80 ? 'text-green-600' :
      (road.avgSpeed ?? 0) >= 40 ? 'text-yellow-600' : 'text-red-600';

  return (
    <li>
      <button
        onClick={onClick}
        className="w-full text-left bg-white border border-gray-200 rounded-xl p-4
                   hover:border-blue-400 hover:shadow-md transition-all duration-150 group"
      >
        <div className="flex items-start justify-between gap-2">
          {/* Icono + nombre */}
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-xl bg-blue-900 flex items-center justify-center flex-shrink-0 shadow-sm">
              <span className="text-white text-xs font-extrabold tracking-tight">{road.name}</span>
            </div>
            <div className="min-w-0">
              <p className="text-sm font-bold text-gray-900 truncate">
                {road.fullName || road.name}
              </p>
              {road.description && (
                <p className="text-xs text-gray-500 truncate mt-0.5">{road.description}</p>
              )}
            </div>
          </div>
          <ChevronRight
            size={16}
            className="text-gray-300 group-hover:text-blue-500 transition-colors mt-1 flex-shrink-0"
          />
        </div>

        {/* Métricas */}
        <div className="flex items-center gap-2 mt-3 flex-wrap">
          {road.avgSpeed !== undefined && (
            <span className={`flex items-center gap-1 text-xs font-semibold ${speedColor}`}>
              <Car size={11} />
              {road.avgSpeed} km/h
            </span>
          )}
          {road.length && (
            <span className="text-xs text-gray-400">&bull; {road.length}</span>
          )}
          <span
            className={`ml-auto text-xs font-semibold px-2.5 py-0.5 rounded-full ${hasIncidents
              ? 'bg-red-100 text-red-700'
              : 'bg-green-100 text-green-700'
              }`}
          >
            {hasIncidents
              ? `${road.incidentCount} incidencia${road.incidentCount !== 1 ? 's' : ''}`
              : 'Sin incidencias'}
          </span>
        </div>
      </button>
    </li>
  );
};

// ─── Sub-componentes ──────────────────────────────────────────────────────────
const StatMini = ({ label, value, color }) => (
  <div className="text-center">
    <p className={`text-base font-bold tabular-nums ${color}`}>{value}</p>
    <p className="text-xs text-gray-400 leading-tight">{label}</p>
  </div>
);

const LoadingSkeleton = () => (
  <div className="space-y-3 animate-pulse">
    {[...Array(4)].map((_, i) => (
      <div key={i} className="h-[88px] bg-gray-100 rounded-xl" />
    ))}
  </div>
);

const ErrorBanner = ({ message }) => (
  <div className="bg-red-50 border border-red-200 rounded-xl p-4 text-center">
    <AlertTriangle size={20} className="text-red-500 mx-auto mb-2" />
    <p className="text-sm text-red-700 font-medium">{message}</p>
    <p className="text-xs text-red-500 mt-1">Verifica que el backend está activo en localhost:3000</p>
  </div>
);

export default HomePage;
