import mongoose from "mongoose";
import validator from "validator";
import bcrypt from "bcrypt";

//create a variable to holds the user schema
const userSchema = new mongoose.Schema({

    firstName: {
        type: String,
        required: [true, "Please provide your first name"]
    },

    lastName: {
        type: String,
        required: [true, "Please provide your last name"]
    },

    email: {
        type: String,
        required: [true, "Please provide your email"],
        unique: true,
        trim: true,
        lowercase: true, // converts the email to lowercase before saving it to the database
        validate: {
            validator: (value) => validator.isEmail(value),
            message: "Please provide a valid email address"
        }
    },

    phoneNumber: {
        type: String,
        required: [true, "Please provide your phone number"],
        unique: true,
        validate: {
            validator: (value) => validator.isMobilePhone(value),
            message: "Please provide a valid phone number"
        }
    },

    isVerified: {
        type: Boolean,
        default: false
    },

    password: {
        type: String,
        validate: {
            validator: function (value) {
                return validator.isStrongPassword(value, {
                    minLength: 6,
                    minLowercase: 1,
                    minUppercase: 1,
                    minNumbers: 1,
                    minSymbols: 1
                })
            },
            message: "Password must be at least 6 characters long and contain at least one lowercase letter, one uppercase letter, one number, and one symbol"
        }
    },

    verificationToken: {
        type: String
    },

    refreshToken: {
        type: String,
        default: null
    },

    createdAt: {
        type: Date,
        default: Date.now
    },

}, { timestamps: true }

);

userSchema.pre("save", async function () {
    if (!this.isModified("password")) return; // do not encrypt if the password has not been modified

    if (this.password.startsWith("$2b$")) {
        return; // password is already hashed, do not hash again
    }

    if (this.password) {

        const bcrypt = await import("bcrypt");

        this.password = await bcrypt.hash(this.password, 10);
    }
})

//Create a model from the schema and export it
export const User = mongoose.model("User", userSchema);