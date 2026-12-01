const mongoose = require("mongoose");

const notificationSchema = new mongoose.Schema(
    {
        recipient: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },

        type: {
            type: String,
            enum: [
                "ApplicationReceived",
                "ApplicationApproved",
                "ApplicationRejected"
            ],
            required: true
        },

        message: {
            type: String,
            required: true,
            trim: true
        },

        relatedApplication: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Application",
            default: null
        },

        isRead: {
            type: Boolean,
            default: false
        }
    },
    {
        timestamps: true
    }
);

const Notification = mongoose.model(
    "Notification",
    notificationSchema
);

module.exports = Notification;