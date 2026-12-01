const express = require("express");

const authMiddleware = require("../middleware/authMiddleware");
const roleMiddleware = require("../middleware/roleMiddleware");

const {
    applyForProperty,
    getMyApplications,
    getReceivedApplications,
    updateApplicationStatus,
    cancelApplication
} = require("../controllers/applicationController");

const router = express.Router();

// Tenant → Apply for property
router.post(
    "/apply",
    authMiddleware,
    roleMiddleware("tenant"),
    applyForProperty
);

// Tenant → View own applications
router.get(
    "/my",
    authMiddleware,
    roleMiddleware("tenant"),
    getMyApplications
);

// Owner → View received applications
router.get(
    "/received",
    authMiddleware,
    roleMiddleware("owner"),
    getReceivedApplications
);

// Owner → Approve / Reject application
router.patch(
    "/:applicationId/status",
    authMiddleware,
    roleMiddleware("owner"),
    updateApplicationStatus
);

// Tenant → Cancel application

router.patch(
    "/:applicationId/cancel",
    authMiddleware,
    roleMiddleware("tenant"),
    cancelApplication
);

module.exports = router;