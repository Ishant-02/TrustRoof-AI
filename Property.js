const mongoose = require("mongoose");

const propertySchema = new mongoose.Schema(
    {
        owner: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },

        title: {
            type: String,
            required: true,
            trim: true
        },

        description: {
            type: String,
            required: true,
            trim: true
        },

        rent: {
            type: Number,
            required: true,
            min: 0
        },

        location: {
            type: String,
            required: true,
            trim: true
        },

        bedrooms: {
            type: Number,
            required: true,
            min: 1
        },

        bathrooms: {
            type: Number,
            required: true,
            min: 1
        },

        furnished: {
            type: String,
            enum: ["Furnished", "Semi-Furnished", "Unfurnished"],
            default: "Unfurnished"
        },

        amenities: {
            type: [String],
            default: []
        },

        images: {
            type: [String],
            default: []
        },

        approvalStatus: {
            type: String,
            enum: ["Pending", "Approved", "Rejected"],
            default: "Pending"
        },

        safetyScore: {
            type: Number,
            min: 0,
            max: 10,
            default: null
        },

        available: {
            type: Boolean,
            default: true
        }
    },
    {
        timestamps: true
    }
);

module.exports = mongoose.model("Property", propertySchema);