const mongoose = require("mongoose");

const athleteSchema = new mongoose.Schema({

    // BASIC DETAILS
    name: String,
    mobile: String,
    email: String,
    // dob: { type: Date, required: true },
    dob:String,
    age: Number,

    // GUARDIAN
    guardianName: String,

    // ADDRESS
    address: String,
    state: String,

    // CLUB / REPRESENTATION DETAILS
    clubName: String,
    stateRepresentation: String,
    district: String,

    // NOC UPLOADS
    nocClub: String,         // file path
    nocState: String,        // file path

    // COMPETITION DETAILS
    ageGroup: String,
    category: String,
    events: [String],        // multi-select array

    // INSURANCE DETAILS
    insuranceProvider: String,
    policyNumber: String,
    validTill: Date,
    insuranceDoc: String,    // file path

    // DOCUMENT UPLOADS
    photo: String,
    aadhaar: String,
    birthCertificate: String,

consentDetails: {
        detailsCorrect: { type: Boolean, default: false },
        termsAccepted: { type: Boolean, default: false },
        parentConsent: { type: Boolean, default: false }
    },





    paymentStatus: {
    type: String,
    default: "pending" // other value: "paid"
},






    createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model("Athlete", athleteSchema);










// const mongoose = require("mongoose");

// const athleteSchema = new mongoose.Schema({
//     name: String,
//     mobile: String,
//     email: String,
//     dob: String,
//     age: Number,
//     guardianName: String,
//     address: String,
//     state: String,
//     club: String,
//     competition: String,
//     photo: String,
//     aadhaar: String,
//     birthCertificate: String,
//     createdAt: { type: Date, default: Date.now }
// });

// module.exports = mongoose.model("Athlete", athleteSchema);