import React from "react";
import { createPortal } from "react-dom";
import { X, History, Trash2, CheckCircle2, Clock, Tag } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useUserStore } from "../../../store/useUserStore";
import type { TaskRecord } from "../types";

interface TaskHistoryModalProps {
    isOpen: boolean;
    onClose: () => void;
    tasks: TaskRecord[];
}

export const TaskHistoryModal: React.FC<TaskHistoryModalProps> = ({ isOpen, onClose, tasks }) => {
    const user = useUserStore((state) => state.user);
    const userId = user?._id || user?.id;

    if (!isOpen) return null;

    // Filter tasks based on role
    const historyTasks = tasks.filter((t) => {
        if (user?.role === "admin") {
            return t.isDeleted || t.status === "completed";
        } else {
            return (
                !t.isDeleted &&
                t.status === "completed" &&
                (t.assignedTo?._id === userId || t.assignedTo?.id === userId)
            );
        }
    });

    const getPriorityColor = (priority?: string) => {
        switch (priority?.toLowerCase()) {
            case "high":
                return "border-red-200 bg-red-50 text-red-700 dark:border-red-900 dark:bg-red-950/40 dark:text-red-300";
            case "medium":
                return "border-amber-200 bg-amber-50 text-amber-700 dark:border-amber-900 dark:bg-amber-950/40 dark:text-amber-300";
            case "low":
                return "border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-300";
            default:
                return "border-neutral-200 bg-neutral-100 text-neutral-600 dark:border-neutral-700 dark:bg-neutral-800 dark:text-neutral-300";
        }
    };

    return createPortal(
        <AnimatePresence>
            {isOpen && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={onClose}
                        className="absolute inset-0 bg-black/40 backdrop-blur-sm"
                    />
                    <motion.div
                        initial={{ scale: 0.9, opacity: 0, y: 20 }}
                        animate={{ scale: 1, opacity: 1, y: 0 }}
                        exit={{ scale: 0.9, opacity: 0, y: 20 }}
                        className="relative flex max-h-[90vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl border border-neutral-200 bg-white shadow-2xl dark:border-neutral-700 dark:bg-neutral-900"
                    >
                        <div className="border-b border-neutral-200 bg-neutral-50 p-5 dark:border-neutral-800 dark:bg-neutral-900 sm:p-6">
                            <div className="flex justify-between items-center">
                                <div className="flex items-center gap-3">
                                    <div className="flex h-11 w-11 items-center justify-center rounded-full bg-neutral-200 text-neutral-700 dark:bg-neutral-800 dark:text-neutral-200">
                                        <History size={24} />
                                    </div>
                                    <div>
                                        <h2 className="text-lg font-semibold text-neutral-900 dark:text-white">Task history</h2>
                                        <p className="text-xs font-medium text-neutral-500 dark:text-neutral-400">
                                            {user?.role === "admin"
                                                ? "View completed and deleted tasks"
                                                : "View your completed tasks"}
                                        </p>
                                    </div>
                                </div>
                                <button
                                    onClick={onClose}
                                    aria-label="Close task history"
                                    className="rounded-lg p-2 text-neutral-500 transition-colors hover:bg-neutral-200 hover:text-neutral-900 dark:hover:bg-neutral-800 dark:hover:text-white"
                                >
                                    <X size={20} />
                                </button>
                            </div>
                        </div>

                        <div className="space-y-4 overflow-y-auto p-5 sm:p-6">
                            {historyTasks.length === 0 ? (
                                <div className="py-10 text-center text-sm text-neutral-500">
                                    No task history available.
                                </div>
                            ) : (
                                historyTasks.map((task) => (
                                    <div
                                        key={task._id}
                                        className={`flex flex-col items-start justify-between gap-4 rounded-xl border p-4 md:flex-row md:items-center ${
                                            task.isDeleted
                                                ? "border-red-200 bg-red-50 dark:border-red-900 dark:bg-red-950/30"
                                                : "border-neutral-200 bg-white dark:border-neutral-800 dark:bg-neutral-950"
                                        }`}
                                    >
                                        <div className="min-w-0 flex-1">
                                            <div className="mb-2 flex flex-wrap items-center gap-2 sm:gap-3">
                                                <h3
                                                    className={`min-w-0 break-words text-lg font-bold ${
                                                        task.isDeleted ? "text-red-700 dark:text-red-300" : "text-neutral-900 dark:text-white"
                                                    }`}
                                                >
                                                    {task.title}
                                                </h3>
                                                <span
                                                    className={`rounded-full border px-2.5 py-1 text-xs font-medium ${getPriorityColor(
                                                        task.priority
                                                    )}`}
                                                >
                                                    {task.priority?.toUpperCase()}
                                                </span>
                                                {task.isDeleted ? (
                                                    <span className="flex items-center gap-1 rounded border border-red-200 bg-red-50 px-2 py-0.5 text-xs font-medium uppercase text-red-700 dark:border-red-900 dark:bg-red-950/40 dark:text-red-300">
                                                        <Trash2 size={12} /> Deleted
                                                    </span>
                                                ) : (
                                                    <span className="flex items-center gap-1 rounded border border-green-200 bg-green-50 px-2 py-0.5 text-xs font-medium uppercase text-green-700 dark:border-green-900 dark:bg-green-950/40 dark:text-green-300">
                                                        <CheckCircle2 size={12} /> Completed
                                                    </span>
                                                )}
                                            </div>
                                            <p className="mb-3 text-sm text-neutral-600 dark:text-neutral-400">
                                                {(task.description || "").substring(0, 100)}
                                                {(task.description?.length ?? 0) > 100 ? "..." : ""}
                                            </p>
                                            <div className="flex flex-wrap gap-2 mb-2">
                                                {task.requiredSkills?.map((skill: string, idx: number) => (
                                                    <span
                                                        key={idx}
                                                        className="flex items-center gap-1 rounded-md bg-neutral-100 px-2 py-1 text-xs text-neutral-600 dark:bg-neutral-800 dark:text-neutral-300"
                                                    >
                                                        <Tag size={12} /> {skill}
                                                    </span>
                                                ))}
                                            </div>
                                        </div>

                                        <div className="flex min-w-[150px] flex-col items-start gap-2 text-sm text-neutral-500 md:items-end">
                                            <span className="flex items-center gap-1">
                                                <Clock size={14} className="text-neutral-400" /> Due:{" "}
                                                {task.deadline ? new Date(task.deadline).toLocaleDateString() : "No deadline"}
                                            </span>
                                            {task.assignedTo && (
                                                <div className="mt-1 flex items-center gap-2 rounded-full border border-neutral-200 bg-neutral-50 px-3 py-1 dark:border-neutral-700 dark:bg-neutral-900">
                                                    <div className="flex h-5 w-5 items-center justify-center rounded-full bg-neutral-200 text-[10px] font-semibold text-neutral-700 dark:bg-neutral-700 dark:text-neutral-100">
                                                        {task.assignedTo.name?.charAt(0)}
                                                    </div>
                                                    <span className="max-w-[100px] truncate text-xs font-medium text-neutral-700 dark:text-neutral-300">
                                                        {task.assignedTo.name}
                                                    </span>
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                ))
                            )}
                        </div>

                        <div className="flex gap-3 border-t border-neutral-200 bg-neutral-50 p-4 dark:border-neutral-800 dark:bg-neutral-900">
                            <button
                                onClick={onClose}
                                className="w-full rounded-lg border border-neutral-200 bg-white px-4 py-2.5 text-sm font-medium text-neutral-700 hover:bg-neutral-100 dark:border-neutral-700 dark:bg-neutral-800 dark:text-neutral-200 dark:hover:bg-neutral-700"
                            >
                                Close History
                            </button>
                        </div>
                    </motion.div>
                </div>
            )}
        </AnimatePresence>,
        document.body
    );
};
