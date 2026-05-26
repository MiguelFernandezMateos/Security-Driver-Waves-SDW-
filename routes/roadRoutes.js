const express = require('express');
const router = express.Router();
const { getRoads } = require('../controllers/roadController');

// Ruta pública para listar las carreteras (GET /api/roads)
router.get('/', getRoads);

module.exports = router;
