const express = require('express');
const router = express.Router();
const { getRoads, getRoadById } = require('../controllers/roadController');

// Ruta pública para listar las carreteras (GET /api/roads)
router.get('/', getRoads);

// Ruta pública para obtener una carretera por ID (GET /api/roads/:id)
router.get('/:id', getRoadById);

module.exports = router;
