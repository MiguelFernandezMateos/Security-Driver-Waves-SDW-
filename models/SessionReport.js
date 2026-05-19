const mongoose = require('mongoose');

const sessionReportSchema = new mongoose.Schema({
    carretera: { type: String, required: true },
    velocidadMedia: { type: Number, required: true },
    temperaturaMedia: { type: Number, required: true },
    fecha: { type: Date, default: Date.now }
});

module.exports = mongoose.model('SessionReport', sessionReportSchema);