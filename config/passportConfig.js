const LocalStrategy = require("passport-local").Strategy;
const Admin = require("../models/Admin");
const bcrypt = require("bcryptjs");

module.exports = function (passport) {

    passport.use(new LocalStrategy(
        { usernameField: "email" },  
        async (email, password, done) => {
            const admin = await Admin.findOne({ email });

            if (!admin) return done(null, false);

            const isMatch = await bcrypt.compare(password, admin.password);
            if (!isMatch) return done(null, false);

            return done(null, admin);
        }
    ));


    

    
    
    
    
    
    
    
    
    
    
    
    
    
    
    
    passport.serializeUser((admin, done) => {
        done(null, admin.id);
    });

    passport.deserializeUser(async (id, done) => {
        const admin = await Admin.findById(id);
        done(null, admin);
    });
};



// const LocalStrategy = require("passport-local").Strategy;
// const Admin = require("../models/Admin");
// const bcrypt = require("bcryptjs");

// module.exports = function (passport) {
//     passport.use(
//         new LocalStrategy(async (username, password, done) => {
//             const admin = await Admin.findOne({ username });

//             if (!admin) return done(null, false);

//             const isMatch = await bcrypt.compare(password, admin.password);
//             if (!isMatch) return done(null, false);

//             return done(null, admin);
//         })
//     );

//     passport.serializeUser((admin, done) => {
//         done(null, admin.id);
//     });

//     passport.deserializeUser(async (id, done) => {
//         const admin = await Admin.findById(id);
//         done(null, admin);
//     });
// };