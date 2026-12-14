const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
    firstName: { type: String, required: [true, "First name is required."] },
    lastName: { type: String, required: [true, "Last name is required."] },
    email: {
        type: String,
        required: [true, "Email is required."],
        unique: true,      // One account per email
        lowercase: true,   // Saves "Juan@Mail.com" as "juan@mail.com"
        trim: true
    },
    // NOTE: We never save the real password, only the bcrypt hash of it
    password: { type: String, required: [true, "Password is required."] }
}, { timestamps: true });

module.exports = mongoose.model('User', userSchema);
