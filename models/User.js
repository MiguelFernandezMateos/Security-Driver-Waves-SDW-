const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
    nombre: { type: String, required: true },
    email: { type: String, unique: true, required: true },
    password: { type: String, required: true },
    rol: { type: String, enum: ['usuario', 'policia', 'dgt', 'admin'], default: 'usuario' },
    createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('User', userSchema);