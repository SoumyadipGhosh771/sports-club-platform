
// models/Coach.js
const mongoose = require("mongoose");

const coachSchema = new mongoose.Schema({
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    password: { type: String, required: true },
    phone: { type: String, required: true },
    qualifications: { type: String },       // e.g., "B.P.E, Certified Fitness Trainer"
    experience: { type: Number },           // years of experience
    certifications: { type: [String] },     // array of strings
    assignedAthletes: [{ type: mongoose.Schema.Types.ObjectId, ref: "Athlete" }] // optional
}, { timestamps: true });

module.exports = mongoose.model("Coach", coachSchema);















// const mongoose = require("mongoose");

// const coachSchema = new mongoose.Schema({
//     name: { type: String, required: true },
//     email: { type: String, required: true, unique: true },
//     password: { type: String, required: true },
//     phone: { type: String, required: true }
// }, { timestamps: true });

// module.exports = mongoose.model("Coach", coachSchema);