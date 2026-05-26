const express = require('express');
const router = express.Router();
const { createSessionReport, getSessionReportsByRoad } = require('../controllers/sessionReportController');
const { protect } = require('../middlewares/authMiddleware');

// Ruta PROTEGIDA: Guarda el estado de la carretera al cerrar sesión o solicitarlo
// Nota: Si el frontend usa navigator.sendBeacon, esta ruta fallará si exige token en cabecera.
// Por si acaso, la dejamos protegida tal y como pediste, pero si tienes problemas al cerrar
// pestaña, tendrás que hacer que el frontend use fetch() con { keepalive: true } y las cabeceras.
router.post('/', protect, createSessionReport);

// Ruta Pública (o protegida, como prefieras): Obtiene el historial para el dashboard
router.get('/:roadId', getSessionReportsByRoad);

module.exports = router;
