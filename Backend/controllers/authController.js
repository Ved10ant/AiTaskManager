import User from "../models/User.js";
import jwt from "jsonwebtoken";
import Task from "../models/Task.js";
import TaskRequest from "../models/TaskRequest.js";

export const registerUser = async (req, res) => {
    let { name, email, password, role, skills } = req.body;

    const adminEmail = process.env.LEGITEMATE_USER || process.env.LEGETIMATE_USER;
    if (adminEmail && email === adminEmail) {
        role = 'admin';
    } else {
        role = 'employee';
    }

    try {
        const userExists = await User.findOne({ email });
        if (userExists) {
            return res.status(400).json({ message: "User already exists" });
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
        res.status(500).json({ message: "Error registering user", error: error.message });
        console.log(error);
    }
};

export const loginUser = async (req, res) => {
    const { email, password } = req.body;
    try {
        const user = await User.findOne({ email });
        if (!user) {
            return res.status(404).json({ message: "User not found" });
        }

        const isMatch = await user.matchPassword(password);
        if (!isMatch) {
            return res.status(401).json({ message: "Invalid credentials" });
        }

        const token = jwt.sign({ id: user._id, role: user.role }, process.env.JWT_SECRET, { expiresIn: "20d" });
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
        res.status(500).json({ message: "Error logging in", error: error.message });
        console.log(error);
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
        res.status(500).json({ message: "Error fetching profile", error: error.message });
        console.log(error);
    }
};

export const updateProfile = async (req, res) => {
    try {
        const { name, email, bio, skills, availabilityStatus } = req.body;

        if (email) {
            const existingUser = await User.findOne({ email, _id: { $ne: req.user.id } });
            if (existingUser) {
                return res.status(400).json({ message: "Email is already taken" });
            }
        }

        const updates = {};
        if (name !== undefined) updates.name = name.trim();
        if (email !== undefined) updates.email = email.trim();
        if (bio !== undefined) updates.bio = bio;
        if (Array.isArray(skills)) updates.skills = skills;
        if (availabilityStatus !== undefined) updates.availabilityStatus = availabilityStatus;

        const updatedUser = await User.findByIdAndUpdate(req.user.id, updates, {
            new: true,
            runValidators: true,
        }).select("-password");

        if (!updatedUser) {
            return res.status(404).json({ message: "User not found" });
        }

        res.status(200).json(updatedUser);
    } catch (error) {
        res.status(500).json({ message: "Error updating profile", error: error.message });
    }
};

export const changePassword = async (req, res) => {
    const { currentPassword, newPassword } = req.body;
    try {
        if (!currentPassword || !newPassword) {
            return res.status(400).json({ message: "Current and new passwords are required" });
        }
        if (newPassword.length < 8) {
            return res.status(400).json({ message: "New password must be at least 8 characters" });
        }

        const user = await User.findById(req.user.id);
        if (!user) return res.status(404).json({ message: "User not found" });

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
        res.status(500).json({ message: "Error while changing password", error: error.message });
    }
};

export const deleteAccount = async (req, res) => {
    const { password } = req.body;
    try {
        if (!password) {
            return res.status(400).json({ message: "Password is required to delete account" });
        }

        const user = await User.findById(req.user.id); // keep password so matchPassword works
        if (!user) return res.status(404).json({ message: "User not found" });

        const isMatch = await user.matchPassword(password);
        if (!isMatch) return res.status(401).json({ message: "Incorrect password" });

        await Task.updateMany(
            { assignedTo: req.user.id, status: { $ne: "completed" } },
            { $set: { assignedTo: null, status: "pending" } }
        );
        await TaskRequest.deleteMany({ user: req.user.id });

        await User.findByIdAndDelete(req.user.id);
        res.status(200).json({ message: "Account deleted successfully" });
    } catch (error) {
        res.status(500).json({ message: "Error while deleting account", error: error.message });
    }
};