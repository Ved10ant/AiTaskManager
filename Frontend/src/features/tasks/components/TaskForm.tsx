import { useState } from "react";
import { Save, Sparkles } from "lucide-react";
import type { TaskStatus } from "../types";

export interface TaskFormValues {
    title: string;
    description: string;
    requiredSkills: string[];
    deadline: string;
    priority: string;
    status?: TaskStatus;
}

interface TaskFormInitialData {
    _id?: string;
    id?: string;
    title?: string;
    description?: string;
    requiredSkills?: string[];
    deadline?: string | Date | null;
    priority?: string;
    status?: string;
}

interface TaskFormProps {
    onSubmit: (payload: TaskFormValues) => Promise<void>;
    creating: boolean;
    initialData?: TaskFormInitialData | null;
    mode?: "create" | "edit";
    onCancel?: () => void;
}

const formatDateInput = (value?: string | Date | null) => {
    if (!value) return "";
    const parsed = new Date(value);
    return Number.isNaN(parsed.getTime()) ? "" : parsed.toISOString().split("T")[0];
};

export const TaskForm = ({
    onSubmit,
    creating,
    initialData,
    mode = "create",
    onCancel,
}: TaskFormProps) => {
    const isEdit = mode === "edit";
    const [title, setTitle] = useState<string>(initialData?.title || "");
    const [description, setDescription] = useState<string>(initialData?.description || "");
    const [requiredSkills, setRequiredSkills] = useState<string>(
        Array.isArray(initialData?.requiredSkills) ? initialData.requiredSkills.join(", ") : ""
    );
    const [deadline, setDeadline] = useState<string>(formatDateInput(initialData?.deadline));
    const [priority, setPriority] = useState<string>((initialData?.priority || "medium").toLowerCase());
    const [status, setStatus] = useState<TaskStatus>(
        initialData?.status === "in-progress" || initialData?.status === "completed"
            ? initialData.status
            : "pending"
    );

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        const payload: TaskFormValues = {
            title: title.trim(),
            description: description.trim(),
            requiredSkills: requiredSkills.split(",").map((s: string) => s.trim()).filter(Boolean),
            deadline,
            priority,
        };
        if (isEdit) {
            payload.status = status;
        }
        await onSubmit(payload);
        if (!isEdit) {
            setTitle("");
            setDescription("");
            setRequiredSkills("");
            setDeadline("");
            setPriority("medium");
        }
    };

    return (
        <form
            onSubmit={handleSubmit}
            className="space-y-4"
        >
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="sm:col-span-2">
                    <label htmlFor="task-title" className="mb-1.5 block text-sm font-medium text-neutral-700 dark:text-neutral-300">Task title</label>
                    <input
                        id="task-title"
                        required
                        value={title}
                        onChange={(e) => setTitle(e.target.value)}
                        placeholder="e.g. Build the reporting API"
                        className="w-full rounded-lg border border-neutral-300 bg-white px-3 py-2.5 text-sm text-neutral-900 placeholder:text-neutral-400 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20 dark:border-neutral-700 dark:bg-neutral-950 dark:text-white dark:placeholder:text-neutral-500"
                    />
                </div>
                <div>
                    <label htmlFor="task-deadline" className="mb-1.5 block text-sm font-medium text-neutral-700 dark:text-neutral-300">Deadline</label>
                    <input
                        id="task-deadline"
                        required
                        value={deadline}
                        onChange={(e) => setDeadline(e.target.value)}
                        type="date"
                        className="w-full rounded-lg border border-neutral-300 bg-white px-3 py-2.5 text-sm text-neutral-900 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20 dark:border-neutral-700 dark:bg-neutral-950 dark:text-white"
                    />
                </div>
                <div>
                    <label htmlFor="task-priority" className="mb-1.5 block text-sm font-medium text-neutral-700 dark:text-neutral-300">Priority</label>
                    <select
                        id="task-priority"
                        value={priority}
                        onChange={(e) => setPriority(e.target.value)}
                        className="w-full rounded-lg border border-neutral-300 bg-white px-3 py-2.5 text-sm text-neutral-900 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20 dark:border-neutral-700 dark:bg-neutral-950 dark:text-white"
                    >
                        <option value="low">Low</option>
                        <option value="medium">Medium</option>
                        <option value="high">High</option>
                    </select>
                </div>
            </div>

            <div>
                <label htmlFor="task-description" className="mb-1.5 block text-sm font-medium text-neutral-700 dark:text-neutral-300">Description</label>
                <textarea
                    id="task-description"
                    required
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Describe the work and expected outcome"
                    rows={isEdit ? 4 : 3}
                    className="w-full resize-y rounded-lg border border-neutral-300 bg-white px-3 py-2.5 text-sm text-neutral-900 placeholder:text-neutral-400 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20 dark:border-neutral-700 dark:bg-neutral-950 dark:text-white dark:placeholder:text-neutral-500"
                />
            </div>

            <div>
                <label htmlFor="task-skills" className="mb-1.5 block text-sm font-medium text-neutral-700 dark:text-neutral-300">Required skills</label>
                <input
                    id="task-skills"
                    required
                    value={requiredSkills}
                    onChange={(e) => setRequiredSkills(e.target.value)}
                    placeholder="Comma-separated, e.g. React, Node.js"
                    className="w-full rounded-lg border border-neutral-300 bg-white px-3 py-2.5 text-sm text-neutral-900 placeholder:text-neutral-400 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20 dark:border-neutral-700 dark:bg-neutral-950 dark:text-white dark:placeholder:text-neutral-500"
                />
            </div>

            {isEdit && (
                <div>
                    <label htmlFor="task-status" className="mb-1.5 block text-sm font-medium text-neutral-700 dark:text-neutral-300">Status</label>
                        <select
                            id="task-status"
                            value={status}
                            onChange={(e) => {
                                const value = e.target.value;
                                if (value === "pending" || value === "in-progress" || value === "completed") {
                                    setStatus(value);
                                }
                            }}
                            className="w-full rounded-lg border border-neutral-300 bg-white px-3 py-2.5 text-sm text-neutral-900 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20 dark:border-neutral-700 dark:bg-neutral-950 dark:text-white"
                        >
                            <option value="pending">Pending</option>
                            <option value="in-progress">In Progress</option>
                            <option value="completed">Completed</option>
                        </select>
                </div>
            )}

            <div className={`pt-2 flex gap-3 ${isEdit ? "justify-end" : ""}`}>
                {isEdit && onCancel && (
                    <button
                        type="button"
                        onClick={onCancel}
                        disabled={creating}
                        className="flex-1 rounded-lg border border-neutral-300 px-4 py-2.5 text-sm font-medium text-neutral-700 hover:bg-neutral-50 disabled:opacity-50 dark:border-neutral-700 dark:text-neutral-200 dark:hover:bg-neutral-800"
                    >
                        Cancel
                    </button>
                )}
                <button
                    type="submit"
                    disabled={creating}
                    className={`${isEdit ? "flex-[2]" : "w-full"} flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50`}
                >
                    {creating
                        ? isEdit
                            ? "Saving..."
                            : "Analyzing task..."
                        : isEdit ? (
                            <>
                                <Save size={18} /> Save Changes
                            </>
                        ) : (
                            <>
                                <Sparkles size={16} /> Create and recommend
                            </>
                        )}
                </button>
            </div>
        </form>
    );
};
