import nodemailer from "nodemailer";
import dotenv from "dotenv";

dotenv.config();

//Create a transporter for nodemailer using the email service and authentication details from environment variables
const transporter = nodemailer.createTransport({
    host: process.env.EMAIL_HOST || "smpt.gmail.com",
    port: Number(process.env.EMAIL_PORT),
    secure: Number(process.env.EMAIL.PORT) === 465, // if EMAIL.PORT = 456 secure = true, else false,
    auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS
    }
})

//Send verification email
export const sendVerificationEmail = async (user, verificationLink) => {
    try {
        await transporter.sendMail({
            from: `"Jigsera" <${process.env.EMAIL_USER}>`,
            to: user.email,
            subject: "Verify your Email",
            text: `Welcome ${user.firstName}! Verify your email: ${verificationLink}`,
            html: `
        <h2>Welcome ${user.firstName}!</h2>
        <p>Please click the button below to verify your email.</p>
        <a href="${verificationLink}" 
           style="display:inline-block; padding:12px 24px; background-color:#4F46E5; color:#ffffff; text-decoration:none; border-radius:6px; font-weight:bold;">
           Verify Email
        </a>
      `
        });
    } catch (err) {
        console.error("Error sending verification email:", err);
        throw err;
    }
}