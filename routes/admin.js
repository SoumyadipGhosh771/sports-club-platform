
// routes/admin.js
const express = require("express");
const router = express.Router();
const bcrypt = require("bcryptjs");
const Admin = require("../models/Admin");
const Athlete = require("../models/Athlete");
const Coach = require("../models/Coach");
const { createObjectCsvWriter } = require("csv-writer");
const { sendOTP,sendWelcome } = require("../services/emailservice");
// const { sendOTP, sendWelcome } = require("../utils/mail");


// MIDDLEWARE: SESSION CHECK

function isAdminLoggedIn(req, res, next) {
    if (req.session.adminId) return next();
    res.redirect("/admin/login");
}





// SIGNUP

router.get("/signup", (req, res) => {
    res.render("admin/signup");
});

router.post("/signup", async (req, res) => {
    try {
        const { email, password } = req.body;
        const hashedPassword = await bcrypt.hash(password, 10);

        const otp = String(Math.floor(100000 + Math.random() * 900000));
        const otpExpires = new Date(Date.now() + 5 * 60 * 1000);

        // Check if admin exists
        let admin = await Admin.findOne({ email });

        if (admin) {
            // Update OTP + password for existing admin
            admin.password = hashedPassword;
            admin.otp = otp;
            admin.otpExpires = otpExpires;
            admin.isVerified = false;
            await admin.save();
        } else {
            admin = await Admin.create({
                email,
                password: hashedPassword,
                otp,
                otpExpires,
                isVerified: false
            });
        }

        console.log(" ADMIN SIGNUP:", admin);

        // Send OTP
        await sendOTP(email, otp);

        // Redirect to verify page
        res.redirect(`/admin/verify-otp?email=${email}`);
    } catch (err) {
        console.error(err);
        res.send("Error during signup");
    }
});


// VERIFY OTP

router.get("/verify-otp", (req, res) => {
    res.render("admin/verifyOtp", { email: req.query.email });
});

router.post("/verify-otp", async (req, res) => {
    const { email, otp } = req.body;

    const admin = await Admin.findOne({ email });
    if (!admin) return res.send("Invalid OTP!");

    if (String(admin.otp).trim() !== String(otp).trim()) return res.send("Invalid OTP!");
    if (admin.otpExpires < new Date()) return res.send("OTP expired!");

    // Mark verified
    admin.isVerified = true;
    admin.otp = null;
    admin.otpExpires = null;
    await admin.save();

    //  SEND WELCOME EMAIL AFTER SUCCESSFUL SIGNUP
    await sendWelcome(admin.email);

    // Auto-login session
    req.session.adminId = admin._id;

    // Redirect
    return res.redirect("/admin/dashboard");
});




// LOGIN

router.get("/login", (req, res) => {
    res.render("admin/login");
});


router.post("/login", async (req, res) => {
    try {
        const { email, password } = req.body;
        const admin = await Admin.findOne({ email });
        if (!admin) return res.send("Admin not found");

        const match = await bcrypt.compare(password, admin.password);
        if (!match) return res.send("Wrong password");

        // Save session
        req.session.adminId = admin._id;

        // Redirect to previous page OR dashboard
        const redirectTo = req.session.returnTo || "/admin/dashboard";
        delete req.session.returnTo;

        return res.redirect(redirectTo);

    } catch (err) {
        console.error(err);
        return res.send("Login error");
    }
});



// router.post("/login", async (req, res) => {
//     try {
//         const { email, password } = req.body;
//         const admin = await Admin.findOne({ email });
//         if (!admin) return res.send("Admin not found");

//         const match = await bcrypt.compare(password, admin.password);
//         if (!match) return res.send("Wrong password");

//         req.session.adminId = admin._id;
//         res.redirect("/admin/dashboard");
//     } catch (err) {
//         console.error(err);
//         res.send("Login error");
//     }
// });


// LOGOUT

router.get("/logout", (req, res) => {
    req.session.destroy(err => {
        if (err) console.log(err);
        // res.redirect("/admin/login");
       res.redirect("/");
    });
});


// DASHBOARD (PROTECTED)

router.get("/dashboard", isAdminLoggedIn, async (req, res) => {

    const admin = await Admin.findById(req.session.adminId);

    // FETCH ALL ATHLETES
    const athletes = await Athlete.find().lean();

    // FILTER PAID / PENDING
    const paidAthletes = await Athlete.find({ paymentStatus: "paid" }).lean();
    const pendingAthletes = await Athlete.find({ paymentStatus: "pending" }).lean();

    // FETCH ALL COACHES
    const coaches = await Coach.find().lean();

    res.render("admin/dashboard", { 
        admin, 
        athletes, 
        paidAthletes, 
        pendingAthletes,
        coaches 
    });
});






