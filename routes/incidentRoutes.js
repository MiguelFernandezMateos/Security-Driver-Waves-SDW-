const express = require('express');
const router = express.Router();
const { createIncident, getIncidents } = require('../controllers/incidentController');
const { protect } = require('../middlewares/authMiddleware');

// Ruta pública (o protegida, según prefieras) para ver los incidentes
router.get('/', getIncidents);

// Ruta PROTEGIDA: Solo los usuarios con token pueden hacer un POST aquí
router.post('/', protect, createIncident);

module.exports = router;
