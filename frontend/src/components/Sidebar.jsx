
import { useState } from "react";
import { Search, Users, Plus } from "lucide-react";

function Sidebar({
    users,
    conversations,
    selectedConversation,
    onSelectConversation,
    onStartChat,
    onCreateGroup,
    currentUserId
}) {
    const [search, setSearch] = useState("");

    const filteredUsers = users.filter((user) =>
        user.name.toLowerCase().includes(search.toLowerCase()) ||
        user.email.toLowerCase().includes(search.toLowerCase())
    );

    const getConversationName = (conversation) => {
        if (conversation.isGroup) {
            return conversation.groupName;
        }

        const otherUser = conversation.participants?.find(
            (person) => String(person._id) !==
                String(currentUserId)
        );

        return otherUser?.name || "Chat";
    };

    return (
        <aside className="sidebar">
            <div className="sidebar-heading">
                <h4>Messages</h4>

                <button
                    className="icon-button"
                    onClick={onCreateGroup}
                    title="Create group"
                >
                    <Plus size={20} />
                </button>
            </div>

            <div className="search-box">
                <Search size={18} />

                <input
                    type="text"
                    placeholder="Search people..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                />
            </div>

            <h6 className="sidebar-section-title">
                MY CONVERSATIONS
            </h6>

            <div className="sidebar-list">
                {conversations.map((conversation) => (
                    <button
                        key={conversation._id}
                        className={`sidebar-item ${
                            selectedConversation?._id === conversation._id
                                ? "active"
                                : ""
                        }`}
                        onClick={() =>
                            onSelectConversation(conversation)
                        }
                    >
                        <div className="avatar">
                            {conversation.isGroup
                                ? <Users size={19} />
                                : getConversationName(conversation)
                                    .charAt(0).toUpperCase()}
                        </div>

                        <div className="sidebar-item-details">
                            <strong>
                                {getConversationName(conversation)}
                            </strong>

                            <small>
                                {conversation.lastMessage?.text ||
                                    "Start a conversation"}
                            </small>
                        </div>
                    </button>
                ))}
            </div>

            <h6 className="sidebar-section-title">
                PEOPLE
            </h6>

            <div className="sidebar-list">
                {filteredUsers.map((person) => (
                    <button
                        key={person._id}
                        className="sidebar-item"
                        onClick={() => onStartChat(person)}
                    >
                        <div className="avatar online-avatar">
                            {person.name.charAt(0).toUpperCase()}

                            <span
                                className={`status-dot ${
                                    person.isOnline ? "online" : "offline"
                                }`}
                            />
                        </div>

                        <div className="sidebar-item-details">
                             <img
                               src={
                               person.profileImage
                               ? `http://localhost:5000${person.profileImage}`
                               : "https://placehold.co/40x40?text=User"
                               }
                               alt={person.name}
                               className="user-profile-image"
                              />
                            <strong>{person.name}</strong>
                            <small>
                                {person.isOnline ? "Online" : "Offline"}
                            </small>
                        </div>
                    </button>
                ))}

                {filteredUsers.length === 0 && (
                    <p className="empty-text">No people found</p>
                )}
            </div>

        </aside>
    );
}

export default Sidebar;
