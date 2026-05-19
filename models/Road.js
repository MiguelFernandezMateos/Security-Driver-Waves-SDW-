const mongoose = require('mongoose');

const roadSchema = new mongoose.Schema({
    nombre: { type: String, required: true },
    tipo: { type: String, enum: ['autopista', 'nacional', 'regional', 'local'], required: true },
    coordenadas: {
        type: { type: String, enum: ['LineString'], default: 'LineString' },
        coordinates: [[Number]] // Formato [longitud, latitud]
    },
    longitud: Number,
    ciudades: [String],
    velocidadMedia: { type: Number, default: 0 },
    congestión: { type: Number, default: 0 },
    temperaturaActual: { type: Number, default: 20 },
    clima: { type: String, default: 'Despejado' },
    lastUpdated: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Road', roadSchema);