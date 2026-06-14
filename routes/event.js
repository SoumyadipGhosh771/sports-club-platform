const express = require("express");
const router = express.Router();
const Event = require("../models/Event");
const IsAdmin = require("../middleware/isAdmin");

// SHOW ALL EVENTS
router.get("/", async (req, res) => {
    try {
        const events = await Event.find();
        res.render("events", { events });
    } catch (err) {
        console.log(err);
        res.send("Error loading events");
        console.log("Event model:", Event);
    }
});

// ADD EVENT FORM
router.get("/add",IsAdmin, (req, res) => {
    res.render("addEvent");
});

// CREATE EVENT
router.post("/add", IsAdmin,async (req, res) => {
    try {
        const newEvent = new Event(req.body);
        await newEvent.save();
        res.redirect("/events");
    } catch (err) {
        console.log(err);
        res.send("Error creating event");
    }
});

// DELETE EVENT
router.get("/delete/:id",IsAdmin, async (req, res) => {
    try {
        await Event.findByIdAndDelete(req.params.id);
        res.redirect("/events");
    } catch (err) {
        console.log(err);
        res.send("Delete error");
    }
});

module.exports = router;