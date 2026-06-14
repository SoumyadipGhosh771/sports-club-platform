const express = require("express");
const router = express.Router();
const upload = require("../middleware/upload");
const Athlete = require("../models/Athlete");

// GET registration form
router.get("/register", (req, res) => {
    res.render("register/form", { messages: req.flash() });
});

// POST registration

router.post(
    "/register",
    upload.fields([
        { name: "photo", maxCount: 1 },
        { name: "aadhaar", maxCount: 1 },
        { name: "birthCertificate", maxCount: 1 },
        { name: "nocClub", maxCount: 1 },
        { name: "nocState", maxCount: 1 },
        { name: "insuranceDoc", maxCount: 1 }
    ]),
    async (req, res) => {
        try {
            // BASIC VALIDATION
            if (!req.files) {
                req.flash("error", "File upload failed!");
                return res.render("register/form", { messages: req.flash() });
            }

            // AUTO AGE CALCULATION (IMPORTANT FIX)
            function calculateAge(dob) {
                const birthDate = new Date(dob);
                const diff = Date.now() - birthDate.getTime();
                return new Date(diff).getUTCFullYear() - 1970;
            }

            const age = calculateAge(req.body.dob);

            // MULTI-SELECT "events"
            let events = req.body.events;
            if (events && !Array.isArray(events)) {
                events = [events];


            }


             const athlete = new Athlete({
    name: req.body.name,
    mobile: req.body.mobile,
    email: req.body.email,
    dob: req.body.dob,
    age: age,

    guardianName: req.body.guardianName,
    address: req.body.address,
    state: req.body.state,

    clubName: req.body.clubName,
    stateRepresentation: req.body.stateRepresentation,
    district: req.body.district,

    nocClub: req.files.nocClub?.[0]?.filename || "",
    nocState: req.files.nocState?.[0]?.filename || "",

    ageGroup: req.body.ageGroup,
    category: req.body.category,
    events: events,

    insuranceProvider: req.body.insuranceProvider,
    policyNumber: req.body.policyNumber,
    validTill: req.body.validTill,

    insuranceDoc: req.files.insuranceDoc?.[0]?.filename || "",
    photo: req.files.photo?.[0]?.filename || "",
    aadhaar: req.files.aadhaar?.[0]?.filename || "",
    birthCertificate: req.files.birthCertificate?.[0]?.filename || "",   // ✅ COMMA HERE

    consentDetails: {   // NOW VALID
        detailsCorrect: req.body.detailsCorrect === "on",
        termsAccepted: req.body.termsAccepted === "on",
        parentConsent: req.body.parentConsent === "on"
    }
});






















    //         const athlete = new Athlete({
    //             // TEXT FIELDS
    //             name: req.body.name,
    //             mobile: req.body.mobile,
    //             email: req.body.email,
    //             dob: req.body.dob,
    //             age: age,   // <--- FIXED: backend-calculated age

    //             guardianName: req.body.guardianName,
    //             address: req.body.address,
    //             state: req.body.state,

    //             // CLUB / REPRESENTATION
    //             clubName: req.body.clubName,
    //             stateRepresentation: req.body.stateRepresentation,
    //             district: req.body.district,

    //             // NOC uploads
    //             nocClub: req.files.nocClub?.[0]?.originalname || "",
    //             nocState: req.files.nocState?.[0]?.originalname || "",

    //             // COMPETITION DETAILS
    //             ageGroup: req.body.ageGroup,
    //             category: req.body.category,
    //             events: events,

    //             // INSURANCE DETAILS
    //             insuranceProvider: req.body.insuranceProvider,
    //             policyNumber: req.body.policyNumber,
    //             validTill: req.body.validTill,
                

    //             // DOCUMENT UPLOADS
    //             insuranceDoc: req.files.insuranceDoc?.[0]?.filename || "",
    //             photo: req.files.photo?.[0]?.filename || "",
    //             aadhaar: req.files.aadhaar?.[0]?.filename || "",
    //             birthCertificate: req.files.birthCertificate?.[0]?.filename || ""
                 

    //           consentDetails: {
    //     detailsCorrect: req.body.detailsCorrect === "on",
    //     termsAccepted: req.body.termsAccepted === "on",
    //     parentConsent: req.body.parentConsent === "on"
    // }







    //         });

            await athlete.save();

            req.flash("success", "Registration Successful! Proceed to payment.");
            return res.redirect(`/pay/payment/${athlete._id}`);

        } catch (err) {
            console.log("REGISTRATION ERROR:", err);
            req.flash("error", "Something went wrong!");
            return res.render("register/form", { messages: req.flash() });
        }
    }
);







