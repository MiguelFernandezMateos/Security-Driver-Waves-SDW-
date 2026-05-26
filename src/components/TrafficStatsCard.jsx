import {
  Car,
  Gauge,
  AlertTriangle,
  TrendingUp,
  TrendingDown,
  Minus,
} from 'lucide-react';

/**
 * TrafficStatsCard — Tarjeta de estadísticas de tráfico
 *
 * Props:
 *  - roadName:   string  — Nombre de la carretera (ej: "A-5")
 *  - carVolume:  number  — Volumen de vehículos detectados
 *  - avgSpeed:   number  — Velocidad media en km/h
 *  - incidents:  Array   — Lista de incidentes activos
 *  - loading:    boolean — Muestra skeleton mientras carga
 */
const TrafficStatsCard = ({ roadName, carVolume, avgSpeed, incidents = [], loading }) => {

  // ─── Estado de la vía basado en velocidad media ───────────────────────────
  const getTrafficStatus = (speed) => {
    if (speed === undefined || speed === null) return { label: 'Sin datos', color: 'gray', icon: Minus };
    if (speed >= 80)  return { label: 'Tráfico Fluido',    color: 'green',  icon: TrendingUp   };
    if (speed >= 40)  return { label: 'Tráfico Moderado',  color: 'yellow', icon: Minus        };
    return              { label: 'Tráfico Congestionado', color: 'red',    icon: TrendingDown };
  };

  const status = getTrafficStatus(avgSpeed);
  const StatusIcon = status.icon;

  const statusStyles = {
    green:  { badge: 'bg-green-100  text-green-800  border-green-200',  dot: 'bg-green-500'  },
    yellow: { badge: 'bg-yellow-100 text-yellow-800 border-yellow-200', dot: 'bg-yellow-500' },
    red:    { badge: 'bg-red-100    text-red-800    border-red-200',    dot: 'bg-red-500'    },
    gray:   { badge: 'bg-gray-100   text-gray-600   border-gray-200',   dot: 'bg-gray-400'   },
  };

  const s = statusStyles[status.color];

  if (loading) {
    return (
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 animate-pulse">
        <div className="h-4 bg-gray-200 rounded w-1/3 mb-4" />
        <div className="h-8 bg-gray-200 rounded w-1/2 mb-6" />
        <div className="grid grid-cols-2 gap-4">
          <div className="h-16 bg-gray-100 rounded-lg" />
          <div className="h-16 bg-gray-100 rounded-lg" />
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">

      {/* Cabecera */}
      <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="p-2 bg-blue-50 rounded-lg">
            <Car size={18} className="text-blue-900" />
          </div>
          <div>
            <h2 className="text-sm font-bold text-gray-800 uppercase tracking-wider">
              Estadísticas de Tráfico
            </h2>
            {roadName && (
              <p className="text-xs text-gray-500 font-medium">{roadName}</p>
            )}
          </div>
        </div>
        {/* Badge de estado */}
        <span className={`inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1 rounded-full border ${s.badge}`}>
          <span className={`w-1.5 h-1.5 rounded-full ${s.dot}`} />
          {status.label}
        </span>
      </div>

      {/* Métricas principales */}
      <div className="p-6">
        <div className="grid grid-cols-2 gap-4 mb-5">

          {/* Volumen de vehículos */}
          <div className="bg-gray-50 rounded-xl p-4 border border-gray-100">
            <div className="flex items-center gap-2 mb-2">
              <Car size={14} className="text-gray-400" />
              <span className="text-xs font-semibold text-gray-500 uppercase tracking-wider">
                Volumen
              </span>
            </div>
            <p className="text-3xl font-bold text-blue-900 tabular-nums">
              {carVolume !== undefined ? carVolume.toLocaleString('es-ES') : '—'}
            </p>
            <p className="text-xs text-gray-400 mt-1">vehículos / hora</p>
          </div>

          {/* Velocidad media */}
          <div className="bg-gray-50 rounded-xl p-4 border border-gray-100">
            <div className="flex items-center gap-2 mb-2">
              <Gauge size={14} className="text-gray-400" />
              <span className="text-xs font-semibold text-gray-500 uppercase tracking-wider">
                Vel. Media
              </span>
            </div>
            <p className="text-3xl font-bold text-blue-900 tabular-nums">
              {avgSpeed !== undefined ? Math.round(avgSpeed) : '—'}
            </p>
            <p className="text-xs text-gray-400 mt-1">km/h promedio</p>
          </div>
        </div>

        {/* Resumen de incidentes */}
        <div className="flex items-center justify-between py-3 px-4 bg-gray-50 rounded-lg border border-gray-100">
          <div className="flex items-center gap-2">
            <AlertTriangle
              size={15}
              className={incidents.length > 0 ? 'text-red-500' : 'text-gray-400'}
            />
            <span className="text-sm font-medium text-gray-700">
              Incidentes activos
            </span>
          </div>
          <span
            className={`text-sm font-bold tabular-nums ${
              incidents.length > 0 ? 'text-red-600' : 'text-green-600'
            }`}
          >
            {incidents.length}
          </span>
        </div>

        {/* Indicador de tendencia */}
        <div className="mt-4 flex items-center gap-2 text-xs text-gray-500">
          <StatusIcon size={13} className={
            status.color === 'green'  ? 'text-green-500'  :
            status.color === 'yellow' ? 'text-yellow-500' :
            status.color === 'red'    ? 'text-red-500'    : 'text-gray-400'
          } />
          <span>
            {status.color === 'green'  && 'La vía opera en condiciones óptimas.'}
            {status.color === 'yellow' && 'Circulación ralentizada. Prestar atención.'}
            {status.color === 'red'    && 'Congestión detectada. Revisar incidentes.'}
            {status.color === 'gray'   && 'Datos no disponibles en este momento.'}
          </span>
        </div>
      </div>
    </div>
  );
};

export default TrafficStatsCard;
