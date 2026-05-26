const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
    nombre: { type: String, required: true },
    email: { type: String, unique: true, required: true },
    password: { type: String, required: true },
    createdAt: { type: Date, default: Date.now }
});

// Hashear la contraseña antes de guardar el usuario
userSchema.pre('save', async function () {
    const user = this;

    // Solo hashear si la contraseña ha sido modificada (o es nueva)
    // Si no se modificó, simplemente hacemos un return para salir de la función
    if (!user.isModified('password')) return;

    // Generamos la sal y el hash con await
    const salt = await bcrypt.genSalt(10);
    const hash = await bcrypt.hash(user.password, salt);

    // Asignamos la nueva contraseña encriptada
    user.password = hash;

});

// Método para comparar contraseñas
userSchema.methods.comparePassword = async function (candidatePassword) {
    return await bcrypt.compare(candidatePassword, this.password);
};

module.exports = mongoose.model('User', userSchema);