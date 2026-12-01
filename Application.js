const mongoose = require("mongoose");

const applicationSchema = new mongoose.Schema(
    {
        applicant: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },

        property: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Property",
            required: true
        },

        message: {
            type: String,
            required: true,
            trim: true
        },

        status: {
            type: String,
            enum: ["Pending", "Approved", "Rejected","Cancelled"],
            default: "Pending"
        }
    },
    {
        timestamps: true
    }
);

// Same user cannot apply for the same property multiple times
applicationSchema.index(
    { applicant: 1, property: 1 },
    { unique: true }
);

module.exports = mongoose.model("Application", applicationSchema);