const mongoose = require("mongoose");

const roommateProfileSchema = new mongoose.Schema(
    {
        user: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true,
            unique: true
        },

        age: {
            type: Number,
            required: true,
            min: 18
        },

        gender: {
            type: String,
            enum: ["Male", "Female", "Other"],
            required: true
        },

        occupation: {
            type: String,
            required: true,
            trim: true
        },

        budgetMin: {
            type: Number,
            required: true,
            min: 0
        },

        budgetMax: {
            type: Number,
            required: true,
            min: 0
        },

        preferredLocation: {
            type: String,
            required: true,
            trim: true
        },

        preferredGender: {
            type: String,
            enum: ["Male", "Female", "Any"],
            default: "Any"
        },

        smoking: {
            type: Boolean,
            default: false
        },

        drinking: {
            type: Boolean,
            default: false
        },

        foodPreference: {
            type: String,
            enum: ["Vegetarian", "Non-Vegetarian", "Eggetarian", "Any"],
            default: "Any"
        },

        pets: {
            type: Boolean,
            default: false
        },

        description: {
            type: String,
            trim: true,
            maxlength: 500
        }
    },
    {
        timestamps: true
    }
);

const RoommateProfile = mongoose.model(
    "RoommateProfile",
    roommateProfileSchema
);

module.exports = RoommateProfile;