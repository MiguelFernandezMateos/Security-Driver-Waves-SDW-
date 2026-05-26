import {
  Cloud,
  Sun,
  CloudRain,
  CloudSnow,
  Wind,
  Droplets,
  Thermometer,
  Eye,
  CloudLightning,
} from 'lucide-react';

/**
 * Mapea el código de condición climática de OpenWeather al icono correcto.
 */
const getWeatherIcon = (conditionCode) => {
  if (!conditionCode) return Cloud;
  const code = Number(conditionCode);
  if (code >= 200 && code < 300) return CloudLightning;
  if (code >= 300 && code < 600) return CloudRain;
  if (code >= 600 && code < 700) return CloudSnow;
  if (code === 800)               return Sun;
  return Cloud;
};

/**
 * WeatherCard — Tarjeta de información meteorológica
 *
 * Props (espejo del objeto `weather` que devuelve tu backend):
 *  - description:   string  — Descripción textual (ej: "cielo claro")
 *  - conditionCode: number  — Código numérico de OpenWeather (ej: 800)
 *  - temperature:   number  — Temperatura en °C
 *  - feelsLike:     number  — Sensación térmica en °C
 *  - humidity:      number  — Humedad relativa en %
 *  - windSpeed:     number  — Velocidad del viento en km/h
 *  - visibility:    number  — Visibilidad en metros
 *  - cityName:      string  — Nombre del punto de medición
 *  - loading:       boolean — Muestra skeleton mientras carga
 */
const WeatherCard = ({
  description,
  conditionCode,
  temperature,
  feelsLike,
  humidity,
  windSpeed,
  visibility,
  cityName,
  loading,
}) => {
  const WeatherIcon = getWeatherIcon(conditionCode);

  // Convierte visibilidad de metros a km
  const visibilityKm =
    visibility !== undefined ? (visibility / 1000).toFixed(1) : null;

  // Gradiente del header según condición
  const headerGradient =
    conditionCode >= 200 && conditionCode < 600
      ? 'from-slate-600 to-slate-800'
      : conditionCode >= 600 && conditionCode < 700
      ? 'from-blue-300 to-blue-500'
      : conditionCode === 800
      ? 'from-sky-400 to-blue-600'
      : 'from-slate-400 to-slate-600';

  if (loading) {
    return (
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 animate-pulse">
        <div className="h-4 bg-gray-200 rounded w-1/3 mb-4" />
        <div className="h-12 bg-gray-200 rounded w-1/2 mb-6" />
        <div className="grid grid-cols-2 gap-3">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="h-12 bg-gray-100 rounded-lg" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">

      {/* Header con gradiente climático */}
      <div className={`bg-gradient-to-br ${headerGradient} px-6 py-5 text-white`}>
        <div className="flex items-start justify-between">
          <div>
            <p className="text-xs font-semibold tracking-widest uppercase text-white/70 mb-1">
              Condiciones Meteorológicas
            </p>
            {cityName && (
              <p className="text-sm font-medium text-white/90">{cityName}</p>
            )}
            <p className="capitalize text-white/80 text-sm mt-1">
              {description || 'Sin datos'}
            </p>
          </div>
          <WeatherIcon size={40} className="text-white/80 flex-shrink-0" />
        </div>

        {/* Temperatura principal */}
        <div className="mt-3 flex items-end gap-2">
          <span className="text-5xl font-bold tabular-nums leading-none">
            {temperature !== undefined ? Math.round(temperature) : '—'}
          </span>
          <span className="text-2xl text-white/70 mb-1">°C</span>
        </div>
        {feelsLike !== undefined && (
          <p className="text-xs text-white/60 mt-1">
            Sensación térmica: {Math.round(feelsLike)} °C
          </p>
        )}
      </div>

      {/* Métricas secundarias */}
      <div className="p-5">
        <div className="grid grid-cols-2 gap-3">

          {/* Humedad */}
          <MetricItem
            icon={<Droplets size={15} className="text-blue-500" />}
            label="Humedad"
            value={humidity !== undefined ? `${humidity}%` : '—'}
            bg="bg-blue-50"
          />

          {/* Viento */}
          <MetricItem
            icon={<Wind size={15} className="text-teal-500" />}
            label="Viento"
            value={windSpeed !== undefined ? `${Math.round(windSpeed)} km/h` : '—'}
            bg="bg-teal-50"
          />

          {/* Visibilidad */}
          <MetricItem
            icon={<Eye size={15} className="text-purple-500" />}
            label="Visibilidad"
            value={visibilityKm !== null ? `${visibilityKm} km` : '—'}
            bg="bg-purple-50"
          />

          {/* Sensación */}
          <MetricItem
            icon={<Thermometer size={15} className="text-orange-500" />}
            label="Sensación"
            value={feelsLike !== undefined ? `${Math.round(feelsLike)} °C` : '—'}
            bg="bg-orange-50"
          />
        </div>

        {/* Impacto en conducción */}
        <DrivingImpactBanner conditionCode={conditionCode} windSpeed={windSpeed} visibility={visibilityKm} />
      </div>
    </div>
  );
};

// ─── Sub-componente: Métrica individual ────────────────────────────────────────
const MetricItem = ({ icon, label, value, bg }) => (
  <div className={`${bg} rounded-lg px-3 py-2.5 flex items-center gap-2`}>
    <div className="flex-shrink-0">{icon}</div>
    <div>
      <p className="text-xs text-gray-500 leading-none">{label}</p>
      <p className="text-sm font-bold text-gray-800 mt-0.5 tabular-nums">{value}</p>
    </div>
  </div>
);

// ─── Sub-componente: Banner de impacto en conducción ──────────────────────────
const DrivingImpactBanner = ({ conditionCode, windSpeed, visibility }) => {
  const code = Number(conditionCode);
  let level = 'low';
  let text  = 'Condiciones óptimas para la conducción.';

  if ((windSpeed && windSpeed > 70) || (visibility && visibility < 0.2)) {
    level = 'high';
    text  = 'Alerta: Condiciones adversas. Reducir velocidad.';
  } else if (
    (code >= 200 && code < 700) ||
    (windSpeed && windSpeed > 40) ||
    (visibility && visibility < 1)
  ) {
    level = 'medium';
    text  = 'Precaución: Visibilidad o viento reducidos.';
  }

  const styles = {
    low:    'bg-green-50  border-green-200  text-green-800',
    medium: 'bg-yellow-50 border-yellow-200 text-yellow-800',
    high:   'bg-red-50    border-red-200    text-red-800',
  };

  return (
    <div className={`mt-3 rounded-lg px-3 py-2 border text-xs font-medium ${styles[level]}`}>
      🛣 {text}
    </div>
  );
};

export default WeatherCard;
