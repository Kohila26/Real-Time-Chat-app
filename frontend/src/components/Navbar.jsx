
import React, { useRef, useState } from "react";
import { useAuth } from "../context/AuthContext";
import API from "../services/api";

function Navbar() {
    const { user, logout, updateUser } = useAuth();

    const fileInputRef = useRef(null);
    const [uploading, setUploading] = useState(false);

    const handleImageChange = async (e) => {
        const file = e.target.files[0];

        if (!file) return;

        if (!file.type.startsWith("image/")) {
            alert("Please select an image file");
            return;
        }

        if (file.size > 2 * 1024 * 1024) {
            alert("Image size must be less than 2 MB");
            return;
        }

        const formData = new FormData();
        formData.append("profileImage", file);

        try {
            setUploading(true);

            const response = await API.post(
                "/users/profile-image",
                formData
            );

            updateUser(response.data.user);

            alert("Profile image updated successfully!");

        } 
        catch (error) {
    console.error("Profile Image Upload Error:", error);

    console.log("Status:", error.response?.status);
    console.log("Backend Message:", error.response?.data);

    alert(
        error.response?.data?.message ||
        error.message ||
        "Profile image upload failed"
    );
}
         finally {
            setUploading(false);
            e.target.value = "";
        }
    };

    return (
        <nav className="navbar chat-navbar">
            <div className="navbar-brand">
                <h4>ChatApp</h4>
            </div>

            <div className="navbar-user">

                <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    ref={fileInputRef}
                    onChange={handleImageChange}
                    style={{ display: "none" }}
                />

                <img
                    src={
                        user?.profileImage
                            ? `http://localhost:5000${user.profileImage}`
                            : "https://placehold.co/45x45?text=User"
                    }
                    alt="Profile"
                    className="navbar-profile-image"
                    onClick={() => fileInputRef.current.click()}
                    title="Click to change profile image"
                />

                <span>{user?.name}</span>

                <button
                    className="btn btn-outline-danger btn-sm"
                    onClick={logout}
                >
                    Logout
                </button>

            </div>

            {uploading && <span>Uploading...</span>}
        </nav>
    );
}

export default Navbar;
