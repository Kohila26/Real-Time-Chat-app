
import { useEffect, useState } from "react";

import API from "../services/api";
import socket from "../services/socket";
import { useAuth } from "../context/AuthContext";

import Navbar from "../components/Navbar";
import Sidebar from "../components/Sidebar";
import ChatWindow from "../components/ChatWindow";

function Chat() {
    const { user, token } = useAuth();

    const [users, setUsers] = useState([]);
    const [conversations, setConversations] = useState([]);
    const [selectedConversation, setSelectedConversation] =
        useState(null);

    const [messages, setMessages] = useState([]);
    const [typingUser, setTypingUser] = useState("");

    // Fetch users and conversations
    useEffect(() => {
        const loadData = async () => {
            try {
                const [usersResponse, conversationsResponse] =
                    await Promise.all([
                        API.get("/users"),
                        API.get("/conversations")
                    ]);

                setUsers(usersResponse.data);
                setConversations(conversationsResponse.data);

            } catch (error) {
                console.error("Loading error:", error);
            }
        };

        loadData();
    }, []);

    
// Connect Socket.IO after login
useEffect(() => {
    if (!token) return;

    socket.auth = { token };

    const handleConnect = () => {
        console.log(
            "Socket connected successfully:",
            socket.id
        );
    };

    const handleConnectError = (error) => {
        console.error(
            "Socket connection error:",
            error.message
        );
    };

    const handleDisconnect = (reason) => {
        console.log(
            "Socket disconnected:",
            reason
        );
    };

    socket.on("connect", handleConnect);
    socket.on("connect_error", handleConnectError);
    socket.on("disconnect", handleDisconnect);

    socket.connect();

    return () => {
        socket.off("connect", handleConnect);
        socket.off("connect_error", handleConnectError);
        socket.off("disconnect", handleDisconnect);

        socket.disconnect();
    };

}, [token]);

    // Update online/offline status
    useEffect(() => {
        const handleUserStatus = ({ userId, isOnline }) => {
            setUsers((previousUsers) =>
                previousUsers.map((person) =>
                    String(person._id) === String(userId)
                        ? { ...person, isOnline }
                        : person
                )
            );

            setConversations((previous) =>
                previous.map((conversation) => ({
                    ...conversation,
                    participants: conversation.participants.map(
                        (person) =>
                            String(person._id) === String(userId)
                                ? { ...person, isOnline }
                                : person
                    )
                }))
            );

            setSelectedConversation((previous) => {
                if (!previous) return previous;

                return {
                    ...previous,
                    participants: previous.participants.map(
                        (person) =>
                            String(person._id) === String(userId)
                                ? { ...person, isOnline }
                                : person
                    )
                };
            });
        };

        socket.on("userStatus", handleUserStatus);

        return () => {
            socket.off("userStatus", handleUserStatus);
        };
    }, []);

   
// Load messages and listen for real-time events
useEffect(() => {
    if (!selectedConversation?._id) return;

    const conversationId = selectedConversation._id;
    let messagesLoaded = false;

    // Join room and mark messages as read
    const joinRoom = () => {
        socket.emit("joinConversation", conversationId);

        if (messagesLoaded) {
            socket.emit("markMessagesRead", {
                conversationId
            });
        }
    };

    // Receive new messages
    const handleNewMessage = (message) => {
        if (
            String(message.conversation?._id || message.conversation) !==
            String(conversationId)
        ) {
            return;
        }

        const senderId =
            message.sender?._id || message.sender;

        const currentUserId = user?.id || user?._id;

        setMessages((previous) => {
            const alreadyExists = previous.some(
                (item) => String(item._id) === String(message._id)
            );

            if (alreadyExists) return previous;

            return [...previous, message];
        });

        setConversations((previous) =>
            previous.map((conversation) =>
                String(conversation._id) === String(conversationId)
                    ? { ...conversation, lastMessage: message }
                    : conversation
            )
        );

        // Automatically mark incoming messages as read
        if (
            String(senderId) !== String(currentUserId) &&
            socket.connected
        ) {
            socket.emit("markMessagesRead", {
                conversationId
            });
        }
    };

    // Typing indicator
    const handleTyping = ({ userId }) => {
        if (String(userId) === String(user?.id || user?._id)) return;

        const person = users.find(
            (item) => String(item._id) === String(userId)
        );

        setTypingUser(person?.name || "Someone");
    };

    const handleStopTyping = ({ userId }) => {
        if (String(userId) === String(user?.id || user?._id)) return;

        setTypingUser("");
    };

    // Socket listeners
    socket.on("connect", joinRoom);
    socket.on("newMessage", handleNewMessage);
    socket.on("userTyping", handleTyping);
    socket.on("userStoppedTyping", handleStopTyping);

    // Load existing messages
    const fetchMessages = async () => {
        try {
            const response = await API.get(
                `/messages/${conversationId}`
            );

            setMessages(response.data);
            messagesLoaded = true;

            if (socket.connected) {
                joinRoom();
            }

        } catch (error) {
            console.error("Message loading error:", error);
            setMessages([]);
        }
    };

    setMessages([]);
    setTypingUser("");

    fetchMessages();

    return () => {
        socket.off("connect", joinRoom);
        socket.off("newMessage", handleNewMessage);
        socket.off("userTyping", handleTyping);
        socket.off("userStoppedTyping", handleStopTyping);
    };

}, [selectedConversation?._id, token]);


 
// LISTEN FOR READ RECEIPTS
useEffect(() => {
    const handleMessagesRead = ({ conversationId, userId }) => {

        if (
            String(conversationId) !==
            String(selectedConversation?._id)
        ) {
            return;
        }

        setMessages((previousMessages) =>
            previousMessages.map((message) => {

                const senderId =
                    message.sender?._id || message.sender;

                // Only update messages not sent by the reader
                if (String(senderId) === String(userId)) {
                    return message;
                }

                const alreadyRead = (message.readBy || []).some(
                    (reader) =>
                        String(reader?._id || reader) === String(userId)
                );

                if (alreadyRead) return message;

                return {
                    ...message,
                    readBy: [
                        ...(message.readBy || []),
                        userId
                    ]
                };
            })
        );
    };

    socket.on("messagesRead", handleMessagesRead);

    return () => {
        socket.off("messagesRead", handleMessagesRead);
    };

}, [selectedConversation?._id]);



    // Start a one-to-one conversation
    const handleStartChat = async (person) => {
        try {
            const response = await API.post("/conversations", {
                participants: [person._id],
                isGroup: false
            });

            const conversation = response.data;

            setConversations((previous) => {
                const exists = previous.some(
                    (item) => item._id === conversation._id
                );

                return exists
                    ? previous
                    : [conversation, ...previous];
            });

            setSelectedConversation(conversation);

        } catch (error) {
            console.error("Create chat error:", error);
            alert(
                error.response?.data?.message ||
                "Unable to start conversation"
            );
        }
    };

    // Create a group conversation
    const handleCreateGroup = async () => {
        const groupName = window.prompt("Enter group name:");

        if (!groupName?.trim()) return;

        const memberEmails = window.prompt(
            "Enter member email addresses separated by commas:"
        );

        if (!memberEmails?.trim()) return;

        const emails = memberEmails
            .split(",")
            .map((email) => email.trim().toLowerCase());

        const selectedMembers = users.filter((person) =>
            emails.includes(person.email.toLowerCase())
        );

        if (selectedMembers.length === 0) {
            alert("No matching registered users found");
            return;
        }

        try {
            const response = await API.post("/conversations", {
                participants: selectedMembers.map(
                    (person) => person._id
                ),
                isGroup: true,
                groupName: groupName.trim()
            });

            const conversation = response.data;

            setConversations((previous) => [
                conversation,
                ...previous
            ]);

            setSelectedConversation(conversation);

        } catch (error) {
            console.error("Group creation error:", error);
            alert(
                error.response?.data?.message ||
                "Unable to create group"
            );
        }
    };

    // Send a message
    const handleSendMessage = async (text) => {
        if (!selectedConversation) return;

        try {
            const response = await API.post(
                `/messages/${selectedConversation._id}`,
                { text }
            );

            // The backend also broadcasts this message through Socket.IO.
            // Check the ID to avoid inserting it twice.
            setMessages((previous) => {
                const exists = previous.some(
                    (item) => item._id === response.data._id
                );

                return exists
                    ? previous
                    : [...previous, response.data];
            });

            setConversations((previous) =>
                previous.map((conversation) =>
                    conversation._id === selectedConversation._id
                        ? {
                            ...conversation,
                            lastMessage: response.data
                        }
                        : conversation
                )
            );

        } catch (error) {
            console.error("Send message error:", error);

            alert(
                error.response?.data?.message ||
                "Unable to send message"
            );
        }
    };

    if (!user) return null;

    return (
        <div className="chat-app">
            <Navbar />

            <div className="chat-layout">
                <Sidebar
                    users={users}
                    conversations={conversations}
                    selectedConversation={selectedConversation}
                    onSelectConversation={setSelectedConversation}
                    onStartChat={handleStartChat}
                    onCreateGroup={handleCreateGroup}
                    currentUserId={user.id}
                />

                <ChatWindow
                    conversation={selectedConversation}
                    messages={messages}
                    currentUser={user}
                    onSend={handleSendMessage}
                    socket={socket}
                    typingUser={typingUser}
                />
            </div>
        </div>
    );
}

export default Chat;
