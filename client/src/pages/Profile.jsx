import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import "./Authpages.css";

const API_BASE = import.meta.env.VITE_API_URL || "http://localhost:3000";

export default function Profile({ auth, onAuthSuccess }) {
  const token = auth?.token || localStorage.getItem("token");
  const currentUser = auth?.user || (() => {
    try {
      return JSON.parse(localStorage.getItem("user") || "null");
    } catch {
      return null;
    }
  })();

  const [name, setName] = useState(currentUser?.name || "");
  const [profileStatus, setProfileStatus] = useState({ loading: false, error: "", message: "" });

  const [passwords, setPasswords] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });
  const [passwordStatus, setPasswordStatus] = useState({ loading: false, error: "", message: "" });

  useEffect(() => {
    if (currentUser?.name) {
      setName(currentUser.name);
    }
  }, [currentUser?.name]);

  const authHeaders = {
    "Content-Type": "application/json",
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };

  const syncUserState = (updatedUser) => {
    localStorage.setItem("user", JSON.stringify(updatedUser));
    if (onAuthSuccess) {
      onAuthSuccess({ token, user: updatedUser });
    }
  };

  const handleNameSubmit = async (e) => {
    e.preventDefault();
    setProfileStatus({ loading: true, error: "", message: "" });

    try {
      const res = await fetch(`${API_BASE}/api/auth/profile`, {
        method: "PATCH",
        headers: authHeaders,
        credentials: "include",
        body: JSON.stringify({ name }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.message || "Could not update profile.");
      }

      if (data.user) {
        syncUserState(data.user);
      }
      setProfileStatus({ loading: false, error: "", message: "Name updated." });
    } catch (err) {
      setProfileStatus({ loading: false, error: err.message, message: "" });
    }
  };

  const handlePasswordChange = (e) => {
    const { name: field, value } = e.target;
    setPasswords((prev) => ({ ...prev, [field]: value }));
  };

  const handlePasswordSubmit = async (e) => {
    e.preventDefault();
    setPasswordStatus({ loading: true, error: "", message: "" });

    if (passwords.newPassword !== passwords.confirmPassword) {
      setPasswordStatus({
        loading: false,
        error: "New password and confirmation do not match.",
        message: "",
      });
      return;
    }

    try {
      const res = await fetch(`${API_BASE}/api/auth/password`, {
        method: "PATCH",
        headers: authHeaders,
        credentials: "include",
        body: JSON.stringify({
          currentPassword: passwords.currentPassword,
          newPassword: passwords.newPassword,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.message || "Could not update password.");
      }

      setPasswords({ currentPassword: "", newPassword: "", confirmPassword: "" });
      setPasswordStatus({
        loading: false,
        error: "",
        message: data.message || "Password updated.",
      });
    } catch (err) {
      setPasswordStatus({ loading: false, error: err.message, message: "" });
    }
  };

  if (!currentUser) {
    return (
      <div className="auth-page-wrapper">
        <div className="auth-card">
          <h1>Profile</h1>
          <p className="auth-subtitle">Please sign in to view and manage your account.</p>
          <Link to="/signin" className="auth-submit-btn">
            Go to Sign In
          </Link>
        </div>
      </div>
    );
  }

  const isAdmin = currentUser.role === "Admin";

  return (
    <div className="auth-page-wrapper">
      <div className="auth-card">
        <h1>Account Profile</h1>
        <p className="auth-subtitle">
          Role: <strong>{currentUser.role || "User"}</strong> · {currentUser.email}
        </p>

        <form onSubmit={handleNameSubmit}>
          <div className="auth-field">
            <label htmlFor="profile-name">Display Name</label>
            <input
              id="profile-name"
              type="text"
              name="name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
          </div>

          <div className="auth-field">
            <label htmlFor="profile-email">Email Address</label>
            <input
              id="profile-email"
              type="email"
              value={currentUser.email || ""}
              disabled
            />
          </div>

          {profileStatus.error && <div className="auth-error">{profileStatus.error}</div>}
          {profileStatus.message && <div className="auth-success">{profileStatus.message}</div>}

          <button type="submit" className="auth-submit-btn" disabled={profileStatus.loading}>
            {profileStatus.loading ? "Saving..." : "Save Profile"}
          </button>
        </form>

        <hr className="sidebar-divider" />

        <h2>Change Password</h2>
        <form onSubmit={handlePasswordSubmit}>
          <div className="auth-field">
            <label htmlFor="current-password">Current Password</label>
            <input
              id="current-password"
              type="password"
              name="currentPassword"
              value={passwords.currentPassword}
              onChange={handlePasswordChange}
              required
            />
          </div>

          <div className="auth-field">
            <label htmlFor="new-password">New Password</label>
            <input
              id="new-password"
              type="password"
              name="newPassword"
              value={passwords.newPassword}
              onChange={handlePasswordChange}
              required
            />
          </div>

          <div className="auth-field">
            <label htmlFor="confirm-password">Confirm New Password</label>
            <input
              id="confirm-password"
              type="password"
              name="confirmPassword"
              value={passwords.confirmPassword}
              onChange={handlePasswordChange}
              required
            />
          </div>

          {passwordStatus.error && <div className="auth-error">{passwordStatus.error}</div>}
          {passwordStatus.message && <div className="auth-success">{passwordStatus.message}</div>}

          <button type="submit" className="auth-submit-btn" disabled={passwordStatus.loading}>
            {passwordStatus.loading ? "Updating..." : "Update Password"}
          </button>
        </form>

        {isAdmin && (
          <div className="admin-profile-panel">
            <hr className="sidebar-divider" />
            <h2>Admin Access</h2>
            <p className="auth-subtitle">
              You are signed in as an administrator with full portfolio management permissions.
            </p>
            <div className="auth-actions">
              <Link to="/projects" className="auth-switch-link">Manage Projects</Link>
              <Link to="/qualifications" className="auth-switch-link">Manage Education</Link>
              <Link to="/contact" className="auth-switch-link">View Messages</Link>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}