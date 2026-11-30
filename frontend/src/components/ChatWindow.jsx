
import { MessageCircle, Users } from "lucide-react";
import MessageInput from "./MessageInput";

function ChatWindow({
    conversation,
    messages,
    currentUser,
    onSend,
    socket,
    typingUser
}) {
    if (!conversation) {
        return (
            <div className="empty-chat">
                <MessageCircle size={65} />
                <h3>Welcome to ChatApp</h3>
                <p>Select a conversation or choose a person to start chatting.</p>
            </div>
        );
    }

    const otherUser = conversation.participants?.find(
        (person) => String(person._id) !== String(currentUser?.id)
    );

    const chatName = conversation.isGroup
        ? conversation.groupName
        : otherUser?.name || "Chat";

    return (
        <section className="chat-window">
            <div className="chat-header">
                <div className="avatar">
                    {conversation.isGroup
                        ? <Users size={20} />
                        : chatName.charAt(0).toUpperCase()}
                </div>

                <div>
                    <h5>{chatName}</h5>

                    <small>
                        {conversation.isGroup
                            ? `${conversation.participants?.length || 0} members`
                            : otherUser?.isOnline
                                ? "Online"
                                : "Offline"}
                    </small>
                </div>
            </div>

            <div className="messages-container">
              

{messages.map((message) => {
    const senderId =
        message.sender?._id || message.sender;

    const loggedInUserId =
        currentUser?.id || currentUser?._id;

    const isMine =
        String(senderId) === String(loggedInUserId);

    const hasBeenRead = (message.readBy || []).some((reader) => {
        const readerId = reader?._id || reader;

        return String(readerId) !== String(senderId);
    });

    return (
        <div
            key={message._id}
            className={`message-row ${
                isMine ? "my-message" : "other-message"
            }`}
        >
            <div className="message-bubble">
                <p>{message.text}</p>

                {isMine && (
                    <span className="read-receipt">
                        {hasBeenRead ? "❤️❤️" : "🤍"}
                    </span>
                )}
            </div>
        </div>
    );
})}

 

                {typingUser && (
                    <div className="typing-indicator">
                        {typingUser} is typing...
                    </div>
                )}
            </div>

            <MessageInput
                onSend={onSend}
                conversationId={conversation._id}
                socket={socket}
                disabled={!conversation._id}
            />
        </section>
    );
}

export default ChatWindow;
