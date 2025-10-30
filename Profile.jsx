import React, { useEffect, useState } from "react";
import "../index.css";
import { Bounce, ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { useNavigate } from "react-router-dom";

const Profile = () => {
  const navigate = useNavigate();
  const [user, setUser] = useState({
    name: "Thrupthi",
    email: "thanu@gmail.com",
    joined: "05-12-2025", 
  });
  const [editing, setEditing] = useState(false);
  const [editedUser, setEditedUser] = useState({ name: "", email: "" });

 
  const formatDate = (dateString) => {
    const [day, month, year] = dateString.split("-"); 
    return new Date(year, month - 1, day); 
  };

  useEffect(() => {
    const currentEmail = localStorage.getItem("currentUserEmail");

    if (currentEmail) {
      const profile = JSON.parse(localStorage.getItem(`user_${currentEmail}`)) || {
        name: "",
        email: currentEmail,
        joined: new Date().toISOString(),
      };

      // Set the user profile state
      setUser(profile);

      // When the profile is loaded, reset the editedUser state to empty.
      setEditedUser({ name: profile.name, email: profile.email });
    }

    // Show welcome toast only once
    if (!sessionStorage.getItem("profileToastShown")) {
      toast.info("Welcome to your profile! 💫", {
        autoClose: 2000,
        position: "top-right",
        theme: "dark",
        type: "success",
      });
      sessionStorage.setItem("profileToastShown", "true");
    }
  }, []);

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("userEmail");
    localStorage.removeItem("userName");
    localStorage.removeItem("userJoined");
    localStorage.removeItem("currentUserEmail");

    toast.success("Logged out successfully", {
      autoClose: 1500,
      position: "top-right",
      theme: "dark",
      type: "success",
    });

    setTimeout(() => navigate("/login"), 1500);
  };

  const handleEdit = () => {
    // Clear the form for editing when you enter the edit mode
    setEditing(true);
    setEditedUser({ name: "", email: "" });  // ✅ Reset the form fields for editing
  };

  const handleSave = () => {
    const updatedProfile = {
      name: editedUser.name,
      email: editedUser.email,
      joined: user.joined,
    };

    setUser(updatedProfile);

    // Update the user profile in localStorage
    localStorage.setItem(`user_${editedUser.email}`, JSON.stringify(updatedProfile));
    localStorage.setItem("currentUserEmail", editedUser.email);

    toast.success("Profile updated!!", {
      autoClose: 2000,
      position: "top-right",
      theme: "dark",
      type: "success",
    });
    setEditing(false);
  };

  // Format the "Joined" date properly using the custom formatDate function
  const formattedDate = formatDate(user.joined);

  return (
    <div className="profile-container d-flex align-items-center justify-content-center">
      <ToastContainer position="top-center" limit={1} />
      <div className="profile-card shadow-lg">
        <div className="profile-header">
          <img
            src="https://cdn-icons-png.flaticon.com/512/4140/4140047.png"
            alt="profile"
            className="profile-avatar"
          />
          <h2 className="glow-name mt-3">👩‍💻 {user.name}</h2>
        </div>

        <div className="profile-body mt-3 text-center">
          {editing ? (
            <>
              <input
                type="text"
                value={editedUser.name}
                onChange={(e) =>
                  setEditedUser({ ...editedUser, name: e.target.value })
                }
                className="form-control mb-2"
                placeholder="Name*"
              />
              <input
                type="email"
                value={editedUser.email}
                onChange={(e) =>
                  setEditedUser({ ...editedUser, email: e.target.value })
                }
                className="form-control mb-2"
                placeholder="Email*"
              />
              <button className="btn btn-success" onClick={handleSave}>
                Save ✅
              </button>
            </>
          ) : (
            <>
              <p>
                <strong>Email:</strong> {user.email}
              </p>
              <p>
                <strong>Member Since:</strong> {formattedDate.toDateString()}
              </p>
              <button className="btn btn-outline-warning mt-2" onClick={handleEdit}>
                Edit Profile ✏️
              </button>
              <button className="btn btn-danger mt-2 ms-2" onClick={handleLogout}>
                Logout
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default Profile;
