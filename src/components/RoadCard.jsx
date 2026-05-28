import { ChevronRight, Car, AlertTriangle } from 'lucide-react';
import sdwLogo from '../assets/SWD-logo.png';

/**
 * RoadCard — Tarjeta reutilizable de carretera
 *
 * Props:
 *  - road:    object  — Datos de la carretera { _id, name, fullName, description, avgSpeed, length, incidentCount }
 *  - onClick: func    — Callback al hacer clic en la tarjeta
 */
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
            <img 
              src={sdwLogo} 
              alt="Logo SDW" 
              className="w-11 h-11 object-cover rounded-full border border-gray-200 flex-shrink-0 shadow-sm" 
            />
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
            className={`ml-auto flex items-center gap-1 text-xs font-semibold px-2.5 py-0.5 rounded-full ${hasIncidents
              ? 'bg-red-100 text-red-700'
              : 'bg-green-100 text-green-700'
              }`}
          >
            {hasIncidents && <AlertTriangle size={12} />}
            {hasIncidents
              ? `${road.incidentCount} incidencia${road.incidentCount !== 1 ? 's' : ''}`
              : 'Sin incidencias'}
          </span>
        </div>
      </button>
    </li>
  );
};

export default RoadCard;
