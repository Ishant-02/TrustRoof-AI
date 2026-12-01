const express = require("express");

const authMiddleware = require("../middleware/authMiddleware");
const roleMiddleware = require("../middleware/roleMiddleware");

const {
    raiseComplaint,
    getMyComplaints,
    getOwnerComplaints,
    updateComplaintStatus
} = require("../controllers/complaintController");

const router = express.Router();

// Tenant → Raise Complaint
router.post(
    "/raise",
    authMiddleware,
    roleMiddleware("tenant"),
    raiseComplaint
);

// Tenant → View Own Complaints
router.get(
    "/my",
    authMiddleware,
    roleMiddleware("tenant"),
    getMyComplaints
);

// Owner → View Complaints for Own Properties
router.get(
    "/owner",
    authMiddleware,
    roleMiddleware("owner"),
    getOwnerComplaints
);

// Owner → Update Complaint Status
router.patch(
    "/:complaintId/status",
    authMiddleware,
    roleMiddleware("owner"),
    updateComplaintStatus
);

module.exports = router;