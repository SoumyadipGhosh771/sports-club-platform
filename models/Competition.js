const mongoose = require("mongoose");

const competitionSchema = new mongoose.Schema({
    title: {
        type: String,
        required: true,
        trim: true
    },
    description: String,
    date: {
        type: Date,
        required: true
    },
    venue: {
        type: String,
        required: true
    },
    registrationFee: {
        type: Number,
        default: 0
    },
    maxParticipants: {
        type: Number,
        default: 100
    },
    createdBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Admin",
        required: false
    }
}, { timestamps: true });

module.exports = mongoose.model("Competition", competitionSchema);