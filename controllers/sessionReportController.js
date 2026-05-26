const SessionReport = require('../models/SessionReport');
const Road = require('../models/Road');
const { getWeather, getTrafficIncidents } = require('../utils/apiHelpers');

// Controlador que se ejecutará cuando el usuario cierre sesión (o pida guardar el estado)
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

        let temperature = 20;
        let incidentInfo = { accidentCount: 0, roadworksCount: 0, hasAccidents: false };

        if (road && road.coordenadas && road.coordenadas.coordinates && road.coordenadas.coordinates.length > 0) {
            // Extracción corregida para tu modelo (es un array de arrays [lon, lat])
            const lon = road.coordenadas.coordinates[0][0]; 
            const lat = road.coordenadas.coordinates[0][1];

            // Calculamos un Bounding Box (BBox) aproximado
            const offset = 0.05; 
            const minLon = lon - offset;
            const minLat = lat - offset;
            const maxLon = lon + offset;
            const maxLat = lat + offset;

            // Llamadas simultáneas (omitimos getTrafficData porque esos datos los provee el frontend)
            const [tempResult, incResult] = await Promise.all([
                getWeather(lat, lon),
                getTrafficIncidents(minLon, minLat, maxLon, maxLat)
            ]);

            if (tempResult !== null) temperature = tempResult;
            incidentInfo = incResult;
        }

        // Crear el nuevo reporte en la base de datos
        const newReport = new SessionReport({
            user: userId,
            road: road._id,
            temperature: temperature, 
            carVolume: data.carVolume || 0,
            averageSpeed: data.averageSpeed || 0,
            activeAccidents: incidentInfo.accidentCount,
            activeRoadworks: incidentInfo.roadworksCount,
            hasHazards: incidentInfo.hasAccidents || incidentInfo.roadworksCount > 0
        });

        await newReport.save();

        res.status(201).json({ 
            mensaje: 'Reporte de sesión guardado exitosamente', 
            datos: newReport 
        });

    } catch (error) {
        console.error("Error al crear el reporte de sesión:", error);
        res.status(500).json({ error: 'Error interno del servidor al procesar el cierre de sesión' });
    }
};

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
