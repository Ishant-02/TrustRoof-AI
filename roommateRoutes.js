const express = require("express");

const authMiddleware = require("../middleware/authMiddleware");
const roleMiddleware = require("../middleware/roleMiddleware");

const {
    createRoommateProfile,
    getMyRoommateProfile,
    updateRoommateProfile,
    getRoommateMatches,
    deleteRoommateProfile
} = require("../controllers/roommateController");

const router = express.Router();

// Tenant → Create roommate profile
router.post(
    "/profile",
    authMiddleware,
    roleMiddleware("tenant"),
    createRoommateProfile
);

// Tenant → Get own roommate profile
router.get(
    "/profile",
    authMiddleware,
    roleMiddleware("tenant"),
    getMyRoommateProfile
);

router.patch(
    "/profile",
    authMiddleware,
    roleMiddleware("tenant"),
    updateRoommateProfile
);

router.get(
    "/matches",
    authMiddleware,
    roleMiddleware("tenant"),
    getRoommateMatches
);

router.delete(
    "/profile",
    authMiddleware,
    roleMiddleware("tenant"),
    deleteRoommateProfile
);

module.exports = router;