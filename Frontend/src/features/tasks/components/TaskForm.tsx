import { useState } from "react";
import { PlusCircle, Save, Sparkles } from "lucide-react";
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
            className={
                isEdit
                    ? "space-y-4"
                    : "bg-white/5 backdrop-blur-md border border-white/10 p-6 rounded-2xl space-y-4 shadow-xl"
            }
        >
            {!isEdit && (
                <h2 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
                    <PlusCircle className="text-cyan-400" /> New Task
                </h2>
            )}
            <div className="grid grid-cols-1 gap-4">
                <input
                    required
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="Task Title (e.g. Build API)"
                    className="w-full bg-black/30 border border-white/10 text-white p-3 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500 transition-all placeholder:text-gray-500"
                />
                <input
                    required
                    value={deadline}
                    onChange={(e) => setDeadline(e.target.value)}
                    type="date"
                    className="w-full bg-black/30 border border-white/10 text-gray-300 p-3 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500 transition-all"
                />
            </div>

            <textarea
                required
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Detailed description..."
                rows={isEdit ? 4 : 3}
                className="w-full bg-black/30 border border-white/10 text-white p-3 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500 transition-all placeholder:text-gray-500"
            />

            <div className="grid grid-cols-1 gap-4">
                <input
                    required
                    value={requiredSkills}
                    onChange={(e) => setRequiredSkills(e.target.value)}
                    placeholder="Required skills (e.g. React, Node)"
                    className="w-full bg-black/30 border border-white/10 text-white p-3 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500 transition-all placeholder:text-gray-500"
                />
                <div className={`grid gap-4 ${isEdit ? "grid-cols-1 sm:grid-cols-2" : "grid-cols-1"}`}>
                    <select
                        value={priority}
                        onChange={(e) => setPriority(e.target.value)}
                        className="w-full bg-black/30 border border-white/10 text-white p-3 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500 transition-all"
                        style={{ backgroundColor: "#1e1b4b" }}
                    >
                        <option value="low">Low Priority</option>
                        <option value="medium">Medium Priority</option>
                        <option value="high">High Priority</option>
                    </select>

                    {isEdit && (
                        <select
                            value={status}
                            onChange={(e) => {
                                const value = e.target.value;
                                if (value === "pending" || value === "in-progress" || value === "completed") {
                                    setStatus(value);
                                }
                            }}
                            className="w-full bg-black/30 border border-white/10 text-white p-3 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500 transition-all"
                            style={{ backgroundColor: "#1e1b4b" }}
                        >
                            <option value="pending">Pending</option>
                            <option value="in-progress">In Progress</option>
                            <option value="completed">Completed</option>
                        </select>
                    )}
                </div>
            </div>

            <div className={`pt-2 flex gap-3 ${isEdit ? "justify-end" : ""}`}>
                {isEdit && onCancel && (
                    <button
                        type="button"
                        onClick={onCancel}
                        disabled={creating}
                        className="flex-1 py-3 bg-white/5 hover:bg-white/10 border border-white/10 text-gray-300 rounded-xl font-bold transition-all disabled:opacity-50"
                    >
                        Cancel
                    </button>
                )}
                <button
                    type="submit"
                    disabled={creating}
                    className={`${isEdit ? "flex-[2]" : "w-full"} py-3 bg-gradient-to-r from-cyan-500 to-purple-600 text-white rounded-xl font-bold hover:opacity-90 active:scale-95 transition-all shadow-lg flex justify-center items-center gap-2 disabled:opacity-50`}
                >
                    {creating
                        ? isEdit
                            ? "Saving..."
                            : "Processing..."
                        : isEdit ? (
                            <>
                                <Save size={18} /> Save Changes
                            </>
                        ) : (
                            <>
                                <Sparkles size={18} /> Allocate Candidate
                            </>
                        )}
                </button>
            </div>
        </form>
    );
};
