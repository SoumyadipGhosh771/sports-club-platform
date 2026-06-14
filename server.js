const express = require("express");
const session = require("express-session");
const passport = require("passport");
const flash = require("connect-flash");



const path = require("path");
require("dotenv").config();
const coachRoutes = require("./routes/coach");
const paymentRoutes = require("./routes/payment");











const connectDB = require("./config/db");
require("./config/passportConfig")(passport);
// require("./config/db/passportConfig")(passport);



const athleteRoutes = require("./routes/athlete");
const adminRoutes = require("./routes/admin");
const indexRoutes = require("./routes/index"); 
const eventRoutes = require("./routes/event");


const app = express();

// DB
connectDB();

// Middlewares
app.use(express.urlencoded({ extended: true }));
app.use(express.json());

app.use(session({
    secret: process.env.SESSION_SECRET,
    resave: false,
    saveUninitialized: false
}));

app.use(passport.initialize());
app.use(passport.session());
app.use(flash());

// ✅ THIS WAS MISSING — REQUIRED
app.use((req, res, next) => {
    res.locals.messages = req.flash();
    next();
});

// Static
 app.use(express.static("public"));
app.use('/uploads', express.static('uploads'));

// View Engine
app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));

// Routes
app.use("/athlete", athleteRoutes);
app.use("/admin", adminRoutes);
app.use("/", indexRoutes);   
app.use("/coach", coachRoutes); // http://localhost:5000/coach/register
 app.use("/pay", paymentRoutes);
// app.use("/register", paymentRoutes);
app.use("/events", eventRoutes);







app.listen(process.env.PORT, () => {
    console.log("Server running on port " + process.env.PORT);
});