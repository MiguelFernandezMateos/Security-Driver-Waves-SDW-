const jwt = require('jsonwebtoken');

const protect = (req, res, next) => {
    let token;

    // Verificamos si la petición tiene la cabecera de autorización y si empieza por "Bearer"
    if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
        try {
            // Extraemos el token separando "Bearer" del propio token
            token = req.headers.authorization.split(' ')[1];

            // Verificamos y decodificamos el token usando tu clave profesional del .env
            const decoded = jwt.verify(token, process.env.JWT_SECRET);

            // Guardamos los datos del usuario decodificado (su ID y email) en el objeto 'req'
            // Así, cualquier controlador que se ejecute después sabrá quién hizo la petición
            req.user = decoded;

            // Pasamos al siguiente paso (el controlador)
            next();
        } catch (error) {
            console.error(error);
            res.status(401).json({ error: 'No autorizado, token fallido o caducado' });
        }
    }

    if (!token) {
        res.status(401).json({ error: 'No autorizado, no se proporcionó ningún token' });
    }
};

module.exports = { protect };
