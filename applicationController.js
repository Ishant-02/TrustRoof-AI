const Application = require("../models/Application");
const Property = require("../models/Property");
const Notification = require("../models/Notification");

const applyForProperty = async (req, res) => {

    try {

        const { propertyId, message } = req.body;

        // 1. Check required fields
        if (!propertyId || !message) {
            return res.status(400).json({
                success: false,
                message: "Property ID and message are required."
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

        // 3. Check property availability
        if (!property.available) {
            return res.status(400).json({
                success: false,
                message: "This property is currently unavailable."
            });
        }

        // 4. Owner cannot apply for own property
        if (property.owner.toString() === req.user._id.toString()) {
            return res.status(403).json({
                success: false,
                message: "You cannot apply for your own property."
            });
        }

        // 5. Check duplicate application
        const existingApplication = await Application.findOne({
            applicant: req.user._id,
            property: propertyId
        });

        if (existingApplication) {
            return res.status(409).json({
                success: false,
                message: "You have already applied for this property."
            });
        }

        // 6. Create application
        const application = await Application.create({
            applicant: req.user._id,
            property: propertyId,
            message
        });

        await Notification.create({
            recipient: property.owner,
            type: "ApplicationReceived",
            message: `A new rental application has been received for ${property.title}.`,
            relatedApplication: application._id
        });

        return res.status(201).json({
            success: true,
            message: "Rental application submitted successfully.",
            data: application
        });

    } catch (error) {

        console.error("Apply Property Error:", error);

        return res.status(500).json({
            success: false,
            message: "Internal Server Error"
        });
    }
};

const getMyApplications = async (req, res) => {

    try {

        const applications = await Application.find({
            applicant: req.user._id
        })
            .populate(
                "property",
                "title rent location bedrooms bathrooms furnished"
            )
            .sort({ createdAt: -1 });

        return res.status(200).json({
            success: true,
            count: applications.length,
            data: applications
        });

    } catch (error) {

        console.error("Get My Applications Error:", error);

        return res.status(500).json({
            success: false,
            message: "Internal Server Error"
        });
    }
};

const getReceivedApplications = async (req, res) => {

    try {

        // Find properties owned by logged-in owner
        const properties = await Property.find({
            owner: req.user._id
        }).select("_id");

        const propertyIds = properties.map(property => property._id);

        // Find applications for owner's properties
        const applications = await Application.find({
            property: { $in: propertyIds }
        })
            .populate(
                "applicant",
                "fullName email phone"
            )
            .populate(
                "property",
                "title rent location bedrooms bathrooms furnished"
            )
            .sort({ createdAt: -1 });

        return res.status(200).json({
            success: true,
            count: applications.length,
            data: applications
        });

    } catch (error) {

        console.error("Get Received Applications Error:", error);

        return res.status(500).json({
            success: false,
            message: "Internal Server Error"
        });
    }
};

const updateApplicationStatus = async (req, res) => {

    try {

        const { status } = req.body;
        const { applicationId } = req.params;

        // 1. Validate status
        if (!["Approved", "Rejected"].includes(status)) {
            return res.status(400).json({
                success: false,
                message: "Status must be Approved or Rejected."
            });
        }

        // 2. Find application
        const application = await Application.findById(applicationId);

        if (!application) {
            return res.status(404).json({
                success: false,
                message: "Application not found."
            });
        }

        // 3. Find property
        const property = await Property.findById(application.property);

        if (!property) {
            return res.status(404).json({
                success: false,
                message: "Property not found."
            });
        }

        // 4. Check property ownership
        if (property.owner.toString() !== req.user._id.toString()) {
            return res.status(403).json({
                success: false,
                message: "You are not authorized to update this application."
            });
        }

        // 5. Prevent changing an already processed application
        if (application.status !== "Pending") {
            return res.status(400).json({
                success: false,
                message: "This application has already been processed."
            });
        }

        // 6. Update status
        application.status = status;
        await application.save();

        await Notification.create({
             recipient: application.applicant,
            type: status === "Approved"
            ? "ApplicationApproved"
            : "ApplicationRejected",
            message: status === "Approved"
            ? `Your rental application for ${property.title} has been approved.`
            : `Your rental application for ${property.title} has been rejected.`,
            relatedApplication: application._id
        });

        // 7. If approved, make property unavailable
        if (status === "Approved") {
            property.available = false;
            await property.save();

            // Reject other pending applications
            await Application.updateMany(
                {
                    property: application.property,
                    _id: { $ne: application._id },
                    status: "Pending"
                },
                {
                    $set: { status: "Rejected" }
                }
            );
        }

        return res.status(200).json({
            success: true,
            message: `Application ${status.toLowerCase()} successfully.`,
            data: application
        });

    } catch (error) {

        console.error("Update Application Status Error:", error);

        return res.status(500).json({
            success: false,
            message: "Internal Server Error"
        });
    }
};

// TENANT → CANCEL APPLICATION
const cancelApplication = async (req, res) => {

    try {

        const { applicationId } = req.params;

        const application = await Application.findById(applicationId);

        // 1. Check application exists
        if (!application) {
            return res.status(404).json({
                success: false,
                message: "Application not found."
            });
        }

        // 2. Check ownership
        if (
            application.applicant.toString() !==
            req.user._id.toString()
        ) {
            return res.status(403).json({
                success: false,
                message: "You are not authorized to cancel this application."
            });
        }

        // 3. Only pending applications can be cancelled
        if (application.status !== "Pending") {
            return res.status(400).json({
                success: false,
                message: "Only pending applications can be cancelled."
            });
        }

        // 4. Cancel application
        application.status = "Cancelled";

        await application.save();

        return res.status(200).json({
            success: true,
            message: "Application cancelled successfully.",
            data: {
                _id: application._id,
                status: application.status
            }
        });

    } catch (error) {

        console.error("Cancel Application Error:", error);

        return res.status(500).json({
            success: false,
            message: "Internal Server Error"
        });
    }
};

module.exports = {
    applyForProperty,
    getMyApplications,
    getReceivedApplications,
    updateApplicationStatus,
    cancelApplication
};