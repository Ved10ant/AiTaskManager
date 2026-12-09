import React, { useMemo, useState } from "react";
import { useTasks } from "../features/tasks/hooks/useTasks";
import { allocateTask, getBestCandidate } from "../features/allocation/services/allocationService";
import BestCandidateModal from "../features/allocation/components/BestCandidateModal";
import { TaskForm } from "../features/tasks/components/TaskForm";
import { TaskList } from "../features/tasks/components/TaskList";
import { TaskHistoryModal } from "../features/tasks/components/TaskHistoryModal";
import { History, Plus, X } from "lucide-react";
import { useUserStore } from "../store/useUserStore";
import toast from "react-hot-toast";
import axios from "axios";
import SearchBar, {
    type TaskSortOption,
    type TaskViewMode
} from "../features/tasks/components/SearchBar";
import type { TaskMutation } from "../features/tasks/types";
import type { AllocationRecommendation, CandidateRecommendation } from "../features/allocation/types";
type CandidateSelection = AllocationRecommendation & {
    candidate: CandidateRecommendation;
    candidates?: CandidateRecommendation[];
    taskId: string;
};const TasksPage: React.FC = () => {
    const user = useUserStore((state) => state.user);
    const { tasks, loading, error, loadData, createTask, updateTask, updateTaskStatus } =
        useTasks(user?.role === "admin");
    const [creating, setCreating] = useState(false);
    const [selectedTask, setSelectedTask] = useState<CandidateSelection | null>(null);
    const [showBestCandidate, setShowBestCandidate] = useState(false);
    const [showHistory, setShowHistory] = useState(false);
    const [showCreateForm, setShowCreateForm] = useState(false);

    const [search, setSearch] = useState("");
    const [statusFilter, setStatusFilter] = useState("all");
    const [priorityFilter, setPriorityFilter] = useState("all");
    const [sortBy, setSortBy] = useState<TaskSortOption>("newest");
    const [viewMode, setViewMode] = useState<TaskViewMode>("list");

    const handleCreate = async (payload: TaskMutation) => {
        setCreating(true);
        try {
            const createdTask = await createTask(payload);
            let allocationResult: AllocationRecommendation;
            try {
                allocationResult = await allocateTask(createdTask._id);
            } catch (allocationError) {
                console.error("Task was created but recommendation failed", allocationError);
                const message = axios.isAxiosError<{ message?: string }>(allocationError)
                    ? allocationError.response?.data?.message
                    : undefined;
                toast.error(message || "Task created, but a recommendation could not be generated.");
                return;
            }

            const candidates = allocationResult.candidates ??
                (allocationResult.candidate ? [allocationResult.candidate] : []);

            if (candidates.length === 0) {
                toast.error("Task created, but no eligible employee was found.");
                return;
            }

            setSelectedTask({
                ...allocationResult,
                candidate: candidates[0],
                candidates,
                taskId: createdTask._id,
            });

            setShowBestCandidate(true);
        } catch (createError) {
            console.error("Task creation failed", createError);
            toast.error("Failed to create task.");
        } finally {
            setCreating(false);
        }
    };

    const handleAssigned = async () => {
        setShowBestCandidate(false);
        await loadData();
    };

    const handleRecommend = async (taskId: string) => {
    try {
        const data = await getBestCandidate(taskId);

        const candidates = data.candidates ??
            (data.candidate ? [data.candidate] : []);

        if (candidates.length === 0) {
            toast.error("No eligible employee was found for this task.");
            return;
        }

        setSelectedTask({
            ...data,
            candidate: candidates[0],
            candidates,
            taskId,
        });

        setShowBestCandidate(true);

    } catch (error) {
        console.error("Failed to fetch recommendation", error);
        toast.error("Failed to generate employee recommendations.");
    }
};
    const filteredTasks = useMemo(() => {
        const query = search.trim().toLowerCase();
        const priorityRank: Record<string, number> = { high: 3, medium: 2, low: 1 };

        return tasks
            .filter((task) => {
                if (task.isDeleted) return false;
                if (statusFilter !== "all" && (task.status || "pending").toLowerCase() !== statusFilter) {
                    return false;
                }
                if (priorityFilter !== "all" && (task.priority || "").toLowerCase() !== priorityFilter) {
                    return false;
                }
                if (query) {
                    const inTitle = task.title?.toLowerCase().includes(query);
                    const inDesc = task.description?.toLowerCase().includes(query);
                    const inSkills = task.requiredSkills?.some((s: string) =>
                        s.toLowerCase().includes(query)
                    );
                    const inAssignee = task.assignedTo?.name?.toLowerCase().includes(query);
                    if (!inTitle && !inDesc && !inSkills && !inAssignee) {
                        return false;
                    }
                }
                return true;
            })
            .sort((a, b) => {
                if (sortBy === "deadline") {
                    const timeA = a.deadline ? new Date(a.deadline).getTime() : Infinity;
                    const timeB = b.deadline ? new Date(b.deadline).getTime() : Infinity;
                    return timeA - timeB;
                }
                if (sortBy === "priority") {
                    return (
                        (priorityRank[(b.priority || "").toLowerCase()] || 0) -
                        (priorityRank[(a.priority || "").toLowerCase()] || 0)
                    );
                }
                return (
                    new Date(b.createdAt || 0).getTime() -
                    new Date(a.createdAt || 0).getTime()
                );
            });
    }, [tasks, search, statusFilter, priorityFilter, sortBy]);

    return (
        <div className="space-y-6">
        <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
                <h1 className="text-2xl font-semibold tracking-tight text-neutral-900 dark:text-white sm:text-3xl">Tasks</h1>
                <p className="mt-2 text-sm text-neutral-500 dark:text-neutral-400">
                    Search, organize, and follow up on work across your team.
                </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
                    <button
                        onClick={() => setShowHistory(true)}
                    className="inline-flex items-center gap-2 rounded-lg border border-neutral-200 bg-white px-3.5 py-2.5 text-sm font-medium text-neutral-700 hover:bg-neutral-50 dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-200 dark:hover:bg-neutral-800"
                    >
                    <History size={16} /> History
                    </button>
                    {user?.role === 'admin' && (
                    <button
                        type="button"
                        onClick={() => setShowCreateForm(true)}
                        className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-blue-700"
                    >
                        <Plus size={16} /> Create task
                    </button>
                    )}
                </div>
            </header>

        <section className="space-y-4">
            <SearchBar
                search={search}
                onSearchChange={setSearch}
                statusFilter={statusFilter}
                onStatusChange={setStatusFilter}
                priorityFilter={priorityFilter}
                onPriorityChange={setPriorityFilter}
                sortBy={sortBy}
                onSortChange={setSortBy}
                viewMode={viewMode}
                onViewModeChange={setViewMode}
                onReset={() => {
                    setSearch("");
                    setStatusFilter("all");
                    setPriorityFilter("all");
                    setSortBy("newest");
                    setViewMode("list");
                }}
            />
            <TaskList
                tasks={filteredTasks}
                loading={loading}
                error={error}
                viewMode={viewMode}
                onRecommend={handleRecommend}
                onStatusChange={updateTaskStatus}
                onUpdateTask={updateTask}
                onRefresh={loadData}
            />
        </section>

        {showCreateForm && user?.role === "admin" && (
            <div className="fixed inset-0 z-[90] flex items-center justify-center bg-black/40 p-4 backdrop-blur-sm" onClick={() => setShowCreateForm(false)}>
                <section
                    role="dialog"
                    aria-modal="true"
                    aria-labelledby="create-task-title"
                    className="relative max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-2xl border border-neutral-200 bg-white p-5 shadow-2xl dark:border-neutral-800 dark:bg-neutral-900 sm:p-6"
                    onClick={(event) => event.stopPropagation()}
                >
                    <div className="mb-5 flex items-start justify-between gap-4">
                        <div>
                            <h2 id="create-task-title" className="text-lg font-semibold">Create a task</h2>
                            <p className="mt-1 text-sm text-neutral-500 dark:text-neutral-400">Add details and identify the skills required.</p>
                        </div>
                        <button type="button" onClick={() => setShowCreateForm(false)} aria-label="Close create task" className="rounded-lg p-2 text-neutral-500 hover:bg-neutral-100 dark:hover:bg-neutral-800">
                            <X size={18} />
                        </button>
                    </div>
                    <TaskForm onSubmit={handleCreate} creating={creating} />
                </section>
            </div>
        )}

            {showBestCandidate && selectedTask && (
                <BestCandidateModal
                    data={selectedTask}
                    taskId={selectedTask.taskId}
                    onClose={() => setShowBestCandidate(false)}
                    onAssigned={handleAssigned}
                />
            )}

            <TaskHistoryModal
                isOpen={showHistory}
                onClose={() => setShowHistory(false)}
                tasks={tasks}
            />
        </div>
    );
};

export default TasksPage;