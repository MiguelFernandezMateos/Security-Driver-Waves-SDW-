const Road = require('../models/Road');
const Incident = require('../models/Incident');

// ─── GET /api/roads ───────────────────────────────────────────────────────────
// Devuelve la lista de carreteras con los campos mapeados al formato del frontend
const getRoads = async (req, res) => {
    try {
        const { search } = req.query;
        // Permitimos buscar carreteras por nombre
        let filter = search ? { nombre: { $regex: search, $options: 'i' } } : {};

        // Buscamos las carreteras en la base de datos
        const roads = await Road.find(filter);

        // Contamos las incidencias abiertas para CADA carretera (por nombre)
        const roadNames = roads.map(r => r.nombre);
        const incidentCounts = await Incident.aggregate([
            { $match: { carretera: { $in: roadNames }, estado: 'abierto' } },
            { $group: { _id: '$carretera', count: { $sum: 1 } } }
        ]);

        // Creamos un mapa rápido: nombreCarretera → nº incidencias
        const incidentMap = {};
        incidentCounts.forEach(ic => { incidentMap[ic._id] = ic.count; });

        // Mapeamos cada documento de MongoDB al formato que espera el frontend
        const mappedRoads = roads.map(road => {
            // Extraer coordenadas del primer punto del LineString
            let lat = 40.4168, lng = -3.7038; // Fallback: Madrid centro
            if (road.coordenadas?.coordinates?.length > 0) {
                // El LineString guarda [longitud, latitud]
                const midIndex = Math.floor(road.coordenadas.coordinates.length / 2);
                const midPoint = road.coordenadas.coordinates[midIndex];
                lng = midPoint[0];
                lat = midPoint[1];
            }

            return {
                _id:           road._id,
                name:          road.nombre,                                    // Badge corto: "A-5"
                fullName:      `${road.tipo.charAt(0).toUpperCase() + road.tipo.slice(1)} ${road.nombre}`,  // "Autopista A-5"
                description:   road.ciudades?.length > 0 ? road.ciudades.join(' — ') : '',                 // "Madrid — Badajoz"
                avgSpeed:      road.velocidadMedia || 0,
                incidentCount: incidentMap[road.nombre] || 0,
                coordinates:   { lat, lng },
                length:        road.longitud ? `${road.longitud} km` : null,
                type:          road.tipo,
                // Campos originales que podría usar el backend interno
                temperature:   road.temperaturaActual,
                weather:       road.clima,
                congestion:    road.congestión,
                lastUpdated:   road.lastUpdated
            };
        });

        res.status(200).json(mappedRoads);
    } catch (error) {
        console.error("Error al obtener carreteras:", error);
        res.status(500).json({ error: 'Error interno al obtener las carreteras' });
    }
};

// ─── GET /api/roads/:id ───────────────────────────────────────────────────────
// Devuelve una carretera individual con los campos mapeados
const getRoadById = async (req, res) => {
    try {
        const road = await Road.findById(req.params.id);
        if (!road) {
            return res.status(404).json({ error: 'Carretera no encontrada' });
        }

        // Contar incidencias abiertas para esta carretera
        const incidentCount = await Incident.countDocuments({
            carretera: road.nombre,
            estado: 'abierto'
        });

        // Coordenadas del punto medio del LineString
        let lat = 40.4168, lng = -3.7038;
        if (road.coordenadas?.coordinates?.length > 0) {
            const midIndex = Math.floor(road.coordenadas.coordinates.length / 2);
            const midPoint = road.coordenadas.coordinates[midIndex];
            lng = midPoint[0];
            lat = midPoint[1];
        }

        res.status(200).json({
            _id:           road._id,
            name:          road.nombre,
            fullName:      `${road.tipo.charAt(0).toUpperCase() + road.tipo.slice(1)} ${road.nombre}`,
            description:   road.ciudades?.length > 0 ? road.ciudades.join(' — ') : '',
            avgSpeed:      road.velocidadMedia || 0,
            incidentCount,
            coordinates:   { lat, lng },
            length:        road.longitud ? `${road.longitud} km` : null,
            type:          road.tipo,
            temperature:   road.temperaturaActual,
            weather:       road.clima,
            congestion:    road.congestión,
            lastUpdated:   road.lastUpdated
        });
    } catch (error) {
        console.error("Error al obtener carretera por ID:", error);
        res.status(500).json({ error: 'Error interno al obtener la carretera' });
    }
};

module.exports = { getRoads, getRoadById };
