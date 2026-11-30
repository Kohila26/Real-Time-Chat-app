
import { useRef, useState } from "react";
import { Send } from "lucide-react";

function MessageInput({
    onSend,
    conversationId,
    socket,
    disabled
}) {
    const [text, setText] = useState("");
    const typingTimer = useRef(null);

    const handleChange = (e) => {
        setText(e.target.value);

        if (!conversationId || !socket?.connected) return;

        socket.emit("typing", conversationId);

        clearTimeout(typingTimer.current);

        typingTimer.current = setTimeout(() => {
            socket.emit("stopTyping", conversationId);
        }, 1000);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!text.trim() || disabled) return;

        const messageText = text.trim();

        setText("");

        clearTimeout(typingTimer.current);

        if (socket?.connected) {
            socket.emit("stopTyping", conversationId);
        }

        await onSend(messageText);
    };

    return (
        <form className="message-input-area" onSubmit={handleSubmit}>
            <input
                type="text"
                placeholder="Type your message..."
                value={text}
                onChange={handleChange}
                disabled={disabled}
            />

            <button
                type="submit"
                disabled={!text.trim() || disabled}
                title="Send message"
            >
                <Send size={19} />
            </button>
        </form>
    );
}

export default MessageInput;
