import mongoose from "mongoose";
import User from "../models/User.js";
import Task from "../models/Task.js";

export const getDashboardStates = async (req, res) => {
    try {
        const [totalEmployees, activeTasks, completedTasks, overloadedEmployees] =
            await Promise.all([
                User.countDocuments({ role: "employee" }),
                Task.countDocuments({
                    isDeleted: { $ne: true },
                    status: { $in: ["pending", "in-progress"] },
                }),
                Task.countDocuments({ isDeleted: { $ne: true }, status: "completed" }),
                User.countDocuments({ role: "employee", currentWorkload: { $gt: 5 } }),
            ]);

        res.json({
            totalEmployees,
            activeTasks,
            completedTasks,
            overloadedEmployees,
        });
    } catch (error) {
        console.error("Dashboard summary failed:", error.message);
        res.status(500).json({ message: "Failed to load dashboard summary" });
    }
}
export const getWorkloadDistribution = async (req, res) => {
    const data = await User.aggregate([
        { $match: { role: "employee" } },
        {
            $group: {
                _id: "$currentWorkload",
                count: { $sum: 1 }
            }
        },
        { $sort: { _id: 1 } }
    ]);

    res.json(data);
};

import TaskRequest from "../models/TaskRequest.js";

// Feature: Get Members
export const getMembers = async (req, res) => {
    try {
        const members = await User.find().select("-password");
        res.status(200).json(members);
    } catch (error) {
        console.error("Member listing failed:", error.message);
        res.status(500).json({ message: "Failed to load members" });
    }
};

// Feature: Task Requests Admin Management
export const getRequests = async (req, res) => {
    try {
        const requests = await TaskRequest.find()
            .populate('user', 'name email skills role currentWorkload')
            .populate('task', 'title description priority assignedTo status');
        res.status(200).json(requests);
    } catch (error) {
        console.error("Task request listing failed:", error.message);
        res.status(500).json({ message: "Failed to fetch task requests" });
    }
};

export const updateRequestStatus = async (req, res) => {
    try {
        const { id } = req.params;
        const { action } = req.body || {};

        const request = await TaskRequest.findById(id);
        if (!request) return res.status(404).json({ message: "Request not found" });

        if (action !== "approve" && action !== "reject") {
            return res.status(400).json({ message: "Invalid action" });
        }
        if (request.status !== "pending") {
            return res.status(409).json({ message: "This request has already been processed" });
        }

        if (action === "approve") {
            const task = await Task.findOne({
                _id: request.task,
                isDeleted: { $ne: true },
                assignedTo: null,
                status: "pending",
            });
            const user = await User.findById(request.user);

            if (!task) {
                return res.status(409).json({ message: "Task is no longer available for assignment" });
            }
            if (!user || user.role !== "employee" || user.availabilityStatus !== "available") {
                return res.status(409).json({ message: "Requester is not an available employee" });
            }

            const assignedTask = await Task.findOneAndUpdate(
                {
                    _id: task._id,
                    isDeleted: { $ne: true },
                    assignedTo: null,
                    status: "pending",
                },
                { $set: { assignedTo: user._id, status: "in-progress" } },
                { new: true }
            );
            if (!assignedTask) {
                return res.status(409).json({ message: "Task is no longer available for assignment" });
            }

            await User.updateOne({ _id: user._id }, { $inc: { currentWorkload: 1 } });
        }

        const updatedStatus = action === "approve" ? "approved" : "rejected";
        const updatedRequest = await TaskRequest.findOneAndUpdate(
            { _id: request._id, status: "pending" },
            { $set: { status: updatedStatus } },
            { new: true }
        );
        if (!updatedRequest) {
            return res.status(409).json({ message: "This request has already been processed" });
        }

        const populatedRequest = await TaskRequest.findById(updatedRequest._id)
            .populate('task', 'title description priority assignedTo status')
            .populate('user', 'name email role skills currentWorkload availabilityStatus');

        if (req.io && populatedRequest?.user?._id) {
            req.io.to(String(populatedRequest.user._id)).emit("notification", {
                userId: String(populatedRequest.user._id),
                message: action === "approve"
                    ? `Task request APPROVED: ${populatedRequest.task?.title}`
                    : `Task request rejected for: ${populatedRequest.task?.title}`,
                type: "request_status"
            });
        }

        res.status(200).json({ message: `Request ${action}d successfully`, request: populatedRequest });
    } catch (error) {
        console.error("Update request failed:", error.message);
        res.status(500).json({ message: "Failed to update request" });
    }
}

export const deleteMember = async (req, res) => {
    try {
        const { id } = req.params;
        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({ message: "Invalid member ID" });
        }

        const member = await User.findById(id);
        if (!member) {
            return res.status(404).json({ message: "Member not found" });
        }

        if (member._id.equals(req.user._id)) {
            return res.status(400).json({ message: "You cannot delete your own account from member management" });
        }

        if (member.role === "admin" && await User.countDocuments({ role: "admin" }) <= 1) {
            return res.status(409).json({ message: "The last administrator account cannot be deleted" });
        }

        await Task.updateMany(
            { assignedTo: member._id, status: { $ne: "completed" } },
            { $set: { assignedTo: null, status: "pending" } }
        );
        await Task.updateMany(
            { assignedTo: member._id, status: "completed" },
            { $set: { assignedTo: null } }
        );
        await Task.updateMany(
            { createdBy: member._id },
            { $set: { createdBy: null } }
        );
        await TaskRequest.deleteMany({ user: member._id });
        await User.findByIdAndDelete(member._id);

        res.status(200).json({ message: "Member deleted successfully" });
    } catch (error) {
        console.error("Delete member failed:", error.message);
        res.status(500).json({ message: "Failed to delete member" });
    }
};