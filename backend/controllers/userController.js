import mongoose from "mongoose";

import { User } from "../Models/userSchema.js";

import { accessToken as generateAccessToken, refreshToken as generateRefreshToken } from "../Utils/jwt.js";

import AppError from "../Utils/AppError.js" //custom error handler

import jwt from "jsonwebtoken";

import { sendVerificationEmail } from "../Config/email.js";


//Create a function that handles user registration

export const registerUser = async (req, res) => {
    try {
        const { firstName, lastName, email, phoneNumber, password, confirmPassword } = req.body;

        //Check if the password and confirm password match
        if (password !== confirmPassword) {
            return new AppError("Passwords do not match", 400)
        }

        //check if user already exists
        const findUser = await User.findOne({ email: email.toLowerCase() }) //findOne mongoDB method returns the first item that matches the condition

        if (findUser) {
            return next(new AppError("User already exist", 401))
        }

        //Now save the user data into the database
        const user = await User.create({
            firstName,
            lastName,
            email,
            phoneNumber,
            password
        })

        //Generate access token and refresh token for the user
        const verificationToken = generateAccessToken(user._id, user.email);

        //Generate a verification link from the client url
        const verificationLink = `${process.env.CLIENT_URL || "http://localhost:5173"}/verify-email/${verificationToken}`;

        //find user by id and update the verificationToken in the database

        await User.findByIdAndUpdate(user._id, { verificationToken: verificationToken })

        //Send the verification link to the user's email address
        try {
            await sendVerificationEmail(user.email, verificationLink);

        } catch (err) {
            console.error("Error sending verification email:", err);
        }

        // return a success response
        res.status(201).json({
            status: "success",
            message: "User registered successfully. Check your email to verify your account.",
            data: user
        })

    } catch (err) {
        res.status(500).json({
            status: "error",
            message: err.message
        });
    }
}

//Create a function that handles refresh token generation

export const refreshTokenRoute = async (req, res) => {
    const token = req.cookies.refreshToken;
    if (!token) return res.sendStatus(401);

    jwt.verify(token, process.env.JWT_REFRESH_SECRET, async (err, decoded) => {
        if (err) return res.sendStatus(403);

        try {
            const user = await User.findById(decoded.id);

            // token reuse or unknown token — treat as compromised
            if (!user || user.refreshToken !== token) {
                return res.sendStatus(403);
            }

            // rotate: issue a new refresh token, invalidate the old one
            const newAccessToken = generateAccessToken({ id: user._id });
            const newRefreshToken = generateRefreshToken({ id: user._id });

            user.refreshToken = newRefreshToken;
            await user.save();

            // Store the token using the HttpOnly 
            res.cookie('refreshToken', refreshToken, {
                httpOnly: true, //javascript cannot access this cookie, protects against XSS(Cross Site Scripting)
                secure: process.env.NODE_ENV === "Production",
                sameSite: "strict", // Cookie only sent from same site protects against CSRF(Cross Site Request Forgery)
                maxAge: process.env.JWT_REFRESH_EXPIRES_IN
            })

            res.json({ accessToken: newAccessToken });
        } catch (err) {
            res.sendStatus(500);
        }
    });
};

//Create an email verification function
export const verifyEmail = async (req, res) => {
    try {
        // get the token from request params
        const { token: verificationToken } = req.param

        const decoded = jwt.verify(verificationToken, process.env.JWT_ACCESS_SECRET);

        const user = await User.findById(decoded._id)

        if (!user) {
            return next(new AppError("User not found", 404))
            
        }

        if (isVerified) {
            return res.redirect(`${process.env.CLIENT_URL || "http://localhost:5173"}/login`);
        }

        user.isVerified = true
        user.verificationToken = undefined
        await user.save();
        return res.redirect(`${process.env.CLIENT_URL || "http://localhost:5173"}/login`);

    } catch (error) {
        if (process.env.NODE_ENV !== "production") console.log("Error:", error);
        return res.status(400).json({ message: "Invalid or expired token." });
    }
}

