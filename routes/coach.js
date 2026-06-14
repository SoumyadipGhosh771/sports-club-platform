const express = require("express");
const router = express.Router();
const Coach = require("../models/Coach"); // Create this Mongoose model
const bcrypt = require("bcryptjs");


// GET coach profile



router.get("/profile", async (req, res) => {
    if (!req.session.coachId) return res.redirect("/coach/login");

    const coach = await Coach.findById(req.session.coachId).populate("assignedAthletes");
    if (!coach) return res.send("Coach not found");

    res.render("coachProfile", { coach });
});


// router.get("/profile/:id", async (req, res) => {
//     try {
//         const coach = await Coach.findById(req.params.id).populate("assignedAthletes");
//         if (!coach) return res.send("Coach not found");
//         res.render("coachProfile", { coach });
//     } catch (err) {
//         console.error(err);
//         res.send("Server error");
//     }
// });

// POST update profile

router.post("/profile/:id", async (req, res) => {
    try {
        const { qualifications, experience, certifications } = req.body;

        await Coach.findByIdAndUpdate(req.params.id, {
            qualifications,
            experience,
            certifications: certifications
                ? certifications.split(",").map(c => c.trim())
                : []
        });

        res.redirect("/coach/profile");  // FIXED 🎉
    } catch (err) {
        console.error(err);
        res.send("Server error");
    }
});




// router.post("/profile/:id", async (req, res) => {
//     try {
//         const { qualifications, experience, certifications } = req.body;
//         const certArray = certifications.split(",").map(c => c.trim()); // if comma separated
//         await Coach.findByIdAndUpdate(req.params.id, {
//             qualifications,
//             experience,
//             certifications: certArray
//         });
//         res.redirect(`/coach/profile/${req.params.id}`);
//     } catch (err) {
//         console.error(err);
//         res.send("Server error");
//     }
// });



// GET registration page
router.get("/register", (req, res) => {
    res.render("coachRegister");
});

// POST registration form
router.post("/register", async (req, res) => {
    try {
        const { name, email, password, confirmPassword, phone } = req.body;

        // Basic validation
        if (!name || !email || !password || !confirmPassword || !phone) {
            return res.send("All fields are required!");
        }

        if (password !== confirmPassword) {
            return res.send("Passwords do not match!");
        }

        // Check if coach exists
        const existingCoach = await Coach.findOne({ email });
        if (existingCoach) {
            return res.send("Email already registered!");
        }

        // Hash password
        const hashedPassword = await bcrypt.hash(password, 10);

        // Save coach
        const newCoach = new Coach({
            name,
            email,
            password: hashedPassword,
            phone
            
              
            
        });
        await newCoach.save();

        res.send("Coach registered successfully!");
    } catch (err) {
        console.error(err);
        res.send("Server error!");
    }
});
// GET login page
router.get("/login", (req, res) => {
    res.render("coachLogin"); // create coachLogin.ejs
});


router.post("/login", async (req, res) => {
    const { email, password } = req.body;
    const coach = await Coach.findOne({ email });
    if (!coach) return res.send("Email not found");

    const match = await bcrypt.compare(password, coach.password);
    if (!match) return res.send("Password incorrect");

    // store coach session
    req.session.coachId = coach._id;

    // redirect to profile
    res.redirect("/coach/profile");
});

// POST login
// router.post("/login", async (req, res) => {
//     const { email, password } = req.body;
//     const coach = await Coach.findOne({ email });
//     if (!coach) return res.send("Email not found");

//     const match = await bcrypt.compare(password, coach.password);
//     if (!match) return res.send("Password incorrect");

//     // store coach session
//     req.session.coachId = coach._id;

//     // redirect to profile
//     res.redirect(`/coach/profile`);
// });

 module.exports = router;