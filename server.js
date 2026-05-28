const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const axios = require('axios');
const { getWeather, getTrafficIncidents } = require('./utils/apiHelpers');
const authRoutes = require('./routes/authRoutes');
const incidentRoutes = require('./routes/incidentRoutes');
const sessionReportRoutes = require('./routes/sessionReportRoutes');
const roadRoutes = require('./routes/roadRoutes');
require('dotenv').config();

const app = express();
// Configuración de orígenes permitidos
const corsOptions = {
  origin: [
    'http://localhost:5173',                        // Desarrollo local
    'https://security-driver-waves-sdw.vercel.app'  // Producción en Vercel
  ],
  credentials: true, // Necesario para cookies / tokens JWT en cabeceras
};
app.use(cors(corsOptions));
// Aumentamos el límite para recibir paquetes de estadísticas de cierre de sesión
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// Conexión a MongoDB
mongoose.connect(process.env.MONGO_URI)
    .then(() => console.log('SDW conectado a MongoDB Atlas'))
    .catch(err => console.error('Error de conexión:', err));

// ==================== MIDDLEWARE ====================
// El middleware de autenticación (protect) ahora vive en middlewares/authMiddleware.js

// ==================== RUTAS ====================

// --- AUTH ---
app.use('/api/auth', authRoutes);

// --- CARRETERAS ---
app.use('/api/roads', roadRoutes);

// --- INCIDENCIAS ---
app.use('/api/incidents', incidentRoutes);

// --- ESTADÍSTICAS DE SESIÓN (REFACTORIZADO A MVC) ---
app.use('/api/sessions', sessionReportRoutes);

// --- CLIMA ---
app.get('/api/weather', async (req, res) => {
    try {
        const { lat, lon } = req.query;
        if (!lat || !lon) {
            return res.status(400).json({ error: "Faltan parámetros lat y lon" });
        }

        const temperature = await getWeather(lat, lon);
        if (temperature === null) {
            return res.status(502).json({ error: "No se pudo obtener el clima real" });
        }

        res.json({ temperature });
    } catch (error) {
        console.error("Error en /api/weather:", error);
        res.status(500).json({ error: "Error interno" });
    }
});

// --- CLIMA EXTERNO (ANTIGUO) ---
app.get('/api/external/weather', async (req, res) => {
    try {
        const apiKey = process.env.OPENWEATHER_API_KEY;
        // Coordenadas de Madrid (centro)
        const lat = 40.4168;
        const lon = -3.7038;

        const response = await axios.get(
            `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&appid=${apiKey}&units=metric&lang=es`
        );

        res.json({
            temperatura: Math.round(response.data.main.temp),
            clima: response.data.weather[0].description,
            icon: response.data.weather[0].icon, // Para mostrar el solecito/nube en el front
            humedad: response.data.main.humidity
        });
    } catch (error) {
        console.error("Error OpenWeather:", error.message);
        res.status(500).json({ error: "No se pudo obtener el clima real" });
    }
});

// ==================== INICIAR SERVIDOR ====================
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`SDW API activa en el puerto ${PORT}`));