// router.post(
//     "/register",
//     upload.fields([
//         { name: "photo", maxCount: 1 },
//         { name: "aadhaar", maxCount: 1 },
//         { name: "birthCertificate", maxCount: 1 },
//         { name: "nocClub", maxCount: 1 },
//         { name: "nocState", maxCount: 1 },
//         { name: "insuranceDoc", maxCount: 1 }
//     ]),
//     async (req, res) => {
//         try {
//             // BASIC VALIDATION
//             if (!req.files) {
//                 req.flash("error", "File upload failed!");
//                 return res.render("register/form", { messages: req.flash() });
//             }

//             // MULTI-SELECT "events" — ensure it's an array
//             let events = req.body.events;
//             if (events && !Array.isArray(events)) {
//                 events = [events];
//             }

//             const athlete = new Athlete({
//                 // simple text fields
//                 name: req.body.name,
//                 mobile: req.body.mobile,
//                 email: req.body.email,
//                 dob: req.body.dob,
//                 age: req.body.age,

//                 guardianName: req.body.guardianName,

//                 address: req.body.address,
//                 state: req.body.state,

//                 // CLUB / REPRESENTATION
//                 clubName: req.body.clubName,
//                 stateRepresentation: req.body.stateRepresentation,
//                 district: req.body.district,

//                 // NOC uploads
//                 nocClub: req.files.nocClub?.[0]?.originalname || "",
//                 nocState: req.files.nocState?.[0]?.originalname || "",

//                 // COMPETITION DETAILS
//                 ageGroup: req.body.ageGroup,
//                 category: req.body.category,
//                 events: events,

//                 // INSURANCE DETAILS
//                 insuranceProvider: req.body.insuranceProvider,
//                 policyNumber: req.body.policyNumber,
//                 validTill: req.body.validTill,
//                 insuranceDoc: req.files.insuranceDoc?.[0]?.originalname || "",

//                 // DOCUMENT UPLOADS
//                 photo: req.files.photo?.[0]?.originalname || "",
//                 aadhaar: req.files.aadhaar?.[0]?.originalname || "",
//                 birthCertificate: req.files.birthCertificate?.[0]?.originalname || ""
//             });

//             await athlete.save();

//             // req.flash("success", "Registration Successful!");
//             // return res.render("register/form", { messages: req.flash() });
//             req.flash("success", "Registration Successful! Proceed to payment.");
//             // return res.redirect("/pay/payment");previous
//             return res.redirect(`/pay/payment/${athlete._id}`);

//         } catch (err) {
//             console.log("REGISTRATION ERROR:", err);
//             req.flash("error", "Something went wrong!");
//             return res.render("register/form", { messages: req.flash() });
//         }
//     }
// );

module.exports = router;









// const express = require("express");
// const router = express.Router();
// const upload = require("../middleware/upload");
// const Athlete = require("../models/Athlete");

// // Registration Page
// router.get("/register", (req, res) => {
//     res.render("register/form", { messages: req.flash() });
// });

// // Registration POST
// router.post(
//     "/register",
//     upload.fields([
//         { name: "photo", maxCount: 1 },
//         { name: "aadhaar", maxCount: 1 },
//         { name: "birthCertificate", maxCount: 1 },
//     ]),
//     async (req, res) => {

//         try {
//             // Validate file upload
//             if (!req.files) {
//                 req.flash("error", "File upload failed!");
//                 return res.render("register/form", { messages: req.flash() });
//             }

//             // Create Athlete Document
//             const athlete = new Athlete({
//                 ...req.body,
//                 photo: req.files.photo?.[0]?.filename || "",
//                 aadhaar: req.files.aadhaar?.[0]?.filename || "",
//                 birthCertificate: req.files.birthCertificate?.[0]?.filename || "",
//             });

//             await athlete.save();

//             req.flash("success", "Registration Successful!");
//             return res.render("register/form", { messages: req.flash() });

//         } catch (err) {
//             console.error(err);
//             req.flash("error", "Something went wrong!");
//             return res.render("register/form", { messages: req.flash() });
//         }
//     }
// );

// module.exports = router;








// const express = require("express");
// const router = express.Router();
// const upload = require("../middleware/upload");
// const Athlete = require("../models/Athlete");

// console.log("CHECK MODEL:", Athlete);
// router.get("/register", (req, res) => {
//     res.render("register/form");
// });

// router.post(
//   "/register",
//   upload.fields([
//     { name: "photo", maxCount: 1 },
//     { name: "aadhaar", maxCount: 1 },
//     { name: "birthCertificate", maxCount: 1 },
//   ]),
//   async (req, res) => {

//     if (!req.files) {
//       req.flash("error", "File upload failed!");
//       return res.render("register/form", { messages: req.flash() });
//     }

//     const athlete = new Athlete({
//       ...req.body,
//       photo: req.files.photo?.[0]?.originalname || "",
//       aadhaar: req.files.aadhaar?.[0]?.originalname || "",
//       birthCertificate: req.files.birthCertificate?.[0]?.originalname || "",
//     });

//     await athlete.save();

//     req.flash("success", "Registration Successful!");

//     return res.render("register/form", { messages: req.flash() });
//   }
// );

