import Task from "../models/Task.js";

const updateEmployeeWorkloadForStatus = async (task, previousStatus) => {
    if (!task.assignedTo) return;

    if (previousStatus !== "completed" && task.status === "completed") {
        task.assignedTo.currentWorkload = Math.max(0, (task.assignedTo.currentWorkload || 0) - 1);
        task.assignedTo.performanceScore = Math.min(100, (task.assignedTo.performanceScore || 50) + 5);
        await task.assignedTo.save();
    } else if (previousStatus === "completed" && task.status !== "completed") {
        task.assignedTo.currentWorkload = (task.assignedTo.currentWorkload || 0) + 1;
        await task.assignedTo.save();
    }
};

export const getTasks = async (req, res) => {
    try {
        const includeDeleted =
            req.user?.role === "admin" && req.query.includeDeleted === "true";
        const filter = includeDeleted ? {} : { isDeleted: { $ne: true } };
        const tasks = await Task.find(filter)
            .populate("assignedTo", "name email skills");
        res.json(tasks);
    } catch (error) {
        console.error("Task fetch failed:", error.message);
        res.status(500).json({ message: "Error fetching tasks" });
    }
};

export const createTask = async (req, res) => {
    try {
        const { title, description, requiredSkills, deadline, priority } = req.body || {};
        if (typeof title !== "string" || !title.trim() ||
            typeof description !== "string" || !description.trim()) {
            return res.status(400).json({ message: "Task title and description are required" });
        }
        if (requiredSkills !== undefined &&
            (!Array.isArray(requiredSkills) || requiredSkills.some(skill => typeof skill !== "string"))) {
            return res.status(400).json({ message: "Required skills must be an array of strings" });
        }
        const task = await Task.create({
            title: title.trim(),
            description: description.trim(),
            requiredSkills,
            deadline,
            priority,
            createdBy: req.user.id
        });
        res.status(201).json(task);
    } catch (error) {
        const status = error.name === "ValidationError" || error.name === "CastError" ? 400 : 500;
        res.status(status).json({
            message: status === 400 ? "Invalid task details" : "Error creating task",
        });
    }
};

export const updateTask = async (req, res) => {
    try {
        const { title, description, requiredSkills, deadline, priority, status } = req.body || {};
        const updates = {};

        if (title !== undefined) {
            if (typeof title !== "string" || !title.trim()) {
                return res.status(400).json({ message: "Task title cannot be empty" });
            }
            updates.title = title.trim();
        }
        if (description !== undefined) {
            if (typeof description !== "string" || !description.trim()) {
                return res.status(400).json({ message: "Task description cannot be empty" });
            }
            updates.description = description.trim();
        }
        if (requiredSkills !== undefined &&
            (!Array.isArray(requiredSkills) || requiredSkills.some(skill => typeof skill !== "string"))) {
            return res.status(400).json({ message: "Required skills must be an array of strings" });
        }
        if (requiredSkills !== undefined) updates.requiredSkills = requiredSkills;
        if (deadline !== undefined) updates.deadline = deadline || null;
        if (priority !== undefined) updates.priority = priority;

        const task = await Task.findOne({
            _id: req.params.id,
            isDeleted: { $ne: true },
        }).populate("assignedTo", "name email skills currentWorkload performanceScore");

        if (!task) return res.status(404).json({ message: "Task not found" });
        const previousStatus = task.status;
        for (const [key, value] of Object.entries(updates)) {
            task.set(key, value);
        }
        if (status !== undefined) task.status = status;
        await task.save();
        await updateEmployeeWorkloadForStatus(task, previousStatus);
        res.json(task);
    } catch (error) {
        const status = error.name === "ValidationError" || error.name === "CastError" ? 400 : 500;
        res.status(status).json({
            message: status === 400 ? "Invalid task details" : "Error updating task",
        });
    }
};

export const deleteTask = async (req, res) => {
    try {
        const task = await Task.findOne({
            _id: req.params.id,
            isDeleted: { $ne: true },
        }).populate("assignedTo", "name email skills currentWorkload");
        if (!task) return res.status(404).json({ message: "Task not found" });

        if (task.assignedTo && task.status !== "completed") {
            task.assignedTo.currentWorkload = Math.max(0, (task.assignedTo.currentWorkload || 0) - 1);
            await task.assignedTo.save();
        }

        task.isDeleted = true;
        await task.save();
        res.json({ message: "Task deleted successfully" });
    } catch (error) {
        console.error("Task deletion failed:", error.message);
        res.status(500).json({ message: "Error deleting task" });
    }
};

export const updateTaskStatus = async (req, res) => {
    try {
        const { status } = req.body || {};
        const allowedStatuses = ["pending", "in-progress", "completed"];
        if (!allowedStatuses.includes(status)) {
            return res.status(400).json({ message: "Invalid status value" });
        }

        const task = await Task.findOne({
            _id: req.params.id,
            isDeleted: { $ne: true },
        }).populate("assignedTo", "name email skills currentWorkload performanceScore");
        if (!task || task.isDeleted) return res.status(404).json({ message: "Task not found" });

        const isAssignee = task.assignedTo?._id?.toString() === req.user._id.toString();
        if (req.user.role !== "admin" && !isAssignee) {
            return res.status(403).json({ message: "Not authorized to update this task status" });
        }

        const previousStatus = task.status;
        task.status = status;
        await task.save();
        await updateEmployeeWorkloadForStatus(task, previousStatus);

        if (req.io && task.createdBy && task.createdBy.toString() !== req.user._id.toString()) {
            req.io.to(String(task.createdBy)).emit("notification", {
                userId: String(task.createdBy),
                message: `${req.user.name} updated "${task.title}" to ${status}`,
                type: "status_update"
            });
        }

        res.json(task);
    } catch (error) {
        console.error("Task status update failed:", error.message);
        res.status(500).json({ message: "Error updating task status" });
    }
};

import TaskRequest from "../models/TaskRequest.js";

export const requestTask = async (req, res) => {
    try {
        const taskId = req.params.id;
        const userId = req.user.id; // From protect middleware

        if (req.user.role !== "employee") {
            return res.status(403).json({ message: "Only employees can request tasks" });
        }

        const task = await Task.findOne({
            _id: taskId,
            isDeleted: { $ne: true },
            assignedTo: null,
            status: "pending",
        });
        if (!task) {
            return res.status(404).json({ message: "Task is unavailable for requests" });
        }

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
        console.error("Task request failed:", error.message);
        res.status(500).json({ message: "Error requesting task" });
    }
};