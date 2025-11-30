import React, { useState } from "react";
import { useAuth } from "./AuthContext";
import "../Styles/Admin.css";

function AdminPortal() {
  // Destructure userDB from useAuth to access the list of all users
  const { createUser, userDB, currentUser, updateUserRole, deleteUser } =
    useAuth();

  // NEW STATES for controlling visibility
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [showUserList, setShowUserList] = useState(false);

  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState("user");
  const [message, setMessage] = useState("");

  const handleSubmit = (e) => {
    e.preventDefault();
    const result = createUser(username, password, role);
    setMessage(result.message);
    if (result.success) {
      setUsername("");
      setPassword("");
    }
  };

  const handleDelete = (username) => {
    if (window.confirm(`Are you sure you want to delete user: ${username}?`)) {
      const result = deleteUser(username);
      setMessage(result.message);
    }
  };

  const handleRoleChange = (username, newRole) => {
    const result = updateUserRole(username, newRole);
    setMessage(result.message);
  };

  return (
    <div
      className="admin-container"
      // style={{
      //   border: "1px solid #ccc",
      //   padding: "15px",
      //   marginTop: "20px",
      //   backgroundColor: "#f9f9f9",
      // }}
    >
      <h2>User Management</h2>
      <div style={{ marginBottom: "15px", display: "flex", gap: "10px" }}>
        <button
          className="createbtn"
          onClick={() => setShowCreateForm(!showCreateForm)}
        >
          {showCreateForm ? "➖ Hide Creation Form" : "➕ Create New User"}
        </button>
        <button
          className="displaybtn"
          onClick={() => setShowUserList(!showUserList)}
        >
          {showUserList
            ? "➖ Hide User List"
            : `📋 Display Users (${userDB.length})`}
        </button>
      </div>

      {/* =======================================
                User Creation Form (Conditional)
           ======================================= */}

      {showCreateForm && (
        <div>
          {" "}
          {/* User Creation Form */}
          <form
            onSubmit={handleSubmit}
            // style={{
            //   display: "flex",
            //   gap: "10px",
            //   alignItems: "flex-end",
            //   marginBottom: "20px",
            //   paddingBottom: "15px",
            //   borderBottom: "1px dashed #ccc",
            // }}
            className="adminForm"
          >
            <h3>➕ Create New User</h3>
            <label>
              Username:
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                required
              />
            </label>
            <label>
              Password:
              {/* NOTE: In a real app, passwords should be masked/hidden */}
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </label>
            <label>
              Role:
              <select
                className="role"
                value={role}
                onChange={(e) => setRole(e.target.value)}
              >
                <option value="user">User</option>
                <option value="admin">Admin</option>
              </select>
            </label>
            <button type="submit">Create User</button>
          </form>
        </div>
      )}
      {message && (
        <p style={{ color: message.includes("success") ? "green" : "red" }}>
          {message}
        </p>
      )}

      {/* =======================================
                NEW: Displaying All Users
          ======================================= */}

      {showUserList && (
        <div>
          {" "}
          {/* Displaying All Users */}
          <h3>📋 Current System Users ({userDB.length})</h3>
          <table
            style={{
              width: "100%",
              borderCollapse: "collapse",
              marginTop: "10px",
            }}
          >
            <thead>
              <tr style={{ backgroundColor: "#e0e0e0" }}>
                <th style={{ padding: "8px", border: "1px solid #ccc" }}>
                  Username
                </th>
                <th style={{ padding: "8px", border: "1px solid #ccc" }}>
                  Role
                </th>
                <th style={{ padding: "8px", border: "1px solid #ccc" }}>
                  Password
                </th>
                <th style={{ padding: "8px", border: "1px solid #ccc" }}>
                  Actions
                </th>{" "}
                {/* NEW ACTIONS COLUMN */}
              </tr>
            </thead>
            <tbody>
              {userDB.map((user) => {
                const isCurrentUser = currentUser.username === user.username;

                return (
                  <tr
                    key={user.username}
                    style={{
                      backgroundColor: isCurrentUser
                        ? "#ffffcc"
                        : user.role === "admin"
                        ? "#fff8e1"
                        : "white",
                    }}
                  >
                    <td
                      style={{
                        padding: "8px",
                        border: "1px solid #ccc",
                        fontWeight: "bold",
                      }}
                    >
                      {user.username} {isCurrentUser && "(You)"}
                    </td>
                    <td style={{ padding: "8px", border: "1px solid #ccc" }}>
                      {/* Role Editing Dropdown */}
                      <select
                        value={user.role}
                        onChange={(e) =>
                          handleRoleChange(user.username, e.target.value)
                        }
                        // Prevent changing the role of the logged-in user to avoid accidental lockout
                        disabled={isCurrentUser}
                      >
                        <option value="user">User</option>
                        <option value="admin">Admin</option>
                      </select>
                    </td>
                    <td
                      type={password}
                      style={{
                        padding: "8px",
                        border: "1px solid #ccc",
                        fontFamily: "monospace",
                      }}
                    >
                      {"#######"}
                    </td>
                    <td style={{ padding: "8px", border: "1px solid #ccc" }}>
                      {/* Delete Button */}
                      <button
                        onClick={() => handleDelete(user.username)}
                        disabled={isCurrentUser} // Cannot delete self
                        style={{
                          backgroundColor: isCurrentUser ? "#ccc" : "darkred",
                          color: "white",
                          cursor: isCurrentUser ? "not-allowed" : "pointer",
                        }}
                      >
                        🗑️ Delete
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

export default AdminPortal;
