const mongoose = require("mongoose");

const favoriteSchema = new mongoose.Schema(
    {
        user: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },

        property: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Property",
            required: true
        }
    },
    {
        timestamps: true
    }
);

// Same user same property ko multiple times favorite nahi kar sakta
favoriteSchema.index(
    { user: 1, property: 1 },
    { unique: true }
);

module.exports = mongoose.model("Favorite", favoriteSchema);