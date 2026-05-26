const Road = require('../models/Road');

const getRoads = async (req, res) => {
    try {
        const { search } = req.query;
        // Permitimos buscar carreteras por nombre, tal y como lo tenías antes
        let filter = search ? { nombre: { $regex: search, $options: 'i' } } : {};
        
        // Buscamos las carreteras en la base de datos
        const roads = await Road.find(filter);
        res.status(200).json(roads);
    } catch (error) {
        console.error("Error al obtener carreteras:", error);
        res.status(500).json({ error: 'Error interno al obtener las carreteras' });
    }
};

module.exports = { getRoads };
