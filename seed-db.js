const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
require('dotenv').config();

// Definición de Esquemas (deben coincidir con server.js)
const roadSchema = new mongoose.Schema({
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
});

const userSchema = new mongoose.Schema({
  nombre: String,
  email: { type: String, unique: true, required: true },
  password: { type: String, required: true },
  rol: { type: String, enum: ['usuario', 'policia', 'dgt', 'admin'], default: 'usuario' },
  createdAt: { type: Date, default: Date.now }
});

const Road = mongoose.model('Road', roadSchema);
const User = mongoose.model('User', userSchema);

async function seedDatabase() {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('Conectado a MongoDB Atlas');

    // 1. Limpiar colecciones (opcional, si quieres mantener la base de datos limpia)
    // await Road.deleteMany({});
    // await User.deleteMany({});
    // console.log('Colecciones antiguas eliminadas');

    // 3. Insertar Usuario Administrador Único
    console.log('Comprobando usuario administrador...');
    
    const adminExists = await User.findOne({ email: 'admin@sdw.com' });
    
    if (adminExists) {
      console.log('El administrador admin@sdw.com ya existe en la base de datos. No se harán cambios.');
    } else {
      console.log('Creando nuevo usuario administrador...');
      const hashedPassword = await bcrypt.hash('admin1234', 10);
      
      const adminUser = new User({
        nombre: 'Admin SDW',
        email: 'admin@sdw.com',
        password: hashedPassword,
        rol: 'admin' // Usando tu esquema exacto
      });
      
      await adminUser.save();
      console.log('¡Usuario administrador creado con éxito!');
      console.log('Email: admin@sdw.com | Contraseña: admin1234');
    }


    await mongoose.connection.close();
    console.log('Desconectado de MongoDB');
  } catch (error) {
    console.error('Error en el seed:', error);
    process.exit(1);
  }
}

seedDatabase();