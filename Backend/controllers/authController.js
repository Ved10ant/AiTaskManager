import User from "../models/User.js";
import jwt from "jsonwebtoken";
import { timingSafeEqual } from "node:crypto";
import Task from "../models/Task.js";
import TaskRequest from "../models/TaskRequest.js";

export const registerUser = async (req, res) => {
    let { name, email, password, skills } = req.body || {};
    const { role: requestedRole, adminRegistrationSecret } = req.body || {};

    if (typeof name !== "string" || !name.trim() ||
        typeof email !== "string" || !email.trim() ||
        typeof password !== "string" || password.length < 8) {
        return res.status(400).json({
            message: "Name, valid email, and a password of at least 8 characters are required",
        });
    }

    name = name.trim();
    email = email.trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        return res.status(400).json({ message: "A valid email address is required" });
    }
    if (skills !== undefined &&
        (!Array.isArray(skills) || skills.some(skill => typeof skill !== "string"))) {
        return res.status(400).json({ message: "Skills must be an array of strings" });
    }

    const adminEmail = (process.env.LEGITEMATE_USER || process.env.LEGETIMATE_USER || "")
        .trim()
        .toLowerCase();
    const isConfiguredAdmin = Boolean(adminEmail && email === adminEmail);
    if (isConfiguredAdmin) {
        const expectedSecret = process.env.ADMIN_REGISTRATION_SECRET || "";
        const suppliedSecret = typeof adminRegistrationSecret === "string"
            ? adminRegistrationSecret
            : "";
        const secretsMatch = expectedSecret.length === suppliedSecret.length &&
            expectedSecret.length > 0 &&
            timingSafeEqual(Buffer.from(expectedSecret), Buffer.from(suppliedSecret));
        if (!secretsMatch) {
            return res.status(403).json({ message: "Administrator registration is restricted" });
        }
    } else if (requestedRole === "admin") {
        return res.status(403).json({ message: "Administrator registration is restricted" });
    }

    let role;
    if (isConfiguredAdmin) {
        role = 'admin';
    } else {
        role = 'employee';
    }

    try {
        const userExists = await User.findOne({ email });
        if (userExists) {
            return res.status(409).json({ message: "User already exists" });
        }

        const user = await User.create({
            name,
            email,
            password, // Password will be hashed by the User model's pre-save hook
            role,
            skills: Array.isArray(skills) ? skills : [],
        });

        const token = jwt.sign({ id: user._id, role: user.role }, process.env.JWT_SECRET, { expiresIn: "30d" });

        res.status(201).json({
            message: "User registered successfully",
            token,
            user: {
                _id: user._id,
                name: user.name,
                email: user.email,
                role: user.role,
                skills: user.skills,
            }
        });
    } catch (error) {
        if (error.code === 11000) {
            return res.status(409).json({ message: "User already exists" });
        }
        console.error("Registration failed:", error.message);
        res.status(500).json({ message: "Error registering user" });
    }
};

export const loginUser = async (req, res) => {
    const { email, password } = req.body || {};
    if (typeof email !== "string" || typeof password !== "string" ||
        !email.trim() || !password) {
        return res.status(400).json({ message: "Email and password are required" });
    }

    try {
        const user = await User.findOne({ email: email.trim().toLowerCase() });
        if (!user) {
            return res.status(401).json({ message: "Invalid credentials" });
        }

        if (!user.password && user.googleId) {
            return res.status(401).json({ message: "This account uses Google Sign-In. Please continue with Google." });
        }

        const isMatch = await user.matchPassword(password);
        if (!isMatch) {
            return res.status(401).json({ message: "Invalid credentials" });
        }

        const token = jwt.sign({ id: user._id, role: user.role }, process.env.JWT_SECRET, { expiresIn: "30d" });
        res.status(200).json({
            token,
            user: {
                _id: user._id,
                name: user.name,
                email: user.email,
                role: user.role,
                skills: user.skills,
            }
        });
    } catch (error) {
        console.error("Login failed:", error.message);
        res.status(500).json({ message: "Error logging in" });
    }
};

export const getProfile = async (req, res) => {
    try {
        const user = await User.findById(req.user.id).select("-password");
        if (!user) {
            return res.status(404).json({ message: "User not found" });
        }
        res.status(200).json(user);
    } catch (error) {
        console.error("Profile fetch failed:", error.message);
        res.status(500).json({ message: "Error fetching profile" });
    }
};

