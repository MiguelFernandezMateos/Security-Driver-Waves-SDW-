const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const axios = require('axios');
require('dotenv').config();

const app = express();
app.use(cors());
// Aumentamos el límite para recibir paquetes de estadísticas de cierre de sesión
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// Conexión a MongoDB
mongoose.connect(process.env.MONGO_URI)
    .then(() => console.log('SDW conectado a MongoDB Atlas'))
    .catch(err => console.error('Error de conexión:', err));

// ==================== ESQUEMAS ====================

const User = mongoose.model('User', new mongoose.Schema({
    nombre: String,
    email: { type: String, unique: true, required: true },
    password: { type: String, required: true },
    rol: { type: String, enum: ['usuario', 'policia', 'dgt', 'admin'], default: 'usuario' },
    createdAt: { type: Date, default: Date.now }
}));

const Road = mongoose.model('Road', new mongoose.Schema({
    nombre: { type: String, required: true },
    tipo: { type: String, enum: ['autopista', 'nacional', 'regional', 'local'], required: true },
    coordenadas: {
        type: { type: String, enum: ['LineString'], default: 'LineString' },
        coordinates: [[Number]]
    },
    longitud: Number,
    ciudades: [String],
    velocidadMedia: Number,
    congestión: Number,
    temperaturaActual: Number,
    clima: String,
    lastUpdated: { type: Date, default: Date.now }
}));

const Incident = mongoose.model('Incident', new mongoose.Schema({
    carretera: { type: String, required: true },
    tipo: { type: String, enum: ['accidente', 'congestión', 'obra', 'condiciones_meteorológicas', 'otro'], required: true },
    descripcion: { type: String, required: true },
    ubicacion: {
        type: { type: String, enum: ['Point'], default: 'Point' },
        coordinates: [Number]
    },
    reportadoPor: String,
    estado: { type: String, enum: ['abierto', 'en_revisión', 'cerrado'], default: 'abierto' },
    gravedad: { type: String, enum: ['baja', 'media', 'alta'], default: 'media' },
    fecha: { type: Date, default: Date.now }
}));

const SessionReport = mongoose.model('SessionReport', new mongoose.Schema({
    carretera: String,
    velocidadMedia: Number,
    temperaturaMedia: Number,
    duracionSesion: Number, // En segundos
    fecha: { type: Date, default: Date.now }
}));

// ==================== MIDDLEWARE ====================

const JWT_SECRET = process.env.JWT_SECRET || 'tu-secreto-super-seguro';

const verifyToken = (req, res, next) => {
    const token = req.headers.authorization?.split(' ')[1];
    if (!token) return res.status(401).json({ error: 'Acceso denegado' });
    try {
        req.user = jwt.verify(token, JWT_SECRET);
        next();
    } catch (error) {
        res.status(401).json({ error: 'Token inválido' });
    }
};

// ==================== RUTAS ====================

// --- AUTH ---
app.post('/api/auth/register', async (req, res) => {
    try {
        const { nombre, email, password, rol } = req.body;
        const hashedPassword = await bcrypt.hash(password, 10);
        const user = new User({ nombre, email, password: hashedPassword, rol });
        await user.save();
        res.json({ status: 'Usuario registrado' });
    } catch (error) {
        res.status(500).json({ error: 'Error al registrar' });
    }
});

app.post('/api/auth/login', async (req, res) => {
    try {
        const { email, password } = req.body;
        const user = await User.findOne({ email });
        if (!user || !(await bcrypt.compare(password, user.password))) {
            return res.status(401).json({ error: 'Credenciales inválidas' });
        }
        const token = jwt.sign({ id: user._id, email: user.email, rol: user.rol }, JWT_SECRET, { expiresIn: '24h' });
        res.json({ token, user: { nombre: user.nombre, rol: user.rol } });
    } catch (error) {
        res.status(500).json({ error: 'Error en login' });
    }
});

// --- CARRETERAS ---
app.get('/api/roads', async (req, res) => {
    try {
        const { search } = req.query;
        let filter = search ? { nombre: { $regex: search, $options: 'i' } } : {};
        const roads = await Road.find(filter);
        res.json(roads);
    } catch (error) {
        res.status(500).json({ error: 'Error al obtener carreteras' });
    }
});

// --- INCIDENCIAS ---
app.post('/api/incidents', verifyToken, async (req, res) => {
    try {
        const incident = new Incident({ ...req.body, reportadoPor: req.user.email });
        await incident.save();
        res.json({ status: 'Incidencia guardada' });
    } catch (error) {
        res.status(500).json({ error: 'Error al guardar incidencia' });
    }
});

app.get('/api/incidents', async (req, res) => {
    const incidents = await Incident.find().sort({ fecha: -1 });
    res.json(incidents);
});

// --- ESTADÍSTICAS DE SESIÓN (CRÍTICO PARA CIERRE DE PÁGINA) ---
// Quitamos verifyToken temporalmente para permitir que navigator.sendBeacon funcione sin problemas de headers
app.post('/api/session-stats', async (req, res) => {
    try {
        // navigator.sendBeacon envía datos como texto plano a veces, lo manejamos:
        let data = req.body;
        if (typeof data === 'string') data = JSON.parse(data);

        const report = new SessionReport({
            carretera: data.carretera,
            velocidadMedia: data.velocidadMedia,
            temperaturaMedia: data.temperaturaMedia,
            duracionSesion: data.duracionSesion
        });
        await report.save();
        res.status(200).send('Estadísticas guardadas');
    } catch (error) {
        console.error("Error al guardar stats:", error);
        res.status(500).send('Error');
    }
});

// --- CLIMA EXTERNO ---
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
app.listen(PORT, () => console.log(`🚀 SDW API activa en el puerto ${PORT}`));