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
        PENDING: "bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/40 dark:text-amber-300 dark:border-amber-900",
        TODO: "bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/40 dark:text-amber-300 dark:border-amber-900",
        "TO DO": "bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/40 dark:text-amber-300 dark:border-amber-900",
        "IN-PROGRESS": "bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-950/40 dark:text-blue-300 dark:border-blue-900",
        IN_PROGRESS: "bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-950/40 dark:text-blue-300 dark:border-blue-900",
        "IN PROGRESS": "bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-950/40 dark:text-blue-300 dark:border-blue-900",
        COMPLETED: "bg-green-50 text-green-700 border-green-200 dark:bg-green-950/40 dark:text-green-300 dark:border-green-900",
        DONE: "bg-green-50 text-green-700 border-green-200 dark:bg-green-950/40 dark:text-green-300 dark:border-green-900",
        BLOCKED: "bg-red-50 text-red-700 border-red-200 dark:bg-red-950/40 dark:text-red-300 dark:border-red-900",
    };

    const priorityStyles: Record<string, string> = {
        LOW: "bg-neutral-100 text-neutral-700 border-neutral-200 dark:bg-neutral-800 dark:text-neutral-300 dark:border-neutral-700",
        MEDIUM: "bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/40 dark:text-amber-300 dark:border-amber-900",
        HIGH: "bg-red-50 text-red-700 border-red-200 dark:bg-red-950/40 dark:text-red-300 dark:border-red-900",
        URGENT: "bg-red-50 text-red-700 border-red-200 dark:bg-red-950/40 dark:text-red-300 dark:border-red-900",
        CRITICAL: "bg-red-50 text-red-700 border-red-200 dark:bg-red-950/40 dark:text-red-300 dark:border-red-900",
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
                        className="absolute inset-0 bg-black/40 backdrop-blur-sm"
                    />

                    {/* Modal */}
                    <motion.div
                        initial={{ scale: 0.95, opacity: 0, y: 20 }}
                        animate={{ scale: 1, opacity: 1, y: 0 }}
                        exit={{ scale: 0.95, opacity: 0, y: 20 }}
                        className="relative flex max-h-[90vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-neutral-200 bg-white shadow-2xl dark:border-neutral-700 dark:bg-neutral-900"
                    >

                        {/* Header */}
                        <div className="border-b border-neutral-200 bg-neutral-50 px-5 py-4 dark:border-neutral-800 dark:bg-neutral-900 sm:px-6">

                            <div className="flex items-start justify-between gap-4">

                                <div className="min-w-0">

                                    <p className="mb-1 text-xs font-medium text-neutral-500 dark:text-neutral-400">
                                        Task Details
                                    </p>

                                    <h2 className="break-words text-xl font-semibold text-neutral-900 dark:text-white sm:text-2xl">
                                        {task.title || task.name || "Untitled Task"}
                                    </h2>

                                </div>

                                <button
                                    onClick={handleClose}
                                    aria-label="Close task details"
                                    className="shrink-0 rounded-lg p-2 text-neutral-500 transition-colors hover:bg-neutral-200 hover:text-neutral-900 dark:hover:bg-neutral-800 dark:hover:text-white"
                                >
                                    <X size={20} />
                                </button>

                            </div>

                            {/* Status and priority */}
                            <div className="flex flex-wrap gap-2 mt-4">

                                <span
                                    className={`rounded-full border px-2.5 py-1 text-xs font-medium ${statusStyles[status] ||
                                        "bg-neutral-100 text-neutral-700 border-neutral-200 dark:bg-neutral-800 dark:text-neutral-300 dark:border-neutral-700"
                                        }`}
                                >
                                    {status.replace(/_/g, " ")}
                                </span>

                                <span
                                    className={`rounded-full border px-2.5 py-1 text-xs font-medium ${priorityStyles[priority] ||
                                        "bg-neutral-100 text-neutral-700 border-neutral-200 dark:bg-neutral-800 dark:text-neutral-300 dark:border-neutral-700"
                                        }`}
                                >
                                    {priority} PRIORITY
                                </span>

                                {isOverdue && (
                                    <span className="rounded-full border border-red-200 bg-red-50 px-2.5 py-1 text-xs font-medium text-red-700 dark:border-red-900 dark:bg-red-950/40 dark:text-red-300">
                                        OVERDUE
                                    </span>
                                )}

                            </div>

                        </div>

                        {/* Body */}
                        <div className="space-y-6 overflow-y-auto p-5 sm:p-6">

                            {/* Description */}
                            <section className="space-y-3">

                                <h3 className="text-xs font-semibold uppercase tracking-wide text-neutral-500 dark:text-neutral-400">
                                    Description
                                </h3>

                                <div className="rounded-xl border border-neutral-200 bg-neutral-50 p-4 dark:border-neutral-800 dark:bg-neutral-950">

                                    <p className="whitespace-pre-wrap break-words text-sm leading-6 text-neutral-700 dark:text-neutral-300">
                                        {task.description ||
                                            "No description provided for this task."}
                                    </p>

                                </div>

                            </section>

                            {/* Skills */}
                            <section className="space-y-3">

                                <h3 className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-neutral-500 dark:text-neutral-400">
                                    <Award size={14} />
                                    Required Skills
                                </h3>

                                <div className="flex flex-wrap gap-2">

                                    {requiredSkills.length > 0 ? (
                                        requiredSkills.map(
                                            (skill: string, index: number) => (
                                                <span
                                                    key={`${skill}-${index}`}
                                                    className="rounded-lg border border-neutral-200 bg-neutral-100 px-2.5 py-1.5 text-xs font-medium text-neutral-700 dark:border-neutral-700 dark:bg-neutral-800 dark:text-neutral-300"
                                                >
                                                    {skill}
                                                </span>
                                            )
                                        )
                                    ) : (
                                        <span className="text-xs italic text-neutral-500">
                                            No required skills specified.
                                        </span>
                                    )}

                                </div>

                            </section>

                            {/* Deadline */}
                            <section className="grid grid-cols-1 sm:grid-cols-2 gap-4">

                                <div className="rounded-xl border border-neutral-200 bg-white p-4 dark:border-neutral-800 dark:bg-neutral-950">

                                    <div className="mb-3 flex items-center gap-2 text-neutral-500">
                                        <Calendar size={16} />
                                        <span className="text-[10px] uppercase font-bold tracking-wider">
                                            Deadline
                                        </span>
                                    </div>

                                    <p className="text-sm font-semibold text-neutral-900 dark:text-white">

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
                                        <p className="mt-1 text-xs text-neutral-500">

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
                                        : "bg-neutral-50 border-neutral-200 dark:bg-neutral-950 dark:border-neutral-800"
                                        }`}
                                >

                                    <div className="mb-3 flex items-center gap-2 text-neutral-500">
                                        <Clock size={16} />
                                        <span className="text-[10px] uppercase font-bold tracking-wider">
                                            Deadline Countdown
                                        </span>
                                    </div>

                                    <p
                                        className={`text-sm font-bold ${isOverdue
                                            ? "text-red-400"
                                            : "text-neutral-900 dark:text-white"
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

                                <h3 className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-neutral-500 dark:text-neutral-400">
                                    <Users size={14} />
                                    Assigned Member
                                </h3>

                                <div className="flex items-center gap-3 rounded-xl border border-neutral-200 bg-neutral-50 p-4 dark:border-neutral-800 dark:bg-neutral-950">

                                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-neutral-200 text-lg font-semibold text-neutral-700 dark:bg-neutral-800 dark:text-neutral-200">
                                        {assignedName !== "Unassigned"
                                            ? assignedName.charAt(0).toUpperCase()
                                            : <User size={18} />}
                                    </div>

                                    <div className="min-w-0 flex-1">

                                        <p className="text-sm font-semibold text-neutral-900 dark:text-white">
                                            {assignedName}
                                        </p>

                                        {assignedEmail && (
                                            <p className="truncate text-xs text-neutral-500">
                                                {assignedEmail}
                                            </p>
                                        )}

                                    </div>

                                </div>

                            </section>

                            {/* Status actions */}
                            {allowStatusChange && (
                                <section className="space-y-3">

                                    <h3 className="text-xs font-semibold uppercase tracking-wide text-neutral-500 dark:text-neutral-400">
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
                                                    className="flex items-center gap-2 rounded-lg border border-blue-200 bg-blue-50 px-3 py-2 text-xs font-medium text-blue-700 hover:bg-blue-100 disabled:opacity-50 dark:border-blue-900 dark:bg-blue-950/40 dark:text-blue-300 dark:hover:bg-blue-950/70"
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
                                                    className="flex items-center gap-2 rounded-lg border border-green-200 bg-green-50 px-3 py-2 text-xs font-medium text-green-700 hover:bg-green-100 disabled:opacity-50 dark:border-green-900 dark:bg-green-950/40 dark:text-green-300 dark:hover:bg-green-950/70"
                                                >
                                                    <CheckCircle2 size={14} />
                                                    Complete Task
                                                </button>
                                            )}

                                        {(status === "COMPLETED" ||
                                            status === "DONE") && (
                                                <div className="flex items-center gap-2 text-xs font-medium text-green-700 dark:text-green-300">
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

                                    <h3 className="text-xs font-semibold uppercase tracking-wide text-neutral-500 dark:text-neutral-400">
                                        Admin Actions
                                    </h3>

                                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">

                                        <button
                                            onClick={() => onEdit?.(task)}
                                            className="flex items-center justify-center gap-2 rounded-lg border border-neutral-200 px-3 py-2.5 text-sm font-medium text-neutral-700 hover:bg-neutral-50 dark:border-neutral-700 dark:text-neutral-200 dark:hover:bg-neutral-800"
                                        >
                                            <Edit size={15} />
                                            Edit Task
                                        </button>

                                        <button
                                            onClick={() =>
                                                onReassign?.(task)
                                            }
                                            className="flex items-center justify-center gap-2 rounded-lg border border-neutral-200 px-3 py-2.5 text-sm font-medium text-neutral-700 hover:bg-neutral-50 dark:border-neutral-700 dark:text-neutral-200 dark:hover:bg-neutral-800"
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
                                            className="flex items-center justify-center gap-2 rounded-lg border border-red-200 px-3 py-2.5 text-sm font-medium text-red-700 hover:bg-red-50 dark:border-red-900 dark:text-red-300 dark:hover:bg-red-950/40"
                                        >
                                            <Trash2 size={15} />
                                            Delete
                                        </button>

                                    </div>

                                </section>
                            )}

                            {/* Delete confirmation */}
                            {showDeleteConfirmation && isAdmin && (
                                <div className="space-y-3 rounded-xl border border-red-200 bg-red-50 p-4 dark:border-red-900 dark:bg-red-950/30">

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
                                            className="flex-1 rounded-lg border border-neutral-200 px-3 py-2 text-sm font-medium text-neutral-700 hover:bg-neutral-100 dark:border-neutral-700 dark:text-neutral-300 dark:hover:bg-neutral-800"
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
                        <div className="border-t border-neutral-200 bg-neutral-50 p-4 dark:border-neutral-800 dark:bg-neutral-900">

                            <button
                                onClick={handleClose}
                                className="w-full rounded-lg border border-neutral-200 bg-white px-4 py-2.5 text-sm font-medium text-neutral-700 hover:bg-neutral-100 dark:border-neutral-700 dark:bg-neutral-800 dark:text-neutral-200 dark:hover:bg-neutral-700"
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