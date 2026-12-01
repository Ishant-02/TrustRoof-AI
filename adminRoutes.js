const express = require("express");

const authMiddleware = require("../middleware/authMiddleware");
const adminMiddleware = require("../middleware/adminMiddleware");

const {
    getAllUsers,
    getUserById,
    updateUserStatus,
    deleteUserByAdmin,
    getPendingOwners,
    verifyOwner,
    rejectOwner,
    getAllPropertiesForAdmin,
    deletePropertyByAdmin,
    getPendingProperties,
    approveProperty,
    rejectProperty,
    updatePropertySafetyScore
} = require("../controllers/adminController");

const router = express.Router();

// Admin → Get all users
router.get(
    "/users",
    authMiddleware,
    adminMiddleware,
    getAllUsers
);

// Admin → Get user by ID

router.get(
    "/users/:userId",
    authMiddleware,
    adminMiddleware,
    getUserById
);

// Admin → Activate / Deactivate user

router.patch(
    "/users/:userId/status",
    authMiddleware,
    adminMiddleware,
    updateUserStatus
);

// Admin → Delete user

router.delete(
    "/users/:userId",
    authMiddleware,
    adminMiddleware,
    deleteUserByAdmin
);

// Admin → Get pending owner verifications
router.get(
    "/pending-owners",
    authMiddleware,
    adminMiddleware,
    getPendingOwners
);

// Admin → Verify owner
router.patch(
    "/verify-owner/:userId",
    authMiddleware,
    adminMiddleware,
    verifyOwner
);

// Admin → Reject owner verification

router.patch(
    "/reject-owner/:userId",
    authMiddleware,
    adminMiddleware,
    rejectOwner
);

// Admin → Get all properties

router.get(
    "/properties",
    authMiddleware,
    adminMiddleware,
    getAllPropertiesForAdmin
);

// Admin → Delete property

router.delete(
    "/properties/:propertyId",
    authMiddleware,
    adminMiddleware,
    deletePropertyByAdmin
);

// Admin → Get pending properties

router.get(
    "/pending-properties",
    authMiddleware,
    adminMiddleware,
    getPendingProperties
);

// Admin → Approve property

router.patch(
    "/approve-property/:propertyId",
    authMiddleware,
    adminMiddleware,
    approveProperty
);

router.patch(
    "/reject-property/:propertyId",
    authMiddleware,
    adminMiddleware,
    rejectProperty
);

// Admin → Update Property Safety Score

router.patch(
    "/properties/:propertyId/safety-score",
    authMiddleware,
    adminMiddleware,
    updatePropertySafetyScore
);

module.exports = router;