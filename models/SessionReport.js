const mongoose = require('mongoose');

const sessionReportSchema = new mongoose.Schema({
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    road: { type: mongoose.Schema.Types.ObjectId, ref: 'Road', required: true }, // Relación con la carretera
    temperature: { type: Number, required: true },
    carVolume: { type: Number, required: true },
    averageSpeed: { type: Number, required: true },
    // --- NUEVOS CAMPOS AÑADIDOS ---
    activeAccidents: { type: Number, default: 0 },
    activeRoadworks: { type: Number, default: 0 },
    hasHazards: { type: Boolean, default: false }, // ¿Hay peligro en la zona?
    // ------------------------------
    date: { type: Date, default: Date.now }
});

module.exports = mongoose.model('SessionReport', sessionReportSchema);