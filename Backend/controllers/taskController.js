import Task from "../models/Task.js";

export const getTasks = async (req, res) => {
    try {
        const tasks = await Task.find().populate("assignedTo", "name email skills");
        res.json(tasks);
    } catch (error) {
        res.status(500).json({ message: "Error fetching tasks", error: error.message });
    }
};

export const createTask = async (req, res) => {
    try {
        const { title, description, requiredSkills, deadline, priority } = req.body;
        const task = await Task.create({
            title,
            description,
            requiredSkills,
            deadline,
            priority,
            createdBy: req.user.id
        });
        res.status(201).json(task);
    } catch (error) {
        res.status(500).json({ message: "Error creating task", error: error.message });
    }
};

export const updateTask = async (req, res) => {
    try {
        const { title, description, requiredSkills, deadline, priority, status } = req.body;
        const updates = {};

        if (title !== undefined) updates.title = title;
        if (description !== undefined) updates.description = description;
        if (requiredSkills !== undefined) updates.requiredSkills = requiredSkills;
        if (deadline !== undefined) updates.deadline = deadline || null;
        if (priority !== undefined) updates.priority = priority;
        if (status !== undefined) updates.status = status;

        const task = await Task.findOneAndUpdate(
            { _id: req.params.id, isDeleted: false },
            updates,
            { new: true, runValidators: true }
        ).populate("assignedTo", "name email skills");

        if (!task) return res.status(404).json({ message: "Task not found" });
        res.json(task);
    } catch (error) {
        res.status(500).json({ message: "Error updating task", error: error.message });
    }
};

export const deleteTask = async (req, res) => {
    try {
        const task = await Task.findById(req.params.id).populate("assignedTo");
        if (!task) return res.status(404).json({ message: "Task not found" });

        if (!task.isDeleted && task.assignedTo && task.status !== "completed") {
            task.assignedTo.currentWorkload = Math.max(0, (task.assignedTo.currentWorkload || 0) - 1);
            await task.assignedTo.save();
        }

        task.isDeleted = true;
        await task.save();
        res.json({ message: "Task deleted successfully" });
    } catch (error) {
        res.status(500).json({ message: "Error deleting task", error: error.message });
    }
};

export const updateTaskStatus = async (req, res) => {
    try {
        const { status } = req.body;
        const allowedStatuses = ["pending", "in-progress", "completed"];
        if (!allowedStatuses.includes(status)) {
            return res.status(400).json({ message: "Invalid status value" });
        }

        const task = await Task.findById(req.params.id).populate("assignedTo", "name email skills currentWorkload performanceScore");
        if (!task || task.isDeleted) return res.status(404).json({ message: "Task not found" });

        const isAssignee = task.assignedTo?._id?.toString() === req.user._id.toString();
        if (req.user.role !== "admin" && !isAssignee) {
            return res.status(403).json({ message: "Not authorized to update this task status" });
        }

        const previousStatus = task.status;
        task.status = status;
        await task.save();

        if (task.assignedTo) {
            if (previousStatus !== "completed" && status === "completed") {
                task.assignedTo.currentWorkload = Math.max(0, (task.assignedTo.currentWorkload || 0) - 1);
                task.assignedTo.performanceScore = Math.min(100, (task.assignedTo.performanceScore || 50) + 5);
                await task.assignedTo.save();
            } else if (previousStatus === "completed" && status !== "completed") {
                task.assignedTo.currentWorkload = (task.assignedTo.currentWorkload || 0) + 1;
                await task.assignedTo.save();
            }
        }

        if (req.io && task.createdBy && task.createdBy.toString() !== req.user._id.toString()) {
            req.io.emit("notification", {
                userId: task.createdBy,
                message: `${req.user.name} updated "${task.title}" to ${status}`,
                type: "status_update"
            });
        }

        res.json(task);
    } catch (error) {
        res.status(500).json({ message: "Error updating task status", error: error.message });
    }
};

import TaskRequest from "../models/TaskRequest.js";

export const requestTask = async (req, res) => {
    try {
        const taskId = req.params.id;
        const userId = req.user.id; // From protect middleware
        
        // Prevent duplicate requests
        const existingRequest = await TaskRequest.findOne({ user: userId, task: taskId, status: 'pending' });
        if (existingRequest) {
            return res.status(400).json({ message: "You have already requested this task." });
        }

        const taskRequest = await TaskRequest.create({
            user: userId,
            task: taskId,
            status: "pending"
        });

        res.status(201).json({ message: "Task request submitted", taskRequest });
    } catch (error) {
        res.status(500).json({ message: "Error requesting task", error: error.message });
    }
};