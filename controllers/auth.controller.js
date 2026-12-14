const jwt = require("jsonwebtoken");
// Optional: const bcrypt = require("bcryptjs");
const User = require("../models/User");

const getJwtSecret = () => process.env.JWT_SECRET || "dev_secret_change_me";

exports.signup = async (req, res) => {
  try {
    const { name, email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ message: "Email and password are required." });
    }

    const normalizedEmail = email.trim().toLowerCase();
    const existing = await User.findOne({ email: normalizedEmail });
    if (existing) {
      return res.status(409).json({ message: "An account with that email already exists." });
    }

    const user = await User.create({
      name: name ? name.trim() : normalizedEmail.split("@")[0],
      email: normalizedEmail,
      password, // swap for bcrypt.hash(password, 10) if using hashed passwords
      role: "User",
    });

    const token = jwt.sign(
      { id: user._id, role: user.role },
      getJwtSecret(),
      { expiresIn: process.env.JWT_EXPIRES_IN || "24h" }
    );

    res.cookie("token", token, {
      httpOnly: true,
      sameSite: "lax",
    });

    return res.status(201).json({
      message: "Account created successfully.",
      token,
      user: {
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    });
  } catch (err) {
    console.error("Signup error:", err);
    if (err.name === "ValidationError") {
      return res.status(400).json({ message: err.message });
    }
    if (err.code === 11000) {
      return res.status(409).json({ message: "An account with that email already exists." });
    }
    return res.status(500).json({
      message: "Server error during sign up.",
      error: err.message,
    });
  }
};

exports.signin = async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ message: "Email and password are required." });
    }

    const user = await User.findOne({ email: email.trim().toLowerCase() });
    if (!user) {
      return res.status(401).json({ message: "Invalid email or password." });
    }

    // Swap for bcrypt.compare(password, user.password) if stored passwords are hashed
    const passwordMatches = user.password === password;
    if (!passwordMatches) {
      return res.status(401).json({ message: "Invalid email or password." });
    }

    const token = jwt.sign(
      { id: user._id, role: user.role || "User" },
      getJwtSecret(),
      { expiresIn: process.env.JWT_EXPIRES_IN || "24h" }
    );

    res.cookie("token", token, {
      httpOnly: true,
      sameSite: "lax",
    });

    return res.status(200).json({
      message: "Signed in successfully.",
      token,
      user: {
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role || "User",
      },
    });
  } catch (err) {
    console.error("Signin error:", err);
    return res.status(500).json({
      message: "Server error during sign in.",
      error: err.message,
    });
  }
};

exports.signout = async (req, res) => {
  res.clearCookie("token");
  return res.status(200).json({ message: "Signed out successfully." });
};

// GET /api/auth/me
exports.getMe = async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select("-password");
    if (!user) {
      return res.status(404).json({ message: "User not found." });
    }
    return res.status(200).json({ user });
  } catch (err) {
    return res.status(500).json({ message: "Failed to load profile.", error: err.message });
  }
};

// PATCH /api/auth/profile (update name)
exports.updateProfile = async (req, res) => {
  try {
    const { name } = req.body || {};
    if (!name || !name.trim()) {
      return res.status(400).json({ message: "Name is required." });
    }

    const user = await User.findByIdAndUpdate(
      req.user.id,
      { name: name.trim() },
      { new: true, runValidators: true }
    ).select("-password");

    if (!user) {
      return res.status(404).json({ message: "User not found." });
    }

    return res.status(200).json({
      message: "Profile updated.",
      user: {
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    });
  } catch (err) {
    return res.status(500).json({ message: "Failed to update profile.", error: err.message });
  }
};

// PATCH /api/auth/password (change password)
exports.changePassword = async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body || {};
    if (!currentPassword || !newPassword) {
      return res.status(400).json({ message: "Current and new passwords are required." });
    }
    if (newPassword.length < 6) {
      return res.status(400).json({ message: "New password must be at least 6 characters." });
    }

    const user = await User.findById(req.user.id);
    if (!user) {
      return res.status(404).json({ message: "User not found." });
    }

    // Swap for bcrypt.compare / bcrypt.hash when hashing passwords
    if (user.password !== currentPassword) {
      return res.status(401).json({ message: "Current password is incorrect." });
    }

    user.password = newPassword;
    await user.save();

    return res.status(200).json({ message: "Password updated successfully." });
  } catch (err) {
    return res.status(500).json({ message: "Failed to update password.", error: err.message });
  }
};