const mongoose = require('mongoose');

const incidentSchema = new mongoose.Schema({
    carretera: { type: String, required: true },
    tipo: { type: String, enum: ['accidente', 'congestión', 'obra', 'condiciones_meteorológicas', 'otro'], required: true },
    descripcion: { type: String, required: true },
    ubicacion: {
        type: { type: String, enum: ['Point'], default: 'Point' },
        coordinates: [Number] // [longitud, latitud]
    },
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true }, // Relación con el modelo User
    estado: { type: String, enum: ['abierto', 'en_revisión', 'cerrado'], default: 'abierto' },
    gravedad: { type: String, enum: ['baja', 'media', 'alta'], default: 'media' },
    fecha: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Incident', incidentSchema);