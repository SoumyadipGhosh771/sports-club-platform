const mongoose = require("mongoose");

const adminSchema = new mongoose.Schema({
    email: { type: String, required: true, unique: true },
    password: String,
    role: { type: String, default: "admin" },

    // OTP fields
    // otp: Number,
    // otp:String,
    // otpExpires: Date,
    otp: { type: String },
    otpExpires: Date,

    // Email verification status
    isVerified: { type: Boolean, default: false }
});

module.exports = mongoose.model("Admin", adminSchema);





// const mongoose = require("mongoose");

// const adminSchema = new mongoose.Schema({
//     // username: String,
//        email: String,
//     password: String,
//     role: { type: String, default: "admin" }
// });

// module.exports = mongoose.model("Admin", adminSchema);