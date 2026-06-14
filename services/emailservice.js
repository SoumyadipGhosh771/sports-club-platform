const nodemailer = require("nodemailer");

const transporter = nodemailer.createTransport({
    host: "smtp-relay.brevo.com",
    port: 587,
    auth: {
        user: process.env.BREVO_USER,
        pass: process.env.BREVO_PASS
    }
});

exports.sendOTP = async (email, otp) => {
    await transporter.sendMail({
        from: '"Sports Club" <ghoshsoumyadip410@gmail.com>',
        to: email,
        subject: "Your Admin Signup OTP",
        html: `
            <h2>OTP Verification</h2>
            <p>Your OTP is: <b>${otp}</b></p>
            <p>Valid for 5 minutes.</p>
        `
    });
};

exports.sendWelcome = async (email) => {
    await transporter.sendMail({
        from: '"Sports Club" <ghoshsoumyadip410@gmail.com>',
        to: email,
        subject: "Admin Signup Successful 🎉",
        html: `<h2>Welcome! Your admin account was created successfully.</h2>`
    });
};







// const nodemailer = require("nodemailer");

// const transporter = nodemailer.createTransport({
//     service: "gmail",
//     auth: {
//         user: process.env.EMAIL_USER,
//         pass: process.env.EMAIL_PASS
//     }
// });

// async function sendEmail(to, subject, html) {
//     return await transporter.sendMail({
//         from: `"Sports Club" <${process.env.EMAIL_USER}>`,
//         to,
//         subject,
//         html
//     });
// }

// module.exports = sendEmail;