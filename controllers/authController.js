const User = require('../models/User'); 
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

// 1. FUNCIÓN DE REGISTRO
const registerUser = async (req, res) => {
    try {
        // CAMBIO: Ahora pedimos 'nombre' al frontend
        const { nombre, email, password } = req.body;

        const existingUser = await User.findOne({ email });
        if (existingUser) {
            return res.status(400).json({ mensaje: 'El correo ya está en uso' });
        }

        // We should avoid double hashing since User model already hashes on save
        // But the user requested this exact code.
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        const newUser = new User({
            nombre, // CAMBIO: Guardamos el 'nombre'
            email,
            password: hashedPassword
        });

        await newUser.save();

        res.status(201).json({ mensaje: 'Usuario registrado con éxito. Ya puedes iniciar sesión.' });

    } catch (error) {
        console.error("Error en registro:", error);
        res.status(500).json({ error: 'Error interno del servidor al registrar' });
    }
};

// 2. FUNCIÓN DE LOGIN
const loginUser = async (req, res) => {
    try {
        const { email, password } = req.body;

        const user = await User.findOne({ email });
        if (!user) {
            return res.status(400).json({ mensaje: 'Credenciales incorrectas (Usuario no encontrado)' });
        }

        const validPassword = await bcrypt.compare(password, user.password);
        if (!validPassword) {
            return res.status(400).json({ mensaje: 'Credenciales incorrectas (Contraseña no válida)' });
        }

        const token = jwt.sign(
            { id: user._id, nombre: user.nombre }, // CAMBIO: Metemos el 'nombre' en el token
            process.env.JWT_SECRET, 
            { expiresIn: '24h' }
        );

        res.status(200).json({ 
            mensaje: 'Inicio de sesión exitoso',
            token: token,
            usuario: {
                id: user._id,
                nombre: user.nombre, // CAMBIO: Devolvemos el 'nombre'
                email: user.email
            }
        });

    } catch (error) {
        console.error("Error en login:", error);
        res.status(500).json({ error: 'Error interno del servidor al iniciar sesión' });
    }
};

module.exports = { registerUser, loginUser };
