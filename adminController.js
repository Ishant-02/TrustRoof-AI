const User = require("../models/User");
const Property = require("../models/Property");
const Favorite = require("../models/Favorite");
const Application = require("../models/Application");
const Notification = require("../models/Notification");
const RoommateProfile = require("../models/RoommateProfile");


// GET ALL USERS
const getAllUsers = async (req, res) => {

    try {

        const users = await User.find()
            .select("-password")
            .sort({ createdAt: -1 });

        return res.status(200).json({
            success: true,
            count: users.length,
            data: users
        });

    } catch (error) {

        console.error("Get All Users Error:", error);

        return res.status(500).json({
            success: false,
            message: "Internal Server Error"
        });
    }
};

// GET USER BY ID - ADMIN
const getUserById = async (req, res) => {

    try {

        const { userId } = req.params;

        const user = await User.findById(userId)
            .select("-password");

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found."
            });
        }

        return res.status(200).json({
            success: true,
            data: user
        });

    } catch (error) {

        console.error("Admin Get User Error:", error);

        return res.status(500).json({
            success: false,
            message: "Internal Server Error"
        });
    }
};

// ACTIVATE / DEACTIVATE USER - ADMIN
const updateUserStatus = async (req, res) => {

    try {

        const { userId } = req.params;
        const { isActive } = req.body;

        // 1. Validate isActive
        if (typeof isActive !== "boolean") {
            return res.status(400).json({
                success: false,
                message: "isActive must be true or false."
            });
        }

        // 2. Find user
        const user = await User.findById(userId);

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found."
            });
        }

        // 3. Prevent admin from deactivating themselves
        if (
            user._id.toString() === req.user._id.toString() &&
            isActive === false
        ) {
            return res.status(400).json({
                success: false,
                message: "You cannot deactivate your own admin account."
            });
        }

        // 4. Update status
        user.isActive = isActive;

        await user.save();

        return res.status(200).json({
            success: true,
            message: isActive
                ? "User activated successfully."
                : "User deactivated successfully.",
            data: {
                _id: user._id,
                fullName: user.fullName,
                email: user.email,
                role: user.role,
                isActive: user.isActive
            }
        });

    } catch (error) {

        console.error("Update User Status Error:", error);

        return res.status(500).json({
            success: false,
            message: "Internal Server Error"
        });
    }
};

// DELETE USER - ADMIN
const deleteUserByAdmin = async (req, res) => {

    try {

        const { userId } = req.params;

        // 1. Find user
        const user = await User.findById(userId);

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found."
            });
        }

        // 2. Prevent admin from deleting themselves
        if (user._id.toString() === req.user._id.toString()) {
            return res.status(400).json({
                success: false,
                message: "You cannot delete your own admin account."
            });
        }

        // 3. Find user's properties
        const properties = await Property.find({
            owner: userId
        }).select("_id");

        const propertyIds = properties.map(
            property => property._id
        );

        // 4. Find applications related to user's properties
        const propertyApplications = await Application.find({
            property: { $in: propertyIds }
        }).select("_id");

        const propertyApplicationIds = propertyApplications.map(
            application => application._id
        );

        // 5. Delete notifications related to those applications
        if (propertyApplicationIds.length > 0) {
            await Notification.deleteMany({
                relatedApplication: {
                    $in: propertyApplicationIds
                }
            });
        }

        // 6. Delete user's own applications
        const userApplications = await Application.find({
            applicant: userId
        }).select("_id");

        const userApplicationIds = userApplications.map(
            application => application._id
        );

        // Delete notifications related to user's applications
        if (userApplicationIds.length > 0) {
            await Notification.deleteMany({
                relatedApplication: {
                    $in: userApplicationIds
                }
            });
        }

        // 7. Delete all user's applications
        await Application.deleteMany({
            applicant: userId
        });

        // Delete applications received on user's properties
        if (propertyIds.length > 0) {
            await Application.deleteMany({
                property: { $in: propertyIds }
            });
        }

        // 8. Delete user's favorites
        await Favorite.deleteMany({
            user: userId
        });

        // 9. Delete notifications received by user
        await Notification.deleteMany({
            recipient: userId
        });

        // 10. Delete roommate profile
        await RoommateProfile.deleteOne({
            user: userId
        });

        // 11. Delete user's properties
        if (propertyIds.length > 0) {
            await Property.deleteMany({
                _id: { $in: propertyIds }
            });
        }

        // 12. Finally delete user
        await User.findByIdAndDelete(userId);

        return res.status(200).json({
            success: true,
            message: "User and related data deleted successfully.",
            data: {
                userId,
                deletedProperties: propertyIds.length,
                deletedApplications:
                    userApplicationIds.length +
                    propertyApplicationIds.length
            }
        });

    } catch (error) {

        console.error("Admin Delete User Error:", error);

        return res.status(500).json({
            success: false,
            message: "Internal Server Error"
        });
    }
};


