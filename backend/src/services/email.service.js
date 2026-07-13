// console.log("EMAIL:", process.env.EMAIL);
// console.log("APP PASSWORD:", process.env.EMAIL_PASSWORD ? "Loaded" : "Not Loaded");

const nodemailer = require("nodemailer");

const transporter = nodemailer.createTransport({
  host: "smtp.gmail.com",
  port: 465,
  secure: true,
  auth: {
    user: process.env.EMAIL,
    pass: process.env.EMAIL_PASSWORD,
  },
  tls: {
    rejectUnauthorized: false,
  },
});

const sendEmail = async (to, subject, html) => {
    await transporter.verify();
    console.log("SMTP connected");

  await transporter.sendMail({
    from: `"School Management System" <${process.env.EMAIL}>`,
    to,
    subject,
    html,
  });
  console.log("Email sent successfully");
};

module.exports = sendEmail;