import React, { useState } from "react";
import { createPortal } from "react-dom";
import {
    X,
    Calendar,
    Clock,
    Award,
    User,
    Trash2,
    Edit,
    Users,
    CheckCircle2,
    AlertCircle,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import toast from "react-hot-toast";
import { deleteTask } from "../services/taskService";
import type { TaskRecord, TaskStatus } from "../types";

const getApiErrorMessage = (error: unknown, fallback: string) => {
    const response = (error as { response?: { data?: { message?: unknown } } } | null)?.response;
    const message = response?.data?.message;
    return typeof message === "string" ? message : fallback;
};

interface TaskDetailModalProps {
    isOpen: boolean;
    onClose: () => void;
    task: TaskRecord | null;
    isAdmin?: boolean;
    canUpdateStatus?: boolean;
    onEdit?: (task: TaskRecord) => void;
    onReassign?: (task: TaskRecord) => void;
    onStatusChange?: (taskId: string, status: TaskStatus) => Promise<unknown> | unknown;
    onTaskDeleted?: (taskId: string) => Promise<void> | void;
}

const TaskDetailModal: React.FC<TaskDetailModalProps> = ({
    isOpen,
    onClose,
    task,
    isAdmin = false,
    canUpdateStatus = false,
    onEdit,
    onReassign,
    onStatusChange,
    onTaskDeleted,
}) => {
    const [isDeleting, setIsDeleting] = useState(false);
    const [isChangingStatus, setIsChangingStatus] = useState(false);
    const [showDeleteConfirmation, setShowDeleteConfirmation] = useState(false);

    if (!task) return null;

    const taskId = task._id;
    const allowStatusChange = isAdmin || canUpdateStatus;

    const assignedUser = task.assignedTo || task.assignee;

    const assignedName =
        assignedUser?.name ||
        task.assigneeName ||
        "Unassigned";

    const assignedEmail =
        assignedUser?.email ||
        task.assigneeEmail ||
        "";

    const deadline = task.deadline || task.dueDate;

    const deadlineDate = deadline ? new Date(deadline) : null;

    const validDeadline =
        deadlineDate && !isNaN(deadlineDate.getTime());

    const isOverdue =
        validDeadline &&
        deadlineDate.getTime() < Date.now() &&
        !["COMPLETED", "DONE"].includes(
            String(task.status).toUpperCase()
        );

    const daysRemaining = validDeadline
        ? Math.ceil(
            (deadlineDate.getTime() - Date.now()) /
            (1000 * 60 * 60 * 24)
        )
        : null;

    const status = String(task.status || "PENDING").toUpperCase();

    const priority = String(task.priority || "MEDIUM").toUpperCase();
    const requiredSkills = task.requiredSkills || [];

    const statusStyles: Record<string, string> = {
        PENDING: "bg-amber-500/10 text-amber-400 border-amber-500/20",
        TODO: "bg-amber-500/10 text-amber-400 border-amber-500/20",
        "TO DO": "bg-amber-500/10 text-amber-400 border-amber-500/20",
        "IN-PROGRESS": "bg-blue-500/10 text-blue-400 border-blue-500/20",
        IN_PROGRESS: "bg-blue-500/10 text-blue-400 border-blue-500/20",
        "IN PROGRESS": "bg-blue-500/10 text-blue-400 border-blue-500/20",
        COMPLETED: "bg-emerald-500/10 text-emerald-400 border-emerald-500/20",
        DONE: "bg-emerald-500/10 text-emerald-400 border-emerald-500/20",
        BLOCKED: "bg-red-500/10 text-red-400 border-red-500/20",
    };

    const priorityStyles: Record<string, string> = {
        LOW: "bg-emerald-500/10 text-emerald-400 border-emerald-500/20",
        MEDIUM: "bg-amber-500/10 text-amber-400 border-amber-500/20",
        HIGH: "bg-orange-500/10 text-orange-400 border-orange-500/20",
        URGENT: "bg-red-500/10 text-red-400 border-red-500/20",
        CRITICAL: "bg-red-500/10 text-red-400 border-red-500/20",
    };

    const handleClose = () => {
        setShowDeleteConfirmation(false);
        onClose();
    };

    const handleStatusChange = async (newStatus: "pending" | "in-progress" | "completed") => {
        if (!onStatusChange || isChangingStatus) return;

        try {
            setIsChangingStatus(true);

            await onStatusChange(taskId, newStatus);

            toast.success("Task status updated");
        } catch (error: unknown) {
            toast.error(getApiErrorMessage(error, "Failed to update task status"));
        } finally {
            setIsChangingStatus(false);
        }
    };

    const handleDeleteTask = async () => {
        if (!taskId || isDeleting) return;

        try {
            setIsDeleting(true);

            await deleteTask(taskId);

            toast.success("Task deleted successfully");

            setShowDeleteConfirmation(false);
            onClose();
            await onTaskDeleted?.(taskId);
        } catch (error: unknown) {
            toast.error(getApiErrorMessage(error, "Failed to delete task"));
        } finally {
            setIsDeleting(false);
        }
    };

    return createPortal(
        <AnimatePresence>
            {isOpen && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">

                    {/* Background overlay */}
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={handleClose}
                        className="absolute inset-0 bg-black/80 backdrop-blur-sm"
                    />

                    {/* Modal */}
                    <motion.div
                        initial={{ scale: 0.95, opacity: 0, y: 20 }}
                        animate={{ scale: 1, opacity: 1, y: 0 }}
                        exit={{ scale: 0.95, opacity: 0, y: 20 }}
                        className="relative w-full max-w-2xl max-h-[90vh] bg-gray-950 border border-white/10 rounded-3xl shadow-2xl overflow-hidden flex flex-col"
                    >

                        {/* Header */}
                        <div className="p-6 border-b border-white/5 bg-gradient-to-br from-cyan-500/10 via-transparent to-purple-500/10">

                            <div className="flex items-start justify-between gap-4">

                                <div className="min-w-0">

                                    <p className="text-[10px] uppercase tracking-[0.2em] text-cyan-400 font-bold mb-2">
                                        Task Details
                                    </p>

                                    <h2 className="text-xl sm:text-2xl font-bold text-white break-words">
                                        {task.title || task.name || "Untitled Task"}
                                    </h2>

                                </div>

                                <button
                                    onClick={handleClose}
                                    className="p-2 text-gray-400 hover:text-white hover:bg-white/5 rounded-full transition-colors shrink-0"
                                >
                                    <X size={20} />
                                </button>

                            </div>

                            {/* Status and priority */}
                            <div className="flex flex-wrap gap-2 mt-4">

                                <span
                                    className={`px-3 py-1 rounded-full text-xs font-bold border ${statusStyles[status] ||
                                        "bg-white/5 text-gray-300 border-white/10"
                                        }`}
                                >
                                    {status.replace(/_/g, " ")}
                                </span>

                                <span
                                    className={`px-3 py-1 rounded-full text-xs font-bold border ${priorityStyles[priority] ||
                                        "bg-white/5 text-gray-300 border-white/10"
                                        }`}
                                >
                                    {priority} PRIORITY
                                </span>

                                {isOverdue && (
                                    <span className="px-3 py-1 rounded-full text-xs font-bold border border-red-500/20 bg-red-500/10 text-red-400">
                                        OVERDUE
                                    </span>
                                )}

                            </div>

                        </div>

                        {/* Body */}
                        <div className="p-6 space-y-6 overflow-y-auto custom-scrollbar">

                            {/* Description */}
                            <section className="space-y-3">

                                <h3 className="text-xs uppercase tracking-wider font-bold text-gray-400">
                                    Description
                                </h3>

                                <div className="bg-white/[0.03] border border-white/5 rounded-2xl p-4">

                                    <p className="text-sm text-gray-300 leading-7 whitespace-pre-wrap break-words">
                                        {task.description ||
                                            "No description provided for this task."}
                                    </p>

                                </div>

                            </section>

                            {/* Skills */}
                            <section className="space-y-3">

                                <h3 className="text-xs uppercase tracking-wider font-bold text-gray-400 flex items-center gap-2">
                                    <Award size={14} />
                                    Required Skills
                                </h3>

                                <div className="flex flex-wrap gap-2">

                                    {requiredSkills.length > 0 ? (
                                        requiredSkills.map(
                                            (skill: string, index: number) => (
                                                <span
                                                    key={`${skill}-${index}`}
                                                    className="px-3 py-1.5 bg-cyan-500/10 text-cyan-300 text-xs font-medium rounded-xl border border-cyan-500/20"
                                                >
                                                    {skill}
                                                </span>
                                            )
                                        )
                                    ) : (
                                        <span className="text-xs text-gray-500 italic">
                                            No required skills specified.
                                        </span>
                                    )}

                                </div>

                            </section>

                            {/* Deadline */}
                            <section className="grid grid-cols-1 sm:grid-cols-2 gap-4">

                                <div className="bg-white/[0.03] border border-white/5 rounded-2xl p-4">

                                    <div className="flex items-center gap-2 text-gray-500 mb-3">
                                        <Calendar size={16} />
                                        <span className="text-[10px] uppercase font-bold tracking-wider">
                                            Deadline
                                        </span>
                                    </div>

                                    <p className="text-sm font-bold text-white">

                                        {validDeadline
                                            ? deadlineDate.toLocaleDateString(
                                                "en-US",
                                                {
                                                    day: "numeric",
                                                    month: "long",
                                                    year: "numeric",
                                                }
                                            )
                                            : "No deadline"}

                                    </p>

                                    {validDeadline && (
                                        <p className="text-xs text-gray-500 mt-1">

                                            {deadlineDate.toLocaleTimeString(
                                                "en-US",
                                                {
                                                    hour: "2-digit",
                                                    minute: "2-digit",
                                                }
                                            )}

                                        </p>
                                    )}

                                </div>

                                <div
                                    className={`border rounded-2xl p-4 ${isOverdue
                                        ? "bg-red-500/5 border-red-500/20"
                                        : "bg-white/[0.03] border-white/5"
                                        }`}
                                >

                                    <div className="flex items-center gap-2 text-gray-500 mb-3">
                                        <Clock size={16} />
                                        <span className="text-[10px] uppercase font-bold tracking-wider">
                                            Deadline Countdown
                                        </span>
                                    </div>

                                    <p
                                        className={`text-sm font-bold ${isOverdue
                                            ? "text-red-400"
                                            : "text-white"
                                            }`}
                                    >

                                        {!validDeadline
                                            ? "No deadline"
                                            : isOverdue
                                                ? `${Math.abs(daysRemaining!)} day(s) overdue`
                                                : daysRemaining === 0
                                                    ? "Due today"
                                                    : `${daysRemaining} day(s) remaining`}

                                    </p>

                                </div>

                            </section>

                            {/* Assignee */}
                            <section className="space-y-3">

                                <h3 className="text-xs uppercase tracking-wider font-bold text-gray-400 flex items-center gap-2">
                                    <Users size={14} />
                                    Assigned Member
                                </h3>

                                <div className="bg-white/[0.03] border border-white/5 rounded-2xl p-4 flex items-center gap-3">

                                    <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-cyan-500 to-blue-600 flex items-center justify-center text-white font-bold text-lg shrink-0">
                                        {assignedName !== "Unassigned"
                                            ? assignedName.charAt(0).toUpperCase()
                                            : <User size={18} />}
                                    </div>

                                    <div className="min-w-0 flex-1">

                                        <p className="text-sm font-bold text-white">
                                            {assignedName}
                                        </p>

                                        {assignedEmail && (
                                            <p className="text-xs text-gray-500 truncate">
                                                {assignedEmail}
                                            </p>
                                        )}

                                    </div>

                                </div>

                            </section>

                            {/* Status actions */}
                            {allowStatusChange && (
                                <section className="space-y-3">

                                    <h3 className="text-xs uppercase tracking-wider font-bold text-gray-400">
                                        Update Task Status
                                    </h3>

                                    <div className="flex flex-wrap gap-2">

                                        {status !== "IN-PROGRESS" &&
                                            status !== "IN_PROGRESS" &&
                                            status !== "IN PROGRESS" &&
                                            status !== "COMPLETED" &&
                                            status !== "DONE" && (
                                                <button
                                                    disabled={isChangingStatus}
                                                    onClick={() =>
                                                        handleStatusChange("in-progress")
                                                    }
                                                    className="flex items-center gap-2 px-4 py-2 bg-blue-500/10 border border-blue-500/20 text-blue-400 hover:bg-blue-500/20 rounded-xl text-xs font-bold transition-all disabled:opacity-50"
                                                >
                                                    <Clock size={14} />
                                                    Start Task
                                                </button>
                                            )}

                                        {status !== "COMPLETED" &&
                                            status !== "DONE" && (
                                                <button
                                                    disabled={isChangingStatus}
                                                    onClick={() =>
                                                        handleStatusChange("completed")
                                                    }
                                                    className="flex items-center gap-2 px-4 py-2 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 hover:bg-emerald-500/20 rounded-xl text-xs font-bold transition-all disabled:opacity-50"
                                                >
                                                    <CheckCircle2 size={14} />
                                                    Complete Task
                                                </button>
                                            )}

                                        {(status === "COMPLETED" ||
                                            status === "DONE") && (
                                                <div className="flex items-center gap-2 text-emerald-400 text-xs font-bold">
                                                    <CheckCircle2 size={16} />
                                                    Task completed
                                                </div>
                                            )}

                                    </div>

                                </section>
                            )}

                            {/* Admin actions */}
                            {isAdmin && (
                                <section className="space-y-3 pt-2">

                                    <h3 className="text-xs uppercase tracking-wider font-bold text-gray-400">
                                        Admin Actions
                                    </h3>

                                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">

                                        <button
                                            onClick={() => onEdit?.(task)}
                                            className="flex items-center justify-center gap-2 px-4 py-3 bg-blue-500/10 border border-blue-500/20 text-blue-400 hover:bg-blue-500/20 rounded-xl text-xs font-bold transition-all"
                                        >
                                            <Edit size={15} />
                                            Edit Task
                                        </button>

                                        <button
                                            onClick={() =>
                                                onReassign?.(task)
                                            }
                                            className="flex items-center justify-center gap-2 px-4 py-3 bg-purple-500/10 border border-purple-500/20 text-purple-400 hover:bg-purple-500/20 rounded-xl text-xs font-bold transition-all"
                                        >
                                            <Users size={15} />
                                            Reassign
                                        </button>

                                        <button
                                            onClick={() =>
                                                setShowDeleteConfirmation(
                                                    true
                                                )
                                            }
                                            className="flex items-center justify-center gap-2 px-4 py-3 bg-red-500/10 border border-red-500/20 text-red-400 hover:bg-red-500/20 rounded-xl text-xs font-bold transition-all"
                                        >
                                            <Trash2 size={15} />
                                            Delete
                                        </button>

                                    </div>

                                </section>
                            )}

                            {/* Delete confirmation */}
                            {showDeleteConfirmation && isAdmin && (
                                <div className="p-4 rounded-2xl border border-red-500/20 bg-red-500/5 space-y-3">

                                    <div className="flex items-start gap-3">

                                        <AlertCircle
                                            size={20}
                                            className="text-red-400 shrink-0"
                                        />

                                        <div>

                                            <p className="text-sm font-bold text-red-400">
                                                Delete this task?
                                            </p>

                                            <p className="text-xs text-gray-400 mt-1">
                                                This action cannot be undone.
                                            </p>

                                        </div>

                                    </div>

                                    <div className="flex gap-2">

                                        <button
                                            onClick={() =>
                                                setShowDeleteConfirmation(
                                                    false
                                                )
                                            }
                                            className="flex-1 py-2 bg-white/5 hover:bg-white/10 text-gray-300 rounded-xl text-xs font-bold transition-all"
                                        >
                                            Cancel
                                        </button>

                                        <button
                                            disabled={isDeleting}
                                            onClick={handleDeleteTask}
                                            className="flex-1 py-2 bg-red-500 hover:bg-red-600 text-white rounded-xl text-xs font-bold transition-all disabled:opacity-50"
                                        >
                                            {isDeleting
                                                ? "Deleting..."
                                                : "Confirm Delete"}
                                        </button>

                                    </div>

                                </div>
                            )}

                        </div>

                        {/* Footer */}
                        <div className="p-5 bg-white/[0.03] border-t border-white/5">

                            <button
                                onClick={handleClose}
                                className="w-full py-3 bg-white/5 hover:bg-white/10 border border-white/5 text-white rounded-xl font-bold text-sm transition-all"
                            >
                                Close
                            </button>

                        </div>

                    </motion.div>

                </div>
            )}
        </AnimatePresence>,
        document.body
    );
};

export default TaskDetailModal;