// GET PENDING OWNER VERIFICATIONS
const getPendingOwners = async (req, res) => {

    try {

        const owners = await User.find({
            role: "owner",
            isVerified: false
        })
            .select("-password")
            .sort({ createdAt: -1 });

        return res.status(200).json({
            success: true,
            count: owners.length,
            data: owners
        });

    } catch (error) {

        console.error("Get Pending Owners Error:", error);

        return res.status(500).json({
            success: false,
            message: "Internal Server Error"
        });
    }
};


// VERIFY OWNER
const verifyOwner = async (req, res) => {

    try {

        const { userId } = req.params;

        const user = await User.findById(userId);

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found."
            });
        }

        if (user.role !== "owner") {
            return res.status(400).json({
                success: false,
                message: "Only owners can be verified."
            });
        }

        if (user.isVerified) {
            return res.status(400).json({
                success: false,
                message: "Owner is already verified."
            });
        }

        user.isVerified = true;

        await user.save();

        return res.status(200).json({
            success: true,
            message: "Owner verified successfully.",
            data: {
                _id: user._id,
                fullName: user.fullName,
                email: user.email,
                role: user.role,
                isVerified: user.isVerified
            }
        });

    } catch (error) {

        console.error("Verify Owner Error:", error);

        return res.status(500).json({
            success: false,
            message: "Internal Server Error"
        });
    }
};

// REJECT OWNER VERIFICATION - ADMIN
const rejectOwner = async (req, res) => {

    try {

        const { userId } = req.params;

        const user = await User.findById(userId);

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found."
            });
        }

        if (user.role !== "owner") {
            return res.status(400).json({
                success: false,
                message: "Only owners can be rejected."
            });
        }

        if (!user.isVerified) {
            return res.status(400).json({
                success: false,
                message: "Owner is already unverified."
            });
        }

        user.isVerified = false;

        await user.save();

        return res.status(200).json({
            success: true,
            message: "Owner verification rejected successfully.",
            data: {
                _id: user._id,
                fullName: user.fullName,
                email: user.email,
                role: user.role,
                isVerified: user.isVerified
            }
        });

    } catch (error) {

        console.error("Reject Owner Error:", error);

        return res.status(500).json({
            success: false,
            message: "Internal Server Error"
        });
    }
};

// GET ALL PROPERTIES - ADMIN
const getAllPropertiesForAdmin = async (req, res) => {

    try {

        const properties = await Property.find()
            .populate(
                "owner",
                "fullName email phone isVerified"
            )
            .sort({ createdAt: -1 });

        return res.status(200).json({
            success: true,
            count: properties.length,
            data: properties
        });

    } catch (error) {

        console.error("Admin Get All Properties Error:", error);

        return res.status(500).json({
            success: false,
            message: "Internal Server Error"
        });
    }
};

// DELETE PROPERTY - ADMIN
const deletePropertyByAdmin = async (req, res) => {

    try {

        const { propertyId } = req.params;

        // 1. Find property
        const property = await Property.findById(propertyId);

        if (!property) {
            return res.status(404).json({
                success: false,
                message: "Property not found."
            });
        }

        // 2. Find related applications
        const applications = await Application.find({
            property: propertyId
        }).select("_id");

        const applicationIds = applications.map(
            application => application._id
        );

        // 3. Delete related notifications
        if (applicationIds.length > 0) {
            await Notification.deleteMany({
                relatedApplication: {
                    $in: applicationIds
                }
            });
        }

        // 4. Delete related applications
        await Application.deleteMany({
            property: propertyId
        });

        // 5. Delete property
        await Property.findByIdAndDelete(propertyId);

        return res.status(200).json({
            success: true,
            message: "Property and related data deleted successfully.",
            data: {
                propertyId
            }
        });

    } catch (error) {

        console.error("Admin Delete Property Error:", error);

        return res.status(500).json({
            success: false,
            message: "Internal Server Error"
        });
    }
};

