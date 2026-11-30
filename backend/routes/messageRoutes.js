const express = require("express");

const Message = require("../models/Message");
const Conversation = require("../models/Conversation");
const protect = require("../middleware/authMiddleware");

const router = express.Router();

// GET MESSAGES
router.get("/:conversationId", protect, async (req, res) => {
    try {
        const conversation = await Conversation.findOne({
            _id: req.params.conversationId,
            participants: req.user.id
        });

        if (!conversation) {
            return res.status(404).json({
                message: "Conversation not found"
            });
        }

        const messages = await Message.find({
    conversation: conversation._id
})
    .populate("sender", "name profileImage")
    .populate("readBy", "_id name")
    .sort({ createdAt: 1 });

        res.json(messages);

    } catch (error) {
        res.status(500).json({
            message: "Unable to fetch messages"
        });
    }
});

// SEND MESSAGE
router.post("/:conversationId", protect, async (req, res) => {
    try {
        const { text } = req.body;

        if (!text || !text.trim()) {
            return res.status(400).json({
                message: "Message cannot be empty"
            });
        }

        const conversation = await Conversation.findOne({
            _id: req.params.conversationId,
            participants: req.user.id
        });

        if (!conversation) {
            return res.status(404).json({
                message: "Conversation not found"
            });
        }

        const message = await Message.create({
            conversation: conversation._id,
            sender: req.user.id,
            text: text.trim(),
            readBy: [req.user.id]
        });

        conversation.lastMessage = message._id;
        await conversation.save();

        const populatedMessage = await message.populate(
            "sender",
            "name profileImage"
        );

        // Send the saved message to everyone in this chat room
        const io = req.app.get("io");

        io.to(conversation._id.toString()).emit(
            "newMessage",
            populatedMessage
        );

        res.status(201).json(populatedMessage);

    } catch (error) {
        res.status(500).json({
            message: "Unable to send message"
        });
    }
});

module.exports = router;