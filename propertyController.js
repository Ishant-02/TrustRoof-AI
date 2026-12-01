const Property = require("../models/Property");
const cloudinary = require("../config/cloudinary");

const addProperty = async (req, res) => {

    try {

        const {
            title,
            description,
            rent,
            location,
            bedrooms,
            bathrooms,
            furnished,
            amenities,
            images
        } = req.body;

        // 1. Check required fields
        if (
            !title ||
            !description ||
            !rent ||
            !location ||
            !bedrooms ||
            !bathrooms
        ) {
            return res.status(400).json({
                success: false,
                message: "Required fields are missing."
            });
        }

        // 2. Create property
        const property = await Property.create({
            owner: req.user._id,
            title,
            description,
            rent,
            location,
            bedrooms,
            bathrooms,
            furnished,
            amenities,
            images
        });

        // 3. Send response
        return res.status(201).json({
            success: true,
            message: "Property added successfully.",
            data: property
        });

    } catch (error) {

        console.error("Add Property Error:", error);

        return res.status(500).json({
            success: false,
            message: "Internal Server Error"
        });
    }
};

const getAllProperties = async (req, res) => {

    try {

        const {
            location,
            minRent,
            maxRent,
            bedrooms,
            bathrooms,
            furnished,
            available,
            page = 1,
            limit = 10,
            sort = "newest"
        } = req.query;

        // Build filter
        const filter = {
            approvalStatus: "Approved"
        };

        // Location
        if (location) {
            filter.location = {
                $regex: location,
                $options: "i"
            };
        }

        // Rent
        if (minRent || maxRent) {
            filter.rent = {};

            if (minRent) {
                filter.rent.$gte = Number(minRent);
            }

            if (maxRent) {
                filter.rent.$lte = Number(maxRent);
            }
        }

        // Bedrooms
        if (bedrooms) {
            filter.bedrooms = Number(bedrooms);
        }

        // Bathrooms
        if (bathrooms) {
            filter.bathrooms = Number(bathrooms);
        }

        // Furnished
        if (furnished) {
            filter.furnished = furnished;
        }

        // Availability
        if (available !== undefined) {
            filter.available = available === "true";
        }

        // Pagination
        const pageNumber = Math.max(Number(page), 1);
        const limitNumber = Math.min(Math.max(Number(limit), 1), 50);
        const skip = (pageNumber - 1) * limitNumber;

        // Sorting
        let sortOption = { createdAt: -1 };

        if (sort === "oldest") {
            sortOption = { createdAt: 1 };
        }

        if (sort === "lowRent") {
            sortOption = { rent: 1 };
        }

        if (sort === "highRent") {
            sortOption = { rent: -1 };
        }

        // Get total count
        const totalProperties = await Property.countDocuments(filter);

        // Get properties
        const properties = await Property.find(filter)
            .populate("owner", "fullName email phone")
            .sort(sortOption)
            .skip(skip)
            .limit(limitNumber);

        return res.status(200).json({
            success: true,
            count: properties.length,
            totalProperties,
            currentPage: pageNumber,
            totalPages: Math.ceil(totalProperties / limitNumber),
            data: properties
        });

    } catch (error) {

        console.error("Get Properties Error:", error);

        return res.status(500).json({
            success: false,
            message: "Internal Server Error"
        });
    }
};

const getPropertyById = async (req, res) => {

    try {

        const property = await Property.findById(req.params.id)
            .populate("owner", "fullName email phone");

        if (!property) {
            return res.status(404).json({
                success: false,
                message: "Property not found."
            });
        }

        return res.status(200).json({
            success: true,
            data: property
        });

    } catch (error) {

        console.error("Get Property Error:", error);

        return res.status(500).json({
            success: false,
            message: "Internal Server Error"
        });
    }
};

const updateProperty = async (req, res) => {

    try {

        const property = await Property.findById(req.params.id);

        if (!property) {
            return res.status(404).json({
                success: false,
                message: "Property not found."
            });
        }

        // Check ownership
        if (property.owner.toString() !== req.user._id.toString()) {
            return res.status(403).json({
                success: false,
                message: "You are not authorized to update this property."
            });
        }

        const updatedProperty = await Property.findByIdAndUpdate(
            req.params.id,
            req.body,
            {
                new: true,
                runValidators: true
            }
        ).populate("owner", "fullName email phone");

        return res.status(200).json({
            success: true,
            message: "Property updated successfully.",
            data: updatedProperty
        });

    } catch (error) {

        console.error("Update Property Error:", error);

        return res.status(500).json({
            success: false,
            message: "Internal Server Error"
        });
    }
};

const deleteProperty = async (req, res) => {

    try {

        const property = await Property.findById(req.params.id);

        if (!property) {
            return res.status(404).json({
                success: false,
                message: "Property not found."
            });
        }

        // Check ownership
        if (property.owner.toString() !== req.user._id.toString()) {
            return res.status(403).json({
                success: false,
                message: "You are not authorized to delete this property."
            });
        }

        await Property.findByIdAndDelete(req.params.id);

        return res.status(200).json({
            success: true,
            message: "Property deleted successfully."
        });

    } catch (error) {

        console.error("Delete Property Error:", error);

        return res.status(500).json({
            success: false,
            message: "Internal Server Error"
        });
    }
};

const uploadPropertyImages = async (req, res) => {

    try {

        const { propertyId } = req.params;

        // 1. Check property exists
        const property = await Property.findById(propertyId);

        if (!property) {
            return res.status(404).json({
                success: false,
                message: "Property not found."
            });
        }

        // 2. Check property ownership
        if (property.owner.toString() !== req.user._id.toString()) {
            return res.status(403).json({
                success: false,
                message: "You are not authorized to upload images for this property."
            });
        }

        // 3. Check images
        if (!req.files || req.files.length === 0) {
            return res.status(400).json({
                success: false,
                message: "Please upload at least one image."
            });
        }

        // 4. Upload images to Cloudinary
        const uploadedImages = [];

        for (const file of req.files) {

            const result = await new Promise((resolve, reject) => {

                cloudinary.uploader.upload_stream(
                    {
                        folder: "rentmate/properties",
                        resource_type: "image"
                    },
                    (error, result) => {

                        if (error) {
                            reject(error);
                        } else {
                            resolve(result);
                        }

                    }
                ).end(file.buffer);

            });

            uploadedImages.push(result.secure_url);
        }

        // 5. Save URLs in MongoDB
        property.images.push(...uploadedImages);

        await property.save();

        return res.status(200).json({
            success: true,
            message: "Property images uploaded successfully.",
            data: {
                propertyId: property._id,
                images: property.images
            }
        });

    } catch (error) {

        console.error("Upload Property Images Error:", error);

        return res.status(500).json({
            success: false,
            message: "Internal Server Error"
        });
    }
};

module.exports = {
    addProperty,
    getAllProperties,
    getPropertyById,
    updateProperty,
    deleteProperty,
    uploadPropertyImages
};