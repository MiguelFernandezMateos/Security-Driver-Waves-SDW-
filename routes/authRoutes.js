const express = require('express');
const router = express.Router();
const { registerUser, loginUser } = require('../controllers/authController');

// Ruta para registrar (POST /api/auth/register)
router.post('/register', registerUser);

// Ruta para hacer login (POST /api/auth/login)
router.post('/login', loginUser);

module.exports = router;
