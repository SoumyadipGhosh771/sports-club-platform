const express = require("express");
const router = express.Router();
const razorpay = require("../services/razorpay");
const crypto = require("crypto");
const PDFDocument = require("pdfkit");

const Athlete = require("../models/Athlete");

// Go to payment page
router.get("/pay-now", (req, res) => {
    res.redirect("/pay/payment");
});

// Show payment page
// router.get("/payment", (req, res) => {
//     res.render("register/payment");
// });


router.get("/payment/:id", async (req, res) => {
    const athlete = await Athlete.findById(req.params.id);
    res.render("register/payment", { athlete });
});


// router.get("/payment/:id", async (req, res) => {
//     const athlete = await Athlete.findById(req.params.id);
//     res.render("register/payment", { athlete });
// });


// CREATE ORDER
router.post("/create-order", async (req, res) => {
    try {
        const options = {
            amount: 500 * 100,
            currency: "INR",
            receipt: "order_" + Date.now(),
        };

        const order = await razorpay.orders.create(options);
        res.json(order);

    } catch (err) {
        console.log("ORDER ERROR:", err);
        res.status(500).json({ error: "Order Failed" });
    }
});

// VERIFY PAYMENT

router.post("/verify", async (req, res) => {
    const { 
        razorpay_order_id, 
        razorpay_payment_id, 
        razorpay_signature,
        athleteId
    } = req.body;

    const body = razorpay_order_id + "|" + razorpay_payment_id;

    const expectedSignature = crypto
        .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET)
        .update(body)
        .digest("hex");

    if (expectedSignature === razorpay_signature) {
        console.log("PAYMENT VERIFIED ✔");

        // UPDATE PAYMENT STATUS IN DB
        await Athlete.findByIdAndUpdate(athleteId, {
            paymentStatus: "paid"
        });

        return res.json({ success: true });
    }

    console.log("PAYMENT FAILED ✖");
    res.json({ success: false });
});




// router.post("/verify", (req, res) => {
//     const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body;

//     const body = razorpay_order_id + "|" + razorpay_payment_id;

//     const expectedSignature = crypto
//         .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET)
//         .update(body)
//         .digest("hex");

//     if (expectedSignature === razorpay_signature) {
//         console.log("PAYMENT VERIFIED ✔");
//         return res.json({ success: true });
//     }

//     console.log("PAYMENT FAILED ✖");
//     res.json({ success: false });
// });

router.get("/success", (req, res) => {
    res.render("register/success");
});



// DOWNLOAD RECEIPT


router.get("/receipt", (req, res) => {
    const PDFDocument = require("pdfkit");
    const doc = new PDFDocument({ margin: 50 });

    res.setHeader("Content-Type", "application/pdf");
    res.setHeader("Content-Disposition", "attachment; filename=receipt.pdf");

    doc.pipe(res);

    // 🎨 HEADER
    doc
        .fillColor("#2c7df0")
        .fontSize(26)
        .text("SPORTS CLUB", { align: "center", underline: true });

    doc.moveDown(0.5);

    doc
        .fillColor("black")
        .fontSize(18)
        .text("Payment Receipt", { align: "center" });

    doc.moveDown(1);

    // 🔵 LINE
    doc.moveTo(50, doc.y).lineTo(550, doc.y).stroke();

    doc.moveDown(1);

    // 🧾 RECEIPT BOX
    const startY = doc.y;

    doc
        .rect(50, startY, 500, 180)
        .stroke("#cccccc");

    doc.moveDown(1);

    const receiptId = "RECEIPT-" + Date.now();

    // 🧾 DETAILS
    doc.fontSize(12);

    doc.text(`Receipt ID:`, 60, startY + 20);
    doc.text(receiptId, 200, startY + 20);

    doc.text(`Payment ID:`, 60, startY + 45);
    doc.text(req.query.pid || "N/A", 200, startY + 45);

    doc.text(`Amount Paid:`, 60, startY + 70);
    doc.text("₹500", 200, startY + 70);

    doc.text(`Status:`, 60, startY + 95);
    doc.fillColor("green").text("SUCCESS", 200, startY + 95);

    doc.fillColor("black");
    doc.text(`Date:`, 60, startY + 120);
    doc.text(new Date().toLocaleString(), 200, startY + 120);

    doc.moveDown(6);

    // 🔵 LINE
    doc.moveTo(50, doc.y).lineTo(550, doc.y).stroke();

    doc.moveDown(1.5);

    // 💬 FOOTER MESSAGE
    doc
        .fontSize(14)
        .fillColor("#2c7df0")
        .text("Thank you for your registration!", { align: "center" });

    doc.moveDown(0.5);

    doc
        .fontSize(10)
        .fillColor("gray")
        .text("This is a system-generated receipt. No signature required.", {
            align: "center",
        });

    doc.end();
});












// router.get("/receipt", (req, res) => {
//     const doc = new PDFDocument();

//     res.setHeader("Content-Type", "application/pdf");
//     res.setHeader("Content-Disposition", "attachment; filename=receipt.pdf");

//     doc.pipe(res);

//     doc.fontSize(22).text("Payment Receipt", { align: "center" });
//     doc.moveDown();

//     doc.fontSize(14).text(`Receipt ID: RECEIPT-${Date.now()}`);
//     doc.text(`Payment ID: ${req.query.pid}`);
//     doc.text(`Amount Paid: ₹500`);
//     doc.text(`Status: Successful`);
//     doc.text(`Date: ${new Date().toLocaleString()}`);

//     doc.moveDown();
//     doc.text("Thank you for your registration!", { align: "center" });

//     doc.end();
// });

module.exports = router;









// const express = require("express");
// const router = express.Router();
// const razorpay = require("../services/razorpay");

// router.get("/pay-now", (req, res) => {
//     res.redirect("/register/payment");
// });
// router.get("/payment", (req, res) => {
//     res.render("register/payment");
// });

// router.post("/create-order", async (req, res) => {
//     const options = {
//         amount: 500 * 100, // 500 INR
//         currency: "INR",
//         receipt: "order_rcpt_" + Date.now(),
//     };

//     const order = await razorpay.orders.create(options);

//     res.json(order);
// });

// module.exports = router;