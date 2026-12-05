import React, { useState } from "react";
import { createPortal } from "react-dom";
import { X, Edit } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import toast from "react-hot-toast";
import { TaskForm, type TaskFormValues } from "./TaskForm";
import { updateTask } from "../services/taskService";
import type { TaskRecord } from "../types";

interface EditTaskModalProps {
    isOpen: boolean;
    onClose: () => void;
    task: TaskRecord | null;
    onSave?: (taskId: string, payload: TaskFormValues) => Promise<TaskRecord>;
    onUpdated?: (updatedTask?: TaskRecord) => void;
}

const EditTaskModal: React.FC<EditTaskModalProps> = ({
    isOpen,
    onClose,
    task,
    onSave,
    onUpdated,
}) => {
    const [saving, setSaving] = useState(false);

    if (!task) return null;

    const taskId = task._id || task.id;

    const handleSubmit = async (payload: TaskFormValues) => {
        if (!taskId || saving) return;

        try {
            setSaving(true);
            const updatedTask = onSave
                ? await onSave(taskId, payload)
                : await updateTask(taskId, payload);

            toast.success("Task updated successfully");
            onUpdated?.(updatedTask);
            onClose();
        } catch (error: unknown) {
            const err = error as { response?: { data?: { message?: string } } };
            toast.error(err?.response?.data?.message || "Failed to update task");
        } finally {
            setSaving(false);
        }
    };

    return createPortal(
        <AnimatePresence>
            {isOpen && (
                <div className="fixed inset-0 z-[110] flex items-center justify-center p-4">
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={onClose}
                        className="absolute inset-0 bg-black/40 backdrop-blur-sm"
                    />
                    <motion.div
                        initial={{ scale: 0.95, opacity: 0, y: 20 }}
                        animate={{ scale: 1, opacity: 1, y: 0 }}
                        exit={{ scale: 0.95, opacity: 0, y: 20 }}
                        className="relative flex max-h-[90vh] w-full max-w-xl flex-col overflow-hidden rounded-2xl border border-neutral-200 bg-white shadow-2xl dark:border-neutral-700 dark:bg-neutral-900"
                    >
                        <div className="flex items-center justify-between gap-4 border-b border-neutral-200 bg-neutral-50 p-5 dark:border-neutral-800 dark:bg-neutral-900">
                            <div className="flex items-center gap-3">
                                <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-neutral-200 text-neutral-700 dark:bg-neutral-800 dark:text-neutral-200">
                                    <Edit size={16} />
                                </div>
                                <div>
                                    <h2 className="text-base font-semibold text-neutral-900 dark:text-white">Edit task</h2>
                                    <p className="text-xs text-neutral-500 dark:text-neutral-400">
                                        Update task details, skills, priority, or status
                                    </p>
                                </div>
                            </div>
                            <button
                                onClick={onClose}
                                aria-label="Close edit task"
                                className="rounded-lg p-2 text-neutral-500 transition-colors hover:bg-neutral-200 hover:text-neutral-900 dark:hover:bg-neutral-800 dark:hover:text-white"
                            >
                                <X size={20} />
                            </button>
                        </div>

                        <div className="overflow-y-auto p-5 sm:p-6">
                            <TaskForm
                                key={`${taskId}-${task.title}-${task.status}-${task.priority}-${task.deadline}`}
                                mode="edit"
                                initialData={task}
                                creating={saving}
                                onSubmit={handleSubmit}
                                onCancel={onClose}
                            />
                        </div>
                    </motion.div>
                </div>
            )}
        </AnimatePresence>,
        document.body
    );
};

export default EditTaskModal;
