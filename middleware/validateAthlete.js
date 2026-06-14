module.exports = function (req, res, next) {
    const { mobile, email, dob } = req.body;

    if (!/^\d{10}$/.test(mobile)) return res.send("Invalid mobile");
    if (!/\S+@\S+\.\S+/.test(email)) return res.send("Invalid email");

    next();
};