const express = require("express");

const authMiddleware = require("../middleware/authMiddleware");

const {
    addFavorite,
    getMyFavorites,
    removeFavorite
} = require("../controllers/favoriteController");

const router = express.Router();

router.post("/add", authMiddleware, addFavorite);

router.get("/", authMiddleware, getMyFavorites);

router.delete("/:propertyId", authMiddleware, removeFavorite);

module.exports = router;