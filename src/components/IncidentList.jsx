import { AlertTriangle, Construction, Car, Clock, MapPin, ChevronRight } from 'lucide-react';

/**
 * Devuelve el icono y los estilos de color según el tipo de incidente.
 */
const getIncidentMeta = (type = '') => {
  const normalized = type.toLowerCase();

  if (normalized.includes('accident') || normalized.includes('accidente')) {
    return {
      Icon:    AlertTriangle,
      label:   'Accidente',
      styles:  'bg-red-50 border-red-200 text-red-700',
      iconCls: 'text-red-500',
      badge:   'bg-red-100 text-red-700',
    };
  }
  if (normalized.includes('work') || normalized.includes('obra') || normalized.includes('construction')) {
    return {
      Icon:    Construction,
      label:   'Obras',
      styles:  'bg-yellow-50 border-yellow-200 text-yellow-700',
      iconCls: 'text-yellow-500',
      badge:   'bg-yellow-100 text-yellow-700',
    };
  }
  if (normalized.includes('congestion') || normalized.includes('jam') || normalized.includes('tráfico')) {
    return {
      Icon:    Car,
      label:   'Congestión',
      styles:  'bg-orange-50 border-orange-200 text-orange-700',
      iconCls: 'text-orange-500',
      badge:   'bg-orange-100 text-orange-700',
    };
  }
  return {
    Icon:    AlertTriangle,
    label:   type || 'Incidente',
    styles:  'bg-gray-50 border-gray-200 text-gray-700',
    iconCls: 'text-gray-400',
    badge:   'bg-gray-100 text-gray-600',
  };
};

/**
 * IncidentList — Lista de incidentes activos
 *
 * Props:
 *  - incidents: Array de objetos con { type, description, location, delay, roadName }
 *  - loading:   boolean — muestra skeleton mientras carga
 */
const IncidentList = ({ incidents = [], loading }) => {

  if (loading) {
    return (
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 animate-pulse">
        <div className="h-4 bg-gray-200 rounded w-1/3 mb-4" />
        {[...Array(3)].map((_, i) => (
          <div key={i} className="h-16 bg-gray-100 rounded-lg mb-3" />
        ))}
      </div>
    );
  }

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">

      {/* Cabecera */}
      <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="p-2 bg-red-50 rounded-lg">
            <AlertTriangle size={18} className="text-red-600" />
          </div>
          <div>
            <h2 className="text-sm font-bold text-gray-800 uppercase tracking-wider">
              Incidencias Activas
            </h2>
            <p className="text-xs text-gray-500">Carretera A-5 — En tiempo real</p>
          </div>
        </div>
        <span
          className={`text-xs font-bold px-2.5 py-1 rounded-full tabular-nums ${
            incidents.length > 0
              ? 'bg-red-100 text-red-700'
              : 'bg-green-100 text-green-700'
          }`}
        >
          {incidents.length} activo{incidents.length !== 1 ? 's' : ''}
        </span>
      </div>

      {/* Lista */}
      <div className="p-4">
        {incidents.length === 0 ? (
          <EmptyState />
        ) : (
          <ul className="space-y-3">
            {incidents.map((incident, idx) => (
              <IncidentItem key={incident._id || idx} incident={incident} />
            ))}
          </ul>
        )}
      </div>
    </div>
  );
};

// ─── Item individual de incidente ─────────────────────────────────────────────
const IncidentItem = ({ incident }) => {
  const {
    type        = '',
    description = 'Sin descripción disponible.',
    location    = '',
    delay       = null,
    roadName    = '',
  } = incident;

  const { Icon, label, styles, iconCls, badge } = getIncidentMeta(type);

  return (
    <li className={`flex items-start gap-3 p-4 rounded-xl border ${styles}`}>
      {/* Icono de tipo */}
      <div className="flex-shrink-0 mt-0.5">
        <Icon size={18} className={iconCls} />
      </div>

      {/* Contenido */}
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 flex-wrap mb-1">
          <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${badge}`}>
            {label}
          </span>
          {roadName && (
            <span className="text-xs text-gray-500 font-medium">{roadName}</span>
          )}
        </div>

        <p className="text-sm text-gray-700 leading-snug line-clamp-2">
          {description}
        </p>

        <div className="flex items-center gap-3 mt-2 flex-wrap">
          {location && (
            <span className="flex items-center gap-1 text-xs text-gray-500">
              <MapPin size={11} />
              {location}
            </span>
          )}
          {delay !== null && delay !== undefined && (
            <span className="flex items-center gap-1 text-xs text-gray-500">
              <Clock size={11} />
              {delay > 0 ? `+${delay} min de retraso` : 'Sin retraso'}
            </span>
          )}
        </div>
      </div>

      <ChevronRight size={14} className="flex-shrink-0 text-gray-300 mt-1" />
    </li>
  );
};

// ─── Estado vacío ─────────────────────────────────────────────────────────────
const EmptyState = () => (
  <div className="flex flex-col items-center justify-center py-10 text-center">
    <div className="w-12 h-12 rounded-full bg-green-100 flex items-center justify-center mb-3">
      <Car size={22} className="text-green-600" />
    </div>
    <p className="text-sm font-semibold text-gray-700">Sin incidencias registradas</p>
    <p className="text-xs text-gray-400 mt-1">La carretera A-5 opera con normalidad.</p>
  </div>
);

export default IncidentList;
