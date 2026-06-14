module.exports = function (req, res, next) {
    if (req.session.adminId) return next();

    // Save requested URL
    req.session.returnTo = req.originalUrl;

    return res.redirect("/admin/login");
};




// module.exports = function (req, res, next) {
//     if (req.isAuthenticated()) return next();
//     res.redirect("/admin/login");
// };