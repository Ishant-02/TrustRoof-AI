const Favorite = require("../models/Favorite");
const Property = require("../models/Property");

const addFavorite = async (req, res) => {

    try {

        const { propertyId } = req.body;

        // 1. Check property ID
        if (!propertyId) {
            return res.status(400).json({
                success: false,
                message: "Property ID is required."
            });
        }

        // 2. Check if property exists
        const property = await Property.findById(propertyId);

        if (!property) {
            return res.status(404).json({
                success: false,
                message: "Property not found."
            });
        }

        // 3. Check if already favorited
        const existingFavorite = await Favorite.findOne({
            user: req.user._id,
            property: propertyId
        });

        if (existingFavorite) {
            return res.status(409).json({
                success: false,
                message: "Property is already in favorites."
            });
        }

        // 4. Create favorite
        const favorite = await Favorite.create({
            user: req.user._id,
            property: propertyId
        });

        return res.status(201).json({
            success: true,
            message: "Property added to favorites.",
            data: favorite
        });

    } catch (error) {

        console.error("Add Favorite Error:", error);

        return res.status(500).json({
            success: false,
            message: "Internal Server Error"
        });
    }
};

const getMyFavorites = async (req, res) => {

    try {

        const favorites = await Favorite.find({
            user: req.user._id
        })
            .populate("property")
            .sort({ createdAt: -1 });

        return res.status(200).json({
            success: true,
            count: favorites.length,
            data: favorites
        });

    } catch (error) {

        console.error("Get Favorites Error:", error);

        return res.status(500).json({
            success: false,
            message: "Internal Server Error"
        });
    }
};

const removeFavorite = async (req, res) => {

    try {

        const { propertyId } = req.params;

        const favorite = await Favorite.findOne({
            user: req.user._id,
            property: propertyId
        });

        if (!favorite) {
            return res.status(404).json({
                success: false,
                message: "Property is not in your favorites."
            });
        }

        await Favorite.findByIdAndDelete(favorite._id);

        return res.status(200).json({
            success: true,
            message: "Property removed from favorites."
        });

    } catch (error) {

        console.error("Remove Favorite Error:", error);

        return res.status(500).json({
            success: false,
            message: "Internal Server Error"
        });
    }
};

module.exports = {
    addFavorite,
    getMyFavorites,
    removeFavorite
};