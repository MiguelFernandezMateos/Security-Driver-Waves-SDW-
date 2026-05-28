const SessionReport = require('../models/SessionReport');
const Road = require('../models/Road');
const Incident = require('../models/Incident');
const { getWeatherFull, getTrafficData, getTrafficIncidents } = require('../utils/apiHelpers');

// ─── Helper: Genera speedHistory simulado (12 horas) ──────────────────────────
// Como no hay historial temporal real en la BD, generamos datos coherentes
// basados en la velocidad y volumen actuales para que la gráfica del TFG funcione.
const generateSpeedHistory = (currentSpeed, currentVolume) => {
    const history = [];
    const now = new Date();

    for (let i = 11; i >= 0; i--) {
        const hour = new Date(now.getTime() - i * 60 * 60 * 1000);
        const hourStr = hour.toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' });

        // Variaciones realistas según la hora del día
        const hourOfDay = hour.getHours();
        let speedFactor = 1.0;
        let volumeFactor = 1.0;

        // Horas punta: 7-9 y 17-19 → más tráfico, menos velocidad
        if ((hourOfDay >= 7 && hourOfDay <= 9) || (hourOfDay >= 17 && hourOfDay <= 19)) {
            speedFactor = 0.65 + Math.random() * 0.15;   // 65%–80% de la velocidad
            volumeFactor = 1.3 + Math.random() * 0.4;     // 130%–170% del volumen
        }
        // Horas valle: 0-6 → poco tráfico, alta velocidad
        else if (hourOfDay >= 0 && hourOfDay <= 6) {
            speedFactor = 1.05 + Math.random() * 0.1;     // 105%–115%
            volumeFactor = 0.2 + Math.random() * 0.2;     // 20%–40%
        }
        // Resto del día: variaciones moderadas
        else {
            speedFactor = 0.85 + Math.random() * 0.2;     // 85%–105%
            volumeFactor = 0.7 + Math.random() * 0.3;     // 70%–100%
        }

        history.push({
            hora:      hourStr,
            velocidad: Math.round(currentSpeed * speedFactor),
            volumen:   Math.round(currentVolume * volumeFactor)
        });
    }

    return history;
};

// ─── POST /api/sessions ───────────────────────────────────────────────────────
// Genera un reporte fusionado: clima + tráfico + incidentes + historial
// El frontend (RoadDashboard.jsx) espera recibir directamente este objeto.
const createSessionReport = async (req, res) => {
    try {
        // Manejo por si los datos vienen como texto plano (típico de sendBeacon)
        let data = req.body;
        if (typeof data === 'string') data = JSON.parse(data);

        // Si pasamos por 'protect', tenemos req.user.id. Si no, usamos el del body
        const userId = req.user ? req.user.id : data.user;
        const roadId = data.roadId || data.road;

        if (!roadId) {
            return res.status(400).json({ error: 'Falta el ID de la carretera' });
        }

        const road = await Road.findById(roadId);
        if (!road) {
            return res.status(404).json({ error: 'Carretera no encontrada en la base de datos' });
        }

        // ── Preparar datos por defecto ────────────────────────────────────────
        let weatherData = null;
        let trafficData = { averageSpeed: 0, carVolume: 0 };
        let incidentInfo = { hasAccidents: false, accidentCount: 0, jamCount: 0, roadworksCount: 0, totalIncidents: 0, details: [] };

        // ── Llamadas a APIs externas ──────────────────────────────────────────
        if (road.coordenadas?.coordinates?.length > 0) {
            // Punto medio del LineString para mayor precisión
            const midIndex = Math.floor(road.coordenadas.coordinates.length / 2);
            const lon = road.coordenadas.coordinates[midIndex][0];
            const lat = road.coordenadas.coordinates[midIndex][1];

            // Bounding Box para incidencias
            const offset = 0.05;
            const minLon = lon - offset;
            const minLat = lat - offset;
            const maxLon = lon + offset;
            const maxLat = lat + offset;

            // Llamadas simultáneas a las 3 APIs
            const [weatherResult, trafficResult, incResult] = await Promise.all([
                getWeatherFull(lat, lon),
                getTrafficData(lat, lon),
                getTrafficIncidents(minLon, minLat, maxLon, maxLat)
            ]);

            if (weatherResult) weatherData = weatherResult;
            trafficData = trafficResult;
            incidentInfo = incResult;
        }

        // ── Obtener incidencias de la Base de Datos Local ─────────────────────
        // Para que las incidencias de cada subpágina coincidan con las del home
        const localIncidents = await Incident.find({ carretera: road.nombre, estado: 'abierto' });
        
        // ── Mapear incidencias locales al formato del frontend (IncidentList.jsx) ─────
        const mappedIncidents = localIncidents.map(inc => {
            return {
                _id:         inc._id,
                type:        inc.tipo,
                description: inc.descripcion,
                location:    road.nombre,
                delay:       null,
                roadName:    road.nombre
            };
        });

        // ── Generar historial de velocidad para la gráfica (Recharts) ─────────
        const speedHistory = generateSpeedHistory(
            trafficData.averageSpeed || road.velocidadMedia || 90,
            trafficData.carVolume || 800
        );

        // ── Guardar el reporte en MongoDB (para historial futuro) ─────────────
        const newReport = new SessionReport({
            user:            userId,
            road:            road._id,
            temperature:     weatherData?.temperature || road.temperaturaActual || 20,
            carVolume:       trafficData.carVolume || 0,
            averageSpeed:    trafficData.averageSpeed || 0,
            activeAccidents: incidentInfo.accidentCount,
            activeRoadworks: incidentInfo.roadworksCount,
            hasHazards:      incidentInfo.hasAccidents || incidentInfo.roadworksCount > 0
        });

        await newReport.save();

        // ── Respuesta fusionada: exactamente lo que espera RoadDashboard.jsx ──
        res.status(201).json({
            // Objeto meteorológico completo → WeatherCard
            weather: weatherData || {
                description:   road.clima || 'Sin datos',
                conditionCode: 800,
                temperature:   road.temperaturaActual || 20,
                feelsLike:     road.temperaturaActual || 20,
                humidity:      50,
                windSpeed:     0,
                visibility:    10000,
                cityName:      road.nombre
            },
            // Datos de tráfico → KPIs + TrafficStatsCard
            carVolume: trafficData.carVolume,
            avgSpeed:  trafficData.averageSpeed,
            // Incidencias formateadas → IncidentList
            incidents: mappedIncidents,
            // Historial horario → Gráfica Recharts
            speedHistory,
            // Metadata del reporte guardado
            _reportId: newReport._id,
            savedAt:   newReport.date
        });

    } catch (error) {
        console.error("Error al crear el reporte de sesión:", error);
        res.status(500).json({ error: 'Error interno del servidor al procesar la sesión' });
    }
};

// ─── GET /api/sessions/:roadId ────────────────────────────────────────────────
// Controlador para obtener el historial (ideal para el dashboard del frontend)
const getSessionReportsByRoad = async (req, res) => {
    try {
        const { roadId } = req.params;

        // Buscamos los reportes usando 'nombre email' en lugar de 'username' para coincidir con tu esquema
        const reports = await SessionReport.find({ road: roadId })
            .populate('user', 'nombre email')
            .sort({ date: -1 }) // Ordenados del más reciente al más antiguo
            .limit(20); // Limitamos a los últimos 20 para no saturar

        res.status(200).json(reports);
    } catch (error) {
        res.status(500).json({ error: 'Error al obtener los reportes' });
    }
};

module.exports = { createSessionReport, getSessionReportsByRoad };
