const nodeMailer = require("nodemailer");
const dotenv = require("dotenv");
dotenv.config();

const mailSender = async (email, title, body) => {
  try {
    const emailUser = process.env.EMAIL_USER || process.env.MAIL_USER;
    const emailPass = process.env.EMAIL_PASS || process.env.MAIL_PASS;
    const mailHost = process.env.MAIL_HOST || "smtp.gmail.com";

    const transporter = nodeMailer.createTransport({
      host: mailHost,
      port: 587,
      secure: false,
      auth: {
        user: emailUser,
        pass: emailPass,
      },
    });

    const info = await transporter.sendMail({
      from: `"FoodFun" <${emailUser}>`,
      to: email,
      subject: title,
      html: body,
    });

    return info;
  } catch (err) {
    console.log("Email send failed:", err);
    throw err;
  }
};

module.exports = mailSender;
