const { Server } = require("socket.io");
const jwt = require("jsonwebtoken");

const User = require("../models/User");
const Message = require("../models/Message");
const Conversation = require("../models/Conversation");

const onlineUsers = new Map();


const initializeSocket = (server) => {
    const io = new Server(server, {
        cors: {
            origin: process.env.CLIENT_URL,
            methods: ["GET", "POST"],
            credentials: true
        }
    });

    // Authenticate socket connection
    io.use((socket, next) => {
        try {
            const token = socket.handshake.auth.token;

            if (!token) {
                return next(new Error("Authentication required"));
            }

            const decoded = jwt.verify(
                token,
                process.env.JWT_SECRET
            );

            socket.userId = decoded.id;
            next();

        } catch (error) {
            next(new Error("Invalid token"));
        }
    });

    io.on("connection", async (socket) => {
        const userId = socket.userId;

        if (!onlineUsers.has(userId)) {
            onlineUsers.set(userId, new Set());
        }

        onlineUsers.get(userId).add(socket.id);

        await User.findByIdAndUpdate(userId, {
            isOnline: true
        });

        socket.join(`user:${userId}`);

        io.emit("userStatus", {
            userId,
            isOnline: true
        });

        console.log("User online:", userId);

        // Join a conversation room
        socket.on("joinConversation", async (conversationId) => {
            const conversation = await Conversation.findOne({
                _id: conversationId,
                participants: userId
            });

            if (conversation) {
                socket.join(conversationId);
                console.log("Joined conversation:", conversationId);

            }
        });

        // Typing indicator
        socket.on("typing", async (conversationId) => {
            const conversation = await Conversation.findOne({
                _id: conversationId,
                participants: userId
            });

            if (conversation) {
                socket.to(conversationId).emit("userTyping", {
                    userId
                });
            }
        });

        socket.on("stopTyping", (conversationId) => {
            socket.to(conversationId).emit("userStoppedTyping", {
                userId
            });
        });
  
socket.on("markMessagesRead", async ({ conversationId }) => {
    try {
        const userId = socket.userId;

        console.log("READ EVENT RECEIVED");
        console.log("Reader ID:", userId);
        console.log("Conversation ID:", conversationId);

        if (!userId || !conversationId) {
            console.log("Missing userId or conversationId");
            return;
        }

        const conversation = await Conversation.findOne({
            _id: conversationId,
            participants: userId
        });

        if (!conversation) {
            console.log("Conversation not found for this user");
            return;
        }

        console.log("Conversation verified");

        const result = await Message.updateMany(
            {
                conversation: conversationId,
                sender: { $ne: userId },
                readBy: { $ne: userId }
            },
            {
                $addToSet: { readBy: userId }
            }
        );

        console.log("Matched messages:", result.matchedCount);
        console.log("Updated messages:", result.modifiedCount);

        io.to(conversationId).emit("messagesRead", {
            conversationId,
            userId
        });

        console.log("READ RECEIPT EVENT SENT");

    } catch (error) {
        console.error("Read receipt error:", error);
    }
});


        socket.on("disconnect", async () => {
            const userSockets = onlineUsers.get(userId);

            if (userSockets) {
                userSockets.delete(socket.id);

                if (userSockets.size === 0) {
                    onlineUsers.delete(userId);

                    await User.findByIdAndUpdate(userId, {
                        isOnline: false,
                        lastSeen: new Date()
                    });

                    io.emit("userStatus", {
                        userId,
                        isOnline: false
                    });
                }
            }

            console.log("User disconnected:", userId);
        });
    });

    return io;
};

module.exports = initializeSocket;