export const updateProfile = async (req, res) => {
    try {
        const { name, email, bio, skills, availabilityStatus } = req.body || {};

        const updates = {};
        if (name !== undefined) {
            if (typeof name !== "string" || !name.trim()) {
                return res.status(400).json({ message: "Name cannot be empty" });
            }
            updates.name = name.trim();
        }
        let normalizedEmail;
        if (email !== undefined) {
            if (typeof email !== "string") {
                return res.status(400).json({ message: "A valid email address is required" });
            }
            normalizedEmail = email.trim().toLowerCase();
            if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
                return res.status(400).json({ message: "A valid email address is required" });
            }
            const existingUser = await User.findOne({ email: normalizedEmail, _id: { $ne: req.user.id } });
            if (existingUser) {
                return res.status(409).json({ message: "Email is already taken" });
            }
            updates.email = normalizedEmail;
        }
        if (bio !== undefined) {
            if (typeof bio !== "string" || bio.length > 180) {
                return res.status(400).json({ message: "Bio must be 180 characters or fewer" });
            }
            updates.bio = bio;
        }
        if (skills !== undefined) {
            if (!Array.isArray(skills) || skills.some(skill => typeof skill !== "string")) {
                return res.status(400).json({ message: "Skills must be an array of strings" });
            }
            updates.skills = skills;
        }
        if (availabilityStatus !== undefined) {
            if (!["available", "busy"].includes(availabilityStatus)) {
                return res.status(400).json({ message: "Invalid availability status" });
            }
            updates.availabilityStatus = availabilityStatus;
        }

        const updatedUser = await User.findByIdAndUpdate(req.user.id, updates, {
            new: true,
            runValidators: true,
        }).select("-password");

        if (!updatedUser) {
            return res.status(404).json({ message: "User not found" });
        }

        res.status(200).json(updatedUser);
    } catch (error) {
        const status = error.code === 11000 ? 409 :
            error.name === "ValidationError" || error.name === "CastError" ? 400 : 500;
        res.status(status).json({
            message: status === 409
                ? "Email is already taken"
                : status === 400 ? "Invalid profile details" : "Error updating profile",
        });
    }
};

export const changePassword = async (req, res) => {
    const { currentPassword, newPassword } = req.body || {};
    try {
        if (typeof currentPassword !== "string" || typeof newPassword !== "string" ||
            !currentPassword || !newPassword) {
            return res.status(400).json({ message: "Current and new passwords are required" });
        }
        if (newPassword.length < 8) {
            return res.status(400).json({ message: "New password must be at least 8 characters" });
        }

        const user = await User.findById(req.user.id);
        if (!user) return res.status(404).json({ message: "User not found" });

        if (!user.password && user.googleId) {
            return res.status(400).json({ message: "This account uses Google Sign-In and does not have a local password" });
        }

        const isCurrentValid = await user.matchPassword(currentPassword);
        if (!isCurrentValid) {
            return res.status(401).json({ message: "Current password is incorrect" });
        }

        const isSamePassword = await user.matchPassword(newPassword);
        if (isSamePassword) {
            return res.status(400).json({ message: "New password must be different from current password" });
        }

        user.password = newPassword; // triggers pre('save') bcrypt hash in User.js
        await user.save();

        res.status(200).json({ message: "Password changed successfully" });
    } catch (error) {
        console.error("Password update failed:", error.message);
        res.status(500).json({ message: "Error while changing password" });
    }
};

export const deleteAccount = async (req, res) => {
    const { password } = req.body || {};
    try {
        if (typeof password !== "string" || !password) {
            return res.status(400).json({ message: "Password is required to delete account" });
        }

        const user = await User.findById(req.user.id); // keep password so matchPassword works
        if (!user) return res.status(404).json({ message: "User not found" });

        const isMatch = await user.matchPassword(password);
        if (!isMatch) return res.status(401).json({ message: "Incorrect password" });

        if (user.role === "admin" && await User.countDocuments({ role: "admin" }) <= 1) {
            return res.status(409).json({ message: "The last administrator account cannot be deleted" });
        }

        await Task.updateMany(
            { assignedTo: req.user.id, status: { $ne: "completed" } },
            { $set: { assignedTo: null, status: "pending" } }
        );
        await Task.updateMany(
            { assignedTo: req.user.id, status: "completed" },
            { $set: { assignedTo: null } }
        );
        await TaskRequest.deleteMany({ user: req.user.id });

        await User.findByIdAndDelete(req.user.id);
        res.status(200).json({ message: "Account deleted successfully" });
    } catch (error) {
        console.error("Account deletion failed:", error.message);
        res.status(500).json({ message: "Error while deleting account" });
    }
};