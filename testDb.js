const mongoose = require('mongoose');
const User = require('./models/User');
require('dotenv').config();

async function testSave() {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    const u = new User({ nombre: 'Test', email: 'test_db@example.com', password: 'abc' });
    await u.save();
    console.log('Saved successfully');
  } catch(e) {
    console.error('Error saving:', e);
  } finally {
    mongoose.disconnect();
  }
}
testSave();