// GET PENDING PROPERTY VERIFICATIONS - ADMIN
const getPendingProperties = async (req, res) => {

    try {

        const properties = await Property.find({
            approvalStatus: "Pending"
        })
            .populate(
                "owner",
                "fullName email phone isVerified"
            )
            .sort({ createdAt: -1 });

        return res.status(200).json({
            success: true,
            count: properties.length,
            data: properties
        });

    } catch (error) {

        console.error("Get Pending Properties Error:", error);

        return res.status(500).json({
            success: false,
            message: "Internal Server Error"
        });
    }
};

// APPROVE PROPERTY - ADMIN
const approveProperty = async (req, res) => {

    try {

        const { propertyId } = req.params;

        const property = await Property.findById(propertyId);

        if (!property) {
            return res.status(404).json({
                success: false,
                message: "Property not found."
            });
        }

        if (property.approvalStatus === "Approved") {
            return res.status(400).json({
                success: false,
                message: "Property is already approved."
            });
        }

        property.approvalStatus = "Approved";

        await property.save();

        return res.status(200).json({
            success: true,
            message: "Property approved successfully.",
            data: {
                _id: property._id,
                title: property.title,
                owner: property.owner,
                approvalStatus: property.approvalStatus
            }
        });

    } catch (error) {

        console.error("Approve Property Error:", error);

        return res.status(500).json({
            success: false,
            message: "Internal Server Error"
        });
    }
};

// REJECT PROPERTY - ADMIN
const rejectProperty = async (req, res) => {

    try {

        const { propertyId } = req.params;

        const property = await Property.findById(propertyId);

        if (!property) {
            return res.status(404).json({
                success: false,
                message: "Property not found."
            });
        }

        if (property.approvalStatus === "Rejected") {
            return res.status(400).json({
                success: false,
                message: "Property is already rejected."
            });
        }

        property.approvalStatus = "Rejected";

        await property.save();

        return res.status(200).json({
            success: true,
            message: "Property rejected successfully.",
            data: {
                _id: property._id,
                title: property.title,
                owner: property.owner,
                approvalStatus: property.approvalStatus
            }
        });

    } catch (error) {

        console.error("Reject Property Error:", error);

        return res.status(500).json({
            success: false,
            message: "Internal Server Error"
        });
    }
};

// Admin → Update Property Safety Score
const updatePropertySafetyScore = async (req, res) => {
    try {
        const { propertyId } = req.params;
        const { safetyScore } = req.body;

        // 1. Check safety score is provided
        if (safetyScore === undefined || safetyScore === null) {
            return res.status(400).json({
                success: false,
                message: "Safety score is required."
            });
        }

        // 2. Check safety score is a number
        if (typeof safetyScore !== "number") {
            return res.status(400).json({
                success: false,
                message: "Safety score must be a number."
            });
        }

        // 3. Check range
        if (safetyScore < 0 || safetyScore > 10) {
            return res.status(400).json({
                success: false,
                message: "Safety score must be between 0 and 10."
            });
        }

        // 4. Find property
        const property = await Property.findById(propertyId);

        if (!property) {
            return res.status(404).json({
                success: false,
                message: "Property not found."
            });
        }

        // 5. Update safety score
        property.safetyScore = safetyScore;

        await property.save();

        return res.status(200).json({
            success: true,
            message: "Property safety score updated successfully.",
            data: {
                _id: property._id,
                title: property.title,
                safetyScore: property.safetyScore
            }
        });

    } catch (error) {
        console.error("Update Safety Score Error:", error);

        return res.status(500).json({
            success: false,
            message: "Internal Server Error"
        });
    }
};


module.exports = {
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
};