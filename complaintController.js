const Complaint = require("../models/Complaint");
const Property = require("../models/Property");

// Tenant → Raise Complaint
const raiseComplaint = async (req, res) => {
    try {
        const { propertyId, category, description } = req.body;

        // 1. Check required fields
        if (!propertyId || !category || !description) {
            return res.status(400).json({
                success: false,
                message: "Property, category and description are required."
            });
        }

        // 2. Check property exists
        const property = await Property.findById(propertyId);

        if (!property) {
            return res.status(404).json({
                success: false,
                message: "Property not found."
            });
        }

        // 3. Check property is approved and available
        if (property.approvalStatus !== "Approved") {
            return res.status(400).json({
                success: false,
                message: "Complaint can only be raised for an approved property."
            });
        }

        // 4. Create complaint
        const complaint = await Complaint.create({
            raisedBy: req.user._id,
            property: propertyId,
            category,
            description
        });

        return res.status(201).json({
            success: true,
            message: "Complaint raised successfully.",
            data: complaint
        });

    } catch (error) {
        console.error("Raise Complaint Error:", error);

        return res.status(500).json({
            success: false,
            message: "Internal Server Error"
        });
    }
};


// Tenant → Get My Complaints
const getMyComplaints = async (req, res) => {
    try {
        const complaints = await Complaint.find({
            raisedBy: req.user._id
        })
            .populate(
                "property",
                "title rent location"
            )
            .sort({ createdAt: -1 });

        return res.status(200).json({
            success: true,
            count: complaints.length,
            data: complaints
        });

    } catch (error) {
        console.error("Get My Complaints Error:", error);

        return res.status(500).json({
            success: false,
            message: "Internal Server Error"
        });
    }
};


// Owner → Get Complaints for My Properties
const getOwnerComplaints = async (req, res) => {
    try {
        // Find owner's properties
        const properties = await Property.find({
            owner: req.user._id
        }).select("_id");

        const propertyIds = properties.map(
            property => property._id
        );

        // Find complaints for those properties
        const complaints = await Complaint.find({
            property: { $in: propertyIds }
        })
            .populate(
                "raisedBy",
                "fullName email phone"
            )
            .populate(
                "property",
                "title location"
            )
            .sort({ createdAt: -1 });

        return res.status(200).json({
            success: true,
            count: complaints.length,
            data: complaints
        });

    } catch (error) {
        console.error("Get Owner Complaints Error:", error);

        return res.status(500).json({
            success: false,
            message: "Internal Server Error"
        });
    }
};

// Owner → Update Complaint Status
const updateComplaintStatus = async (req, res) => {
    try {
        const { complaintId } = req.params;
        const { status } = req.body;

        // 1. Check status
        const allowedStatuses = [
            "In Progress",
            "Resolved",
            "Rejected"
        ];

        if (!allowedStatuses.includes(status)) {
            return res.status(400).json({
                success: false,
                message: "Invalid complaint status."
            });
        }

        // 2. Find complaint
        const complaint = await Complaint.findById(complaintId);

        if (!complaint) {
            return res.status(404).json({
                success: false,
                message: "Complaint not found."
            });
        }

        // 3. Check property belongs to logged-in owner
        const property = await Property.findOne({
            _id: complaint.property,
            owner: req.user._id
        });

        if (!property) {
            return res.status(403).json({
                success: false,
                message: "You are not authorized to update this complaint."
            });
        }

        // 4. Update status
        complaint.status = status;

        await complaint.save();

        return res.status(200).json({
            success: true,
            message: "Complaint status updated successfully.",
            data: complaint
        });

    } catch (error) {
        console.error("Update Complaint Status Error:", error);

        return res.status(500).json({
            success: false,
            message: "Internal Server Error"
        });
    }
};


module.exports = {
    raiseComplaint,
    getMyComplaints,
    getOwnerComplaints,
    updateComplaintStatus
};