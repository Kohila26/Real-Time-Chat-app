
const express = require("express");
const User = require("../models/User");
const protect = require("../middleware/authMiddleware");
const upload = require("../middleware/uploadMiddleware");

const router = express.Router();
router.get("/test", (req, res) => {
    res.status(200).json({
        message: "User routes are working"
    });
});

// GET ALL USERS
router.get("/", protect, async (req, res) => {
    try {
        const search = req.query.search || "";

        const users = await User.find({
            _id: { $ne: req.user.id },
            $or: [
                { name: { $regex: search, $options: "i" } },
                { email: { $regex: search, $options: "i" } }
            ]
        }).select("name email profileImage isOnline lastSeen");

        res.status(200).json(users);

    } catch (error) {
        console.error("Get users error:", error);

        res.status(500).json({
            message: "Unable to fetch users"
        });
    }
});


// UPLOAD PROFILE IMAGE
router.post(
    "/profile-image",
    protect,
    upload.single("profileImage"),
    async (req, res) => {
        try {
            if (!req.file) {
                return res.status(400).json({
                    message: "Please select an image"
                });
            }

            const user = await User.findByIdAndUpdate(
                req.user.id,
                {
                    profileImage: `/uploads/${req.file.filename}`
                },
                { new: true }
            ).select("-password");

            if (!user) {
                return res.status(404).json({
                    message: "User not found"
                });
            }

            res.status(200).json({
                message: "Profile image uploaded successfully",
                user
            });

        } catch (error) {
            console.error("Upload error:", error);

            res.status(500).json({
                message: "Profile image upload failed"
            });
        }
    }
);

module.exports = router;
