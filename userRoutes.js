const express = require("express");

const authMiddleware = require("../middleware/authMiddleware");

const {
    getMyProfile,
    updateMyProfile,
    changePassword
} = require("../controllers/userController");

const router = express.Router();

router.get(
    "/profile",
    authMiddleware,
    getMyProfile
);

router.put(
    "/profile",
    authMiddleware,
    updateMyProfile
);

router.put(
    "/change-password",
    authMiddleware,
    changePassword
);

module.exports = router;