// router.get("/dashboard", isAdminLoggedIn, async (req, res) => {
//     const admin = await Admin.findById(req.session.adminId);
//     const athletes = await Athlete.find().lean(); // if you want athletes in dashboard
//     res.render("admin/dashboard", { admin, athletes });
// });


// EXPORT ATHLETES CSV

router.get("/export", isAdminLoggedIn, async (req, res) => {
    const athletes = await Athlete.find().lean();

    if (!athletes.length) return res.send("No athletes to export");

    // ✅ Define CSV header manually including insurance fields
    const writer = createObjectCsvWriter({
        path: "athletes.csv",
        header: [
            { id: 'name', title: 'Name' },
            { id: 'mobile', title: 'Mobile' },
            { id: 'email', title: 'Email' },
            { id: 'dob', title: 'DOB' },
            { id: 'age', title: 'Age' },
            { id: 'state', title: 'State' },
            { id: 'clubName', title: 'Club' },
            { id: 'ageGroup', title: 'Competition' },
            { id: 'insuranceProvider', title: 'Insurance Provider' },
            { id: 'policyNumber', title: 'Policy Number' },
            { id: 'validTill', title: 'Valid Till' },
            { id: 'insuranceDoc', title: 'Insurance Document' }
        ]
    });

    // Map data to ensure insurance fields exist
    const records = athletes.map(a => ({
        name: a.name,
        mobile: a.mobile,
        email: a.email,
        // dob: a.dob,
        dob: a.dob ? new Date(a.dob).toISOString().split("T")[0] : "N/A",
        age: a.age,
        state: a.state,
        clubName: a.clubName,
        ageGroup: a.ageGroup,
        insuranceProvider: a.insuranceProvider || 'N/A',
        policyNumber: a.policyNumber || 'N/A',
        validTill: a.validTill ? new Date(a.validTill).toISOString().split('T')[0] : 'N/A',
        insuranceDoc: a.insuranceDoc || 'N/A'
    }));

    await writer.writeRecords(records);
    res.download("athletes.csv");
});



// router.get("/export", isAdminLoggedIn, async (req, res) => {
//     const athletes = await Athlete.find().lean();

//     if (!athletes.length) return res.send("No athletes to export");

//     // ✅ Define CSV header manually including insurance fields
//     const writer = createObjectCsvWriter({
//         path: "athletes.csv",
//         header: [
//             { id: 'name', title: 'Name' },
//             { id: 'mobile', title: 'Mobile' },
//             { id: 'email', title: 'Email' },
//             { id: 'dob', title: 'DOB' },
//             { id: 'age', title: 'Age' },
//             { id: 'state', title: 'State' },
//             { id: 'clubName', title: 'Club' },
//             { id: 'ageGroup', title: 'Competition' },
//             { id: 'insuranceProvider', title: 'Insurance Provider' },
//             { id: 'policyNumber', title: 'Policy Number' },
//             { id: 'validTill', title: 'Valid Till' },
//             { id: 'insuranceDoc', title: 'Insurance Document' }
//         ]
//     });

//     // Map data to ensure insurance fields exist
//     const records = athletes.map(a => ({
//     name: a.name,
//     mobile: a.mobile,
//     email: a.email,
//     // ✅ Convert dob to string
//     dob: a.dob ? a.dob.toString() : 'N/A',
//     age: a.age,
//     state: a.state,
//     clubName: a.clubName,
//     ageGroup: a.ageGroup,
//     insuranceProvider: a.insuranceProvider || 'N/A',
//     policyNumber: a.policyNumber || 'N/A',
//     validTill: a.validTill ? new Date(a.validTill).toISOString().split('T')[0] : 'N/A',
//     insuranceDoc: a.insuranceDoc || 'N/A'
// }));


//     const records = athletes.map(a => ({
//     name: a.name,
//     mobile: a.mobile,
//     email: a.email,
//     // ✅ Convert dob to YYYY-MM-DD string
//     dob: a.dob ? new Date(a.dob).toISOString().split('T')[0] : 'N/A',
//     age: a.age,
//     state: a.state,
//     clubName: a.clubName,
//     ageGroup: a.ageGroup,
//     insuranceProvider: a.insuranceProvider || 'N/A',
//     policyNumber: a.policyNumber || 'N/A',
//     validTill: a.validTill ? new Date(a.validTill).toISOString().split('T')[0] : 'N/A',
//     insuranceDoc: a.insuranceDoc || 'N/A'
// }));

    
    // const records = athletes.map(a => ({
    //     name: a.name,
    //     mobile: a.mobile,
    //     email: a.email,
    //     dob: a.dob,
    //     age: a.age,
    //     state: a.state,
    //     clubName: a.clubName,
    //     ageGroup: a.ageGroup,
    //     insuranceProvider: a.insuranceProvider || 'N/A',
    //     policyNumber: a.policyNumber || 'N/A',
    //     validTill: a.validTill ? new Date(a.validTill).toISOString().split('T')[0] : 'N/A',
    //     insuranceDoc: a.insuranceDoc || 'N/A'
    // }));

//     await writer.writeRecords(records);
//     res.download("athletes.csv");
// });



// router.get("/export", isAdminLoggedIn, async (req, res) => {
//     const athletes = await Athlete.find().lean();

//     if (!athletes.length) return res.send("No athletes to export");

//     const writer = createObjectCsvWriter({
//         path: "athletes.csv",
//         header: Object.keys(athletes[0]).map(field => ({ id: field, title: field }))
//     });

//     await writer.writeRecords(athletes);
//     res.download("athletes.csv");
// });

module.exports = router;





// const Admin = require("../models/Admin");
// const express = require("express");

// const passport = require("passport");
// const router = express.Router();
// const Athlete = require("../models/Athlete");
// const isAdmin = require("../middleware/isAdmin");
// const { createObjectCsvWriter } = require("csv-writer");

// const bcrypt = require("bcryptjs");

// // Signup Page
// router.get("/signup", (req, res) => {
//     res.render("admin/signup");
// });

// const { sendOTP, sendWelcome } = require("../services/emailservice");


// router.post("/signup", async (req, res) => {
//     const { email, password } = req.body;

//     const hashedPassword = await bcrypt.hash(password, 10);

//     const otp = String(Math.floor(100000 + Math.random() * 900000));
//     const otpExpires = new Date(Date.now() + 5 * 60 * 1000);

//     // Try to find existing admin
//     let admin = await Admin.findOne({ email });

//     if (admin) {
//         // Update OTP and password for existing admin
//         admin.password = hashedPassword;
//         admin.otp = otp;
//         admin.otpExpires = otpExpires;
//         admin.isVerified = false;
//         await admin.save();
//     } else {
//         // Create new admin
//         admin = await Admin.create({
//             email,
//             password: hashedPassword,
//             otp,
//             otpExpires,
//             isVerified: false
//         });
//     }

//     console.log("🔥 ADMIN SIGNUP:", admin);

//     // Send OTP
//     await sendOTP(email, otp);

//     // Redirect to verify page
//     res.redirect(`/admin/verify-otp?email=${email}`);
// });


// // router.post("/signup", async (req, res) => {
// //     const { email, password } = req.body;

// //     // Hash password
// //     const hashedPassword = await bcrypt.hash(password, 10);

// //     // Generate OTP as string
// //     const otp = String(Math.floor(100000 + Math.random() * 900000));
// //     const otpExpires = new Date(Date.now() + 5 * 60 * 1000); // 5 minutes

// //     // Create admin in DB
// //     const newAdmin = await Admin.create({
// //         email,
// //         password: hashedPassword,
// //         otp,
// //         otpExpires,
// //         isVerified: false
// //     });

// //     // DEBUG: check if OTP is stored
// //     console.log("🔥 NEW ADMIN CREATED:", newAdmin);

// //     // Send OTP email
// //     await sendOTP(email, otp);

// //     // Redirect to verify page
// //     res.redirect(`/admin/verify-otp?email=${email}`);
// // });

// // router.post("/signup", async (req, res) => {
// //     const { email, password } = req.body;

// //     const hashedPassword = await bcrypt.hash(password, 10);

// //     // const otp = Math.floor(100000 + Math.random() * 900000);
// //     const otp = String(Math.floor(100000 + Math.random() * 900000));
// //     const otpExpires = new Date(Date.now() + 5 * 60 * 1000); // FIXED 🔥

// //     await Admin.create({
// //         email,
// //         password: hashedPassword,
// //         otp,
// //         otpExpires,
// //         isVerified: false
// //     });

// //     await sendOTP(email, otp);

// //     res.redirect(`/admin/verify-otp?email=${email}`);
// // });



// router.get("/verify-otp", (req, res) => {
//     res.render("admin/verifyOtp", { email: req.query.email });
// });

// // router.post("/verify-otp", async (req, res) => {
// //     const { email, otp } = req.body;

