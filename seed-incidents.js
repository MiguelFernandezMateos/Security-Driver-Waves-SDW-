const mongoose = require('mongoose');
require('dotenv').config();

const Road = require('./models/Road');
const Incident = require('./models/Incident');
const User = require('./models/User');

async function seedIncidents() {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('Conectado a MongoDB Atlas');

    // Buscar el usuario administrador para asignarle la autoría de las incidencias
    const adminUser = await User.findOne({ email: 'admin@sdw.com' });
    if (!adminUser) {
      console.error(' Error: No se encontró el usuario administrador (admin@sdw.com). Ejecuta primero seed-db.js');
      process.exit(1);
    }

    // Buscar carreteras para inyectar incidencias (A-5 y M-30 por ejemplo, o las dos primeras que existan)
    const roads = await Road.find().limit(2);
    if (roads.length === 0) {
      console.error(' Error: No hay carreteras en la base de datos.');
      process.exit(1);
    }

    const road1 = roads[0];
    const road2 = roads.length > 1 ? roads[1] : roads[0];

    // Limpiar incidencias previas para no acumular basura (opcional)
    await Incident.deleteMany({});
    console.log('Incidencias anteriores eliminadas.');

    // Crear incidencias mock
    const incidentsToInsert = [
      {
        carretera: road1.nombre,
        tipo: 'accidente',
        descripcion: `Accidente grave en la ${road1.nombre}. Dos carriles cortados.`,
        ubicacion: {
          type: 'Point',
          coordinates: road1.coordenadas?.coordinates?.length > 0 ? road1.coordenadas.coordinates[0] : [-3.7038, 40.4168]
        },
        user: adminUser._id,
        estado: 'abierto',
        gravedad: 'alta'
      },
      {
        carretera: road2.nombre,
        tipo: 'obra',
        descripcion: `Obras de mantenimiento nocturno en la ${road2.nombre}. Tráfico lento.`,
        ubicacion: {
          type: 'Point',
          coordinates: road2.coordenadas?.coordinates?.length > 0 ? road2.coordenadas.coordinates[Math.floor(road2.coordenadas.coordinates.length / 2)] : [-3.7038, 40.4168]
        },
        user: adminUser._id,
        estado: 'abierto',
        gravedad: 'media'
      }
    ];

    await Incident.insertMany(incidentsToInsert);
    console.log(`Éxito! Se han insertado ${incidentsToInsert.length} incidencias falsas.`);
    console.log(`Carreteras afectadas: ${road1.nombre} y ${road2.nombre}`);

    await mongoose.connection.close();
    console.log('Desconectado de MongoDB');
  } catch (error) {
    console.error('❌ Error en el seed de incidencias:', error);
    process.exit(1);
  }
}

seedIncidents();
