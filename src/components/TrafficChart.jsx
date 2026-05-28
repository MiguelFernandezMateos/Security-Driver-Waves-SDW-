import {
  LineChart, Line, XAxis, YAxis, CartesianGrid,
  Tooltip, Legend, ResponsiveContainer,
} from 'recharts';
import { BarChart3, Activity } from 'lucide-react';

// ─── Colores corporativos ─────────────────────────────────────────────────────
const COLOR_SPEED  = '#1e3a8a';   // azul profundo (blue-900)
const COLOR_VOLUME = '#14b8a6';   // teal-500

// ─── Tooltip personalizado ────────────────────────────────────────────────────
const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-white/95 backdrop-blur-sm border border-gray-200 rounded-xl shadow-xl px-4 py-3 text-xs">
      <p className="font-bold text-gray-700 mb-2 border-b border-gray-100 pb-1.5">{label}</p>
      {payload.map((p) => (
        <div key={p.dataKey} className="flex items-center gap-2 mb-1 last:mb-0">
          <span
            className="w-2.5 h-2.5 rounded-full flex-shrink-0 shadow-sm"
            style={{ background: p.color }}
          />
          <span className="text-gray-500">{p.name}:</span>
          <span className="font-bold text-gray-800 tabular-nums ml-auto">{p.value}</span>
        </div>
      ))}
    </div>
  );
};

/**
 * TrafficChart — Gráfica interactiva de doble eje (Velocidad + Volumen)
 *
 * Props:
 *  - speedHistory: Array<{ hora: string, velocidad: number, volumen: number }>
 *  - loading:      boolean — Muestra skeleton mientras se cargan los datos
 */
const TrafficChart = ({ speedHistory, loading = false }) => {

  const renderContent = () => {
    // ── Skeleton de carga ───────────────────────────────────────────────────────
    if (loading) {
      return (
        <div className="h-[350px] bg-gray-50 rounded-lg animate-pulse flex items-end gap-1.5 px-8 pb-8 pt-12">
          {[...Array(12)].map((_, i) => (
            <div
              key={i}
              className="flex-1 bg-gray-200 rounded-t-md"
              style={{ height: `${25 + Math.random() * 60}%` }}
            />
          ))}
        </div>
      );
    }

    // ── Estado vacío elegante ───────────────────────────────────────────────────
    if (!speedHistory || speedHistory.length === 0) {
      return (
        <div className="h-[350px] flex flex-col items-center justify-center text-center rounded-lg
                        bg-gradient-to-b from-blue-50/60 to-white border border-dashed border-blue-200/60">
          <div className="w-16 h-16 rounded-2xl bg-blue-100/80 flex items-center justify-center mb-4 shadow-sm">
            <BarChart3 size={28} className="text-blue-400 animate-pulse" />
          </div>
          <p className="text-sm font-semibold text-gray-700 mb-1">
            Recopilando datos históricos...
          </p>
          <p className="text-xs text-gray-400 max-w-xs leading-relaxed">
            Los datos de evolución horaria aparecerán aquí automáticamente una vez que el sistema
            acumule suficientes registros de tráfico.
          </p>
          <div className="mt-5 flex items-center gap-2">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-blue-400 opacity-75" />
              <span className="relative inline-flex rounded-full h-2 w-2 bg-blue-500" />
            </span>
            <span className="text-xs text-blue-500 font-medium">Monitorización activa</span>
          </div>
        </div>
      );
    }

    // ── Gráfica de doble eje ────────────────────────────────────────────────────
    return (
      <ResponsiveContainer width="100%" height={350}>
        <LineChart data={speedHistory} margin={{ top: 10, right: 10, left: -5, bottom: 5 }}>

          {/* Grid — solo líneas horizontales para no saturar */}
          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f0f0f0" />

          {/* Eje X — horas */}
          <XAxis
            dataKey="hora"
            tick={{ fontSize: 11, fill: '#9ca3af', fontWeight: 500 }}
            axisLine={{ stroke: '#e5e7eb' }}
            tickLine={false}
            dy={6}
          />

          {/* Eje Y izquierdo — Velocidad (km/h) */}
          <YAxis
            yAxisId="left"
            orientation="left"
            domain={[0, 'auto']}
            tick={{ fontSize: 10, fill: '#9ca3af' }}
            axisLine={false}
            tickLine={false}
            unit=" km/h"
            width={68}
          />

          {/* Eje Y derecho — Volumen (veh/h) */}
          <YAxis
            yAxisId="right"
            orientation="right"
            domain={[0, 'auto']}
            tick={{ fontSize: 10, fill: '#9ca3af' }}
            axisLine={false}
            tickLine={false}
            unit=" veh/h"
            width={72}
          />

          {/* Tooltip personalizado */}
          <Tooltip content={<CustomTooltip />} />

          {/* Leyenda */}
          <Legend
            wrapperStyle={{ fontSize: '11px', paddingTop: '12px' }}
            iconType="circle"
            iconSize={8}
          />

          {/* Línea de velocidad */}
          <Line
            yAxisId="left"
            type="monotone"
            dataKey="velocidad"
            name="Vel. media (km/h)"
            stroke={COLOR_SPEED}
            strokeWidth={2.5}
            dot={{ r: 3.5, fill: COLOR_SPEED, strokeWidth: 0 }}
            activeDot={{ r: 6, strokeWidth: 2.5, stroke: '#fff', fill: COLOR_SPEED }}
          />

          {/* Línea de volumen */}
          <Line
            yAxisId="right"
            type="monotone"
            dataKey="volumen"
            name="Volumen (veh/h)"
            stroke={COLOR_VOLUME}
            strokeWidth={2}
            strokeDasharray="6 3"
            dot={{ r: 3, fill: COLOR_VOLUME, strokeWidth: 0 }}
            activeDot={{ r: 5, strokeWidth: 2, stroke: '#fff', fill: COLOR_VOLUME }}
          />
        </LineChart>
      </ResponsiveContainer>
    );
  };

  return (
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
      
      {renderContent()}
    </div>
  );
};

export default TrafficChart;
