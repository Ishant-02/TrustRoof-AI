const multer = require("multer");

const storage = multer.memoryStorage();

const upload = multer({
    storage,
    limits: {
        fileSize: 5 * 1024 * 1024
    },
    fileFilter: (req, file, cb) => {

        console.log("File received:", {
            originalname: file.originalname,
            mimetype: file.mimetype
        });

        const allowedTypes = [
            "image/jpeg",
            "image/jpg",
            "image/png",
            "image/webp"
        ];

        if (
            allowedTypes.includes(file.mimetype) ||
            file.mimetype === "application/octet-stream"
        ) {
            cb(null, true);
        } else {
            cb(new Error("Only image files are allowed."));
        }
    }
});

module.exports = upload;