const mongoose = require("mongoose");

const userSchema = new mongoose.Schema({
    username: {
        type: String,
        unique: [true, "This username already exists"],
        required: [true, "Username is required"],
        trim: true,
        minlength: [3, "Username must be at least 3 characters long"]
    },

    email: {
        type: String,
        unique: [true, "This email already exists"],
        required: [true, "Email is required"],
        trim: true,
        lowercase: true,
        match: [/\S+@\S+\.\S+/, "Please enter a valid email address"]
    },

    password: {
        type: String,
        required: [true, "Password is required"],
        minlength: [6, "Password must be at least 6 characters long"]
    }
}, {
    timestamps: true
});

const User = mongoose.model("User", userSchema);

module.exports = User;
