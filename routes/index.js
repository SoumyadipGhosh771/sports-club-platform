const express = require("express");


const router = express.Router();
const bcrypt = require("bcryptjs");
const Admin = require("../models/Admin");
const Athlete = require("../models/Athlete");
const { createObjectCsvWriter } = require("csv-writer");
const { sendOTP,sendWelcome } = require("../services/emailservice");

router.get("/", (req, res) => {
    res.render("index");   // loads views/index.ejs
});

module.exports = router;