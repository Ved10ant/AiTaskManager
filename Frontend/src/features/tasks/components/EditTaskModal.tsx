import React, { useState } from "react";
import { createPortal } from "react-dom";
import { X, Edit } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import toast from "react-hot-toast";
import { TaskForm, type TaskFormValues } from "./TaskForm";
import { updateTask } from "../services/taskService";

interface EditableTask {
    _id?: string;
    id?: string;
    title?: string;
    description?: string;
    requiredSkills?: string[];
    deadline?: string;
    priority?: string;
    status?: string;
}

interface EditTaskModalProps {
    isOpen: boolean;
    onClose: () => void;
    task: EditableTask | null;
    onSave?: (taskId: string, payload: TaskFormValues) => Promise<unknown>;
    onUpdated?: (updatedTask?: unknown) => void;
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
                        className="absolute inset-0 bg-black/80 backdrop-blur-sm"
                    />
                    <motion.div
                        initial={{ scale: 0.95, opacity: 0, y: 20 }}
                        animate={{ scale: 1, opacity: 1, y: 0 }}
                        exit={{ scale: 0.95, opacity: 0, y: 20 }}
                        className="relative w-full max-w-xl max-h-[90vh] bg-gray-950 border border-white/10 rounded-3xl shadow-2xl overflow-hidden flex flex-col"
                    >
                        <div className="p-6 border-b border-white/5 bg-gradient-to-br from-blue-500/10 via-transparent to-purple-500/10 flex items-center justify-between gap-4">
                            <div className="flex items-center gap-3">
                                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-cyan-500 to-purple-600 flex items-center justify-center text-white shadow-lg shadow-cyan-500/20">
                                    <Edit size={18} />
                                </div>
                                <div>
                                    <h2 className="text-lg font-bold text-white">Edit Task</h2>
                                    <p className="text-xs text-cyan-400 font-medium">
                                        Update task details, skills, priority, or status
                                    </p>
                                </div>
                            </div>
                            <button
                                onClick={onClose}
                                className="p-2 text-gray-400 hover:text-white hover:bg-white/5 rounded-full transition-colors"
                            >
                                <X size={20} />
                            </button>
                        </div>

                        <div className="p-6 overflow-y-auto custom-scrollbar">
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
