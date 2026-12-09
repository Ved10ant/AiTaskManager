import User from "../models/User.js";
import Task from "../models/Task.js";
import { findBestCandidate } from "../services/allocationService.js";

export const allocateTask = async (req, res) => {
    try {
        console.log("Allocation request received:", req.body);
        const { taskId, taskid, candidateId } = req.body || {};
        const targetTaskId = taskId || taskid;

        if (!targetTaskId) {
            console.error("No Task ID provided in request");
            return res.status(400).json({ message: "Task ID is required for allocation discovery" });
        }

        const task = await Task.findOne({
            _id: targetTaskId,
            isDeleted: { $ne: true },
        });
        if (!task) {
            console.error(`Task not found: ${targetTaskId}`);
            return res.status(404).json({ message: "Specified task was not found in database" });
        }

        // Phase 2: Direct Assignment
        if (candidateId) {
            console.log(`Manually assigning candidate ${candidateId} to task ${targetTaskId}`);
            const employee = await User.findById(candidateId);
            if (!employee) return res.status(404).json({ message: "Employee not found or invalid candidate" });
            if (employee.role !== "employee") {
                return res.status(400).json({ message: "Only employees can be assigned tasks" });
            }
            if (task.status === "completed") {
                return res.status(409).json({ message: "Completed tasks cannot be reassigned" });
            }

            const previousAssigneeId = task.assignedTo?.toString();
            const isReassignment = previousAssigneeId && previousAssigneeId !== employee._id.toString();

            if (isReassignment && task.status !== "completed") {
                const previousEmployee = await User.findById(previousAssigneeId);
                if (previousEmployee) {
                    previousEmployee.currentWorkload = Math.max(0, (previousEmployee.currentWorkload || 0) - 1);
                    await previousEmployee.save();
                }
            }

            task.assignedTo = employee._id;
            if (task.status === "pending") {
                task.status = "in-progress";
            }
            await task.save();

            if (previousAssigneeId !== employee._id.toString()) {
                employee.currentWorkload = (employee.currentWorkload || 0) + 1;
                await employee.save();
            }

            const populatedTask = await Task.findById(task._id).populate("assignedTo", "name email skills");

            if (req.io) {
                req.io.to(String(employee._id)).emit("notification", {
                    userId: String(employee._id),
                    message: `New task assigned: ${task.title}`,
                    type: "task_assignment"
                });
            }

            return res.status(200).json({
                message: "Confirmation Successful! Task Assigned.",
                task: populatedTask
            });
        }

        // Phase 1: AI Discovery or Automated Match
        console.log(`Triggering AI Discovery for task: ${task.title}`);
        const result = await findBestCandidate(task);
        console.log("Best candidate discovered:", result.candidate?.name || "None");
        const candidates = result.candidates ??
            (result.candidate ? [result.candidate] : []);

        res.status(200).json({
            candidates,
            candidate: result.candidate ?? candidates[0] ?? null,
            score: result.score,
            aiInsights: result.aiInsights,
            reason: `AI Match: ${(result.aiInsights?.requiredSkills || []).join(", ") || "General Skills"} | Score: ${(result.score * 100).toFixed(1)}%`
        });

    } catch (error) {
        console.error("CRITICAL ERROR IN ALLOCATION:", error);
        res.status(500).json({
            message: "Internal error in task discovery workflow",
            ...(process.env.NODE_ENV === "development" ? { error: error.message } : {}),
        });
    }
};

export const getBestCandidate = async (req, res) => {
  try {
    const { taskId } = req.params;
    const task = await Task.findOne({
      _id: taskId,
      isDeleted: { $ne: true },
    });
    if (!task) return res.status(404).json({ message: "Task not found" });

    const result = await findBestCandidate(task);
    res.json(result);
  } catch (error) {
    console.error("GET BEST CANDIDATE ERROR:", error.message);
    res.status(500).json({ message: "Error finding candidate" });
  }
};