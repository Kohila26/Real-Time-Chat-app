const express = require("express");
const Conversation = require("../models/Conversation");

const protect = require("../middleware/authMiddleware");
const router = express.Router();

// CREATE ONE-TO-ONE OR GROUP CONVERSATION
router.post("/", protect, async (req, res) => {
    try {
        const { participants, isGroup, groupName } = req.body;

        if (!Array.isArray(participants) || participants.length === 0) {
            return res.status(400).json({
                message: "Participants are required"
            });
        }

        const allParticipants = [
            ...new Set([
                req.user.id,
                ...participants.map(String)
            ])
        ];

        if (!isGroup && allParticipants.length !== 2) {
            return res.status(400).json({
                message: "One-to-one chat requires exactly two users"
            });
        }

        if (isGroup && !groupName?.trim()) {
            return res.status(400).json({
                message: "Group name is required"
            });
        }

        // Check whether this one-to-one conversation already exists
        if (!isGroup) {
            const existing = await Conversation.findOne({
                isGroup: false,
                participants: { $all: allParticipants, $size: 2 }
            }).populate("participants", "name email profileImage isOnline");

            if (existing) {
                return res.json(existing);
            }
        }

        const conversation = await Conversation.create({
            participants: allParticipants,
            isGroup: Boolean(isGroup),
            groupName: isGroup ? groupName.trim() : "",
            groupAdmin: isGroup ? req.user.id : undefined
        });

        const result = await conversation.populate(
            "participants",
            "name email profileImage isOnline"
        );

        res.status(201).json(result);

    } catch (error) {
        res.status(500).json({
            message: "Unable to create conversation"
        });
    }
});

// GET MY CONVERSATIONS
router.get("/", protect, async (req, res) => {
    try {
        const conversations = await Conversation.find({
            participants: req.user.id
        })
            .populate("participants", "name email profileImage isOnline")
            .populate("lastMessage")
            .sort({ updatedAt: -1 });

        res.json(conversations);

    } catch (error) {
        res.status(500).json({
            message: "Unable to fetch conversations"
        });
    }
});

module.exports = router;