// //     const admin = await Admin.findOne({ email });
// //     console.log("🔥 VERIFY OTP HIT");
// //     console.log("DB OTP:", admin?.otp);  // use optional chaining
// //     console.log("User OTP:", otp);

// //     if (!admin || String(admin.otp).trim() !== String(otp).trim()) {
// //         return res.send("Invalid OTP!");
// //     }

// //     if (admin.otpExpires < new Date()) return res.send("Invalid OTP!");

// //     admin.isVerified = true;
// //     admin.otp = null;
// //     admin.otpExpires = null;
// //     await admin.save();

// //     return res.redirect("/admin/dashboard");
// // });

// // verify-otp POST route
// router.post("/verify-otp", async (req, res) => {
//     const { email, otp } = req.body;

//     const admin = await Admin.findOne({ email });
//     if (!admin) return res.send("Invalid OTP!");

//     if (String(admin.otp).trim() !== String(otp).trim()) return res.send("Invalid OTP!");
//     if (admin.otpExpires < new Date()) return res.send("OTP expired!");

//     // ✅ OTP verified, mark admin as verified
//     admin.isVerified = true;
//     admin.otp = null;
//     admin.otpExpires = null;
//     await admin.save();

//     // 🔥 Create session: auto login
//     req.session.adminId = admin._id; // store admin ID in session

//     // Redirect to dashboard
//     return res.redirect("/admin/dashboard");
// });
// // router.post("/verify-otp", async (req, res) => {
// //     const { email, otp } = req.body;
// //     console.log("🔥 VERIFY OTP HIT");
// //     console.log("Received email:", email);
// //     console.log("Received OTP:", otp);

// //     const admin = await Admin.findOne({ email });
// //     console.log("Fetched admin:", admin); // This is the key

// //     if (!admin) return res.send("Admin not found or OTP invalid!");

// //     console.log("DB OTP:", admin.otp);
// //     if (String(admin.otp).trim() !== String(otp).trim()) return res.send("Invalid OTP!");
// //     if (admin.otpExpires < new Date()) return res.send("OTP expired");

// //     admin.isVerified = true;
// //     admin.otp = null;
// //     admin.otpExpires = null;
// //     await admin.save();

// //     return res.redirect("/admin/dashboard");
// // });

// // router.post("/verify-otp", async (req, res) => {
// //     const { email, otp } = req.body;

// //     const admin = await Admin.findOne({ email });

// //     if (!admin) return res.send("Invalid OTP!");

// //     console.log("----- OTP DEBUG START -----");
// //     console.log("DB OTP:", admin.otp);
// //     console.log("User OTP:", otp);
// //     console.log("DB Type:", typeof admin.otp);
// //     console.log("User Type:", typeof otp);
// //     console.log("----- OTP DEBUG END -----");

// //     if (String(admin.otp).trim() !== String(otp).trim()) {
// //         return res.send("Invalid OTP!");
// //     }

// //     if (admin.otpExpires < Date.now()) {
// //         return res.send("Invalid OTP!");
// //     }

// //     admin.isVerified = true;
// //     admin.otp = null;
// //     admin.otpExpires = null;
// //     await admin.save();

// //     res.redirect("/admin/dashboard");
// // });




// // Login Page
// router.get("/login", (req, res) => {
//     res.render("admin/login");
// });

// // Login POST
// router.post("/login",
//     passport.authenticate("local", {
//         successRedirect: "/admin/dashboard",
//         failureRedirect: "/admin/login"
//     })
// );


// router.get("/logout", (req, res) => {
//     req.logout(err => {
//         if (err) {
//             console.log("Logout error:", err);
//             return res.redirect("/admin/dashboard");
//         }
//         req.flash("success_msg", "Logged out successfully!");
//         res.redirect("/admin/login");
//     });
// });

// // admin.js
// router.get("/dashboard", async (req, res) => {
//     if (!req.session.adminId) {
//         return res.redirect("/admin/login"); // not logged in
//     }

//     const admin = await Admin.findById(req.session.adminId);
//     res.render("admin/dashboard", { admin });
// });

// // // Dashboard
// // router.get("/dashboard", isAdmin, async (req, res) => {
// //     const athletes = await Athlete.find();
// //     res.render("admin/dashboard", { athletes });
// // });

// // Export CSV
// router.get("/export", isAdmin, async (req, res) => {
//     const athletes = await Athlete.find().lean();

//     const writer = createObjectCsvWriter({
//         path: "athletes.csv",
//         header: Object.keys(athletes[0] || {}).map(field => ({ id: field, title: field }))
//     });

//     await writer.writeRecords(athletes);

//     res.download("athletes.csv");
// });

// module.exports = router;