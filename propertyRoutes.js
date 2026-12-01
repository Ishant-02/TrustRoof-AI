const roleMiddleware = require("../middleware/roleMiddleware");
const express = require("express");

const authMiddleware = require("../middleware/authMiddleware");
const upload = require("../middleware/uploadMiddleware");

const {
    addProperty,
    getAllProperties,
    getPropertyById,
    updateProperty,
    deleteProperty,
    uploadPropertyImages
} = require("../controllers/propertyController");

const router = express.Router();

router.post(
    "/add",
    authMiddleware,
    roleMiddleware("owner"),
    addProperty
);

router.get("/", getAllProperties);

router.get("/:id", getPropertyById);

router.put(
    "/:id",
    authMiddleware,
    roleMiddleware("owner"),
    updateProperty
);

router.delete(
    "/:id",
    authMiddleware,
    roleMiddleware("owner"),
    deleteProperty
);

router.post(
    "/:propertyId/images",
    authMiddleware,
    roleMiddleware("owner"),
    upload.array("images", 5),
    uploadPropertyImages
);

module.exports = router;