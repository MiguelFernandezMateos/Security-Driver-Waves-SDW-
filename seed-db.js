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

    console.log('No se han insertado carreteras de prueba. El sistema usará la información real de la base de datos.');

    // 3. Insertar Usuarios (Comentado para evitar insertar datos de prueba)
    // const hashedPassword = await bcrypt.hash('sdw123', 10);
    // const sampleUsers = [ ... ];
    // const usersResult = await User.insertMany(sampleUsers);
    // console.log(`${usersResult.length} usuarios de control insertados`);

    console.log('\n--- SCRIPT DE SEED MODIFICADO ---');
    console.log('Se han desactivado las inserciones de prueba.');
    console.log('El sistema usará exclusivamente la información existente en la base de datos.');
    console.log('---------------------------------\n');

    await mongoose.connection.close();
    console.log('Desconectado de MongoDB');
  } catch (error) {
    console.error('Error en el seed:', error);
    process.exit(1);
  }
}

seedDatabase();