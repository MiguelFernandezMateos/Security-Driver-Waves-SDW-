const Incident = require('../models/Incident');

// Crear un nuevo reporte de incidencia
const createIncident = async (req, res) => {
    try {
        // En lugar de requerir solo subject y description, pasamos todo el body 
        // para respetar el esquema completo (carretera, tipo, descripcion, etc.)
        const { carretera, tipo, descripcion } = req.body;

        // Validamos al menos los campos clave
        if (!carretera || !tipo || !descripcion) {
            return res.status(400).json({ error: 'Por favor, incluye la carretera, el tipo y la descripción' });
        }

        // Creamos el incidente. Fíjate que 'req.user.id' viene del authMiddleware
        const newIncident = new Incident({
            ...req.body,
            user: req.user.id
        });

        await newIncident.save();

        res.status(201).json({ 
            mensaje: 'Incidente reportado correctamente', 
            incidente: newIncident 
        });

    } catch (error) {
        console.error("Error al crear incidente:", error);
        res.status(500).json({ error: 'Error interno del servidor al crear el incidente' });
    }
};

// Obtener todos los incidentes (útil para listarlos luego en el mapa)
const getIncidents = async (req, res) => {
    try {
        // Usamos .populate para traer los datos del usuario (nombre, email) junto con el ID
        const incidents = await Incident.find().populate('user', 'nombre email').sort({ fecha: -1 });
        res.status(200).json(incidents);
    } catch (error) {
        res.status(500).json({ error: 'Error al obtener los incidentes' });
    }
};

module.exports = { createIncident, getIncidents };
