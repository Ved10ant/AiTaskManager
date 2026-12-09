import { Clock, Tag, AlertCircle, CheckCircle2, Sparkles, ChevronRight, X } from "lucide-react";
import { useState } from "react";
import { MemberProfileModal } from "../../admin/components/MemberProfileModal";
import { useUserStore } from "../../../store/useUserStore";
import { requestTaskClaim, fetchMembers } from "../../admin/services/adminService";
import toast from "react-hot-toast";
import axiosinstance from "../../../api/axiosInstance";
import { endPoints } from "../../../api/endpoints";
import TaskDetailModal from "./TaskDetailModel";
import EditTaskModal from "./EditTaskModal";
import { updateTaskStatus as updateTaskStatusApi } from "../services/taskService";
import type { TaskViewMode } from "./SearchBar";
import type { TaskMutation, TaskRecord, TaskStatus } from "../types";
import type { AdminMember, MemberProfileData } from "../../admin/types";

const getApiErrorMessage = (error: unknown, fallback: string) => {
    const response = (error as { response?: { data?: { message?: unknown } } } | null)?.response;
    const message = response?.data?.message;
    return typeof message === "string" ? message : fallback;
};

interface TaskListProps {
    tasks: TaskRecord[];
    loading: boolean;
    error: unknown;
    viewMode?: TaskViewMode;
    onRecommend?: (taskId: string) => void;
    onStatusChange?: (taskId: string, status: TaskStatus) => Promise<TaskRecord>;
    onUpdateTask?: (taskId: string, payload: Partial<TaskMutation>) => Promise<TaskRecord>;
    onRefresh?: () => Promise<void> | void;
}

export const TaskList = ({
    tasks,
    loading,
    error,
    viewMode = "list",
    onRecommend,
    onStatusChange,
    onUpdateTask,
    onRefresh,
}: TaskListProps) => {
    const user = useUserStore((state) => state.user);
    const [selectedMember, setSelectedMember] = useState<MemberProfileData | null>(null);
    const [selectedTaskId, setSelectedTaskId] = useState<string | undefined>(undefined);
    const [showProfile, setShowProfile] = useState(false);
    const [allocateTaskId, setAllocateTaskId] = useState<string | undefined>(undefined);
    const [employees, setEmployees] = useState<AdminMember[]>([]);
    const [selectedTask, setSelectedTask] = useState<TaskRecord | null>(null);
    const [isTaskDetailOpen, setIsTaskDetailOpen] = useState(false);
    const [editingTask, setEditingTask] = useState<TaskRecord | null>(null);
    const [isEditOpen, setIsEditOpen] = useState(false);


    if (loading) return <div className="animate-pulse rounded-xl border border-neutral-200 bg-white p-5 text-sm text-neutral-500 dark:border-neutral-800 dark:bg-neutral-900">Loading tasks...</div>;
    if (error) return <div role="alert" className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700 dark:border-red-900 dark:bg-red-950/30 dark:text-red-300">Failed to load tasks.</div>;

    // authController returns `_id`, while TaskList checks `user?.id`!
    const currentUserId = user?._id || user?.id;
    const visibleTasks = user?.role === 'admin'
        ? tasks.filter(t => !t.isDeleted)
        : tasks.filter(t => !t.isDeleted && (!t.assignedTo || t.assignedTo._id === currentUserId));

    if (visibleTasks.length === 0) return <div className="rounded-xl border border-neutral-200 bg-white px-5 py-12 text-center text-sm text-neutral-500 dark:border-neutral-800 dark:bg-neutral-900">No tasks match your current filters.</div>;

    const getPriorityColor = (priority?: string) => {
        switch (priority?.toLowerCase()) {
            case 'high': return 'text-red-700 bg-red-50 border-red-200 dark:text-red-300 dark:bg-red-950/40 dark:border-red-900';
            case 'medium': return 'text-amber-700 bg-amber-50 border-amber-200 dark:text-amber-300 dark:bg-amber-950/40 dark:border-amber-900';
            case 'low': return 'text-neutral-700 bg-neutral-100 border-neutral-200 dark:text-neutral-300 dark:bg-neutral-800 dark:border-neutral-700';
            default: return 'text-neutral-600 bg-neutral-100 border-neutral-200 dark:text-neutral-300 dark:bg-neutral-800 dark:border-neutral-700';
        }
    }

    const handleRequest = async (taskId: string) => {
        try {
            await requestTaskClaim(taskId);
            toast.success("Task request submitted to admin!");
        } catch (error: unknown) {
            toast.error(getApiErrorMessage(error, "Failed to submit request."));
        }
    }

    const handleAllocate = async (taskId: string) => {
        try {
            const data = await fetchMembers();
            setEmployees(data.filter((member) => member.role === "employee"));
            setAllocateTaskId(taskId);
        } catch (error: unknown) {
            toast.error(getApiErrorMessage(error, "Failed to load members"));
        }
    }

    const handleConfirmAllocation = async (candidateId: string) => {
        try {
            await axiosinstance.post(endPoints.assignedTask, {
                taskid: allocateTaskId,
                candidateId
            });
            toast.success("Task Allocated successfully!");
            setAllocateTaskId(undefined);
            if (onRefresh) {
                await onRefresh();
            } else {
                window.location.reload();
            }
        } catch (error: unknown) {
            toast.error(getApiErrorMessage(error, "Failed to allocate task."));
        }
    }

    const handleTaskStatusChange = async (
        taskId: string,
        status: "pending" | "in-progress" | "completed"
    ) => {
        const updatedTask = onStatusChange
            ? await onStatusChange(taskId, status)
            : await updateTaskStatusApi(taskId, status);

        if (updatedTask) {
            setSelectedTask(updatedTask);
        }
        if (!onStatusChange && onRefresh) {
            await onRefresh();
        }
    };

    const activeSelectedTask =
        tasks.find((t) => t._id === selectedTask?._id) || selectedTask;

    const canUpdateSelectedTaskStatus = Boolean(
        activeSelectedTask?.assignedTo &&
            (activeSelectedTask.assignedTo._id === currentUserId ||
                activeSelectedTask.assignedTo.id === currentUserId)
    );

    const boardColumns: { key: "pending" | "in-progress" | "completed"; title: string; badgeClass: string }[] = [
        { key: "pending", title: "Pending", badgeClass: "text-amber-700 bg-amber-50 border-amber-200 dark:text-amber-300 dark:bg-amber-950/40 dark:border-amber-900" },
        { key: "in-progress", title: "In Progress", badgeClass: "text-blue-700 bg-blue-50 border-blue-200 dark:text-blue-300 dark:bg-blue-950/40 dark:border-blue-900" },
        { key: "completed", title: "Completed", badgeClass: "text-green-700 bg-green-50 border-green-200 dark:text-green-300 dark:bg-green-950/40 dark:border-green-900" },
    ];

    return (
        <div className="flex flex-col gap-4 mt-4">
            {viewMode === "board" ? (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    {boardColumns.map((col) => {
                        const colTasks = visibleTasks.filter(
                            (t) => (t.status || "pending").toLowerCase() === col.key
                        );
                        return (
                            <div
                                key={col.key}
                                className="flex min-h-[260px] flex-col gap-3 rounded-xl border border-neutral-200 bg-white p-3 dark:border-neutral-800 dark:bg-neutral-900"
                            >
                                <div className="flex items-center justify-between border-b border-neutral-200 px-1 pb-2 dark:border-neutral-800">
                                    <span className={`rounded-full border px-2.5 py-1 text-xs font-medium ${col.badgeClass}`}>
                                        {col.title}
                                    </span>
                                    <span className="text-xs font-medium text-neutral-500">{colTasks.length}</span>
                                </div>
                                {colTasks.length === 0 ? (
                                    <p className="py-6 text-center text-xs text-neutral-500">No tasks</p>
                                ) : (
                                    colTasks.map((task) => (
                                        <div
                                            key={task._id}
                                            onClick={() => {
                                                setSelectedTask(task);
                                                setIsTaskDetailOpen(true);
                                            }}
                                            className="cursor-pointer space-y-2 rounded-lg border border-neutral-200 bg-neutral-50 p-3.5 transition-colors hover:bg-neutral-100 dark:border-neutral-800 dark:bg-neutral-950 dark:hover:bg-neutral-800"
                                        >
                                            <div className="flex items-start justify-between gap-2">
                                                <h4 className="line-clamp-2 text-sm font-semibold text-neutral-900 dark:text-white">{task.title}</h4>
                                                <span className={`shrink-0 rounded-full border px-2 py-0.5 text-[10px] font-medium ${getPriorityColor(task.priority)}`}>
                                                    {(task.priority || "Normal").toUpperCase()}
                                                </span>
                                            </div>
                                            {task.deadline && (
                                                <p className="flex items-center gap-1 text-[11px] text-neutral-500">
                                                    <Clock size={12} /> Due: {new Date(task.deadline).toLocaleDateString()}
                                                </p>
                                            )}
                                            {task.assignedTo?.name && (
                                                <p className="truncate text-[11px] text-neutral-600 dark:text-neutral-400">
                                                    Assigned: {task.assignedTo.name}
                                                </p>
                                            )}
                                        </div>
                                    ))
                                )}
                            </div>
                        );
                    })}
                </div>
            ) : (
            visibleTasks.map((task) => (
                <div onClick={() => {
                    setSelectedTask(task);
                    setIsTaskDetailOpen(true);
                }} key={task._id} className="flex w-full cursor-pointer flex-col items-start justify-between gap-4 rounded-xl border border-neutral-200 bg-white p-4 transition-colors hover:bg-neutral-50 dark:border-neutral-800 dark:bg-neutral-900 dark:hover:bg-neutral-800/70 md:flex-row md:items-center">
                    <div className="w-full min-w-0 flex-1">
                        <div className="mb-2 flex flex-wrap items-center gap-2 sm:gap-3">
                            <h3 className="min-w-0 break-words text-base font-semibold text-neutral-900 dark:text-white">{task.title}</h3>
                            <span className={`rounded-full border px-2.5 py-1 text-xs font-medium ${getPriorityColor(task.priority)}`}>
                                {(task.priority || 'Normal').toUpperCase()}
                            </span>
                        </div>
                        <p className="mb-3 text-sm text-neutral-600 dark:text-neutral-400">
                            {(task.description || "").substring(0, 100)}
                            {(task.description?.length ?? 0) > 100 ? '...' : ''}
                        </p>

                        <div className="flex flex-wrap gap-2 mb-2">
                            {task.requiredSkills?.map((skill: string, idx: number) => (
                                <span key={idx} className="flex items-center gap-1 rounded-md bg-neutral-100 px-2 py-1 text-xs text-neutral-600 dark:bg-neutral-800 dark:text-neutral-300">
                                    <Tag size={12} /> {skill}
                                </span>
                            ))}
                        </div>
                    </div>

                    <div className="flex flex-col items-start md:items-end gap-2 text-sm min-w-[150px] w-full md:w-auto">
                        <span className="flex items-center gap-1 text-neutral-500">
                            <Clock size={14} className="text-neutral-400" />
                            Due: {task.deadline ? new Date(task.deadline).toLocaleDateString() : "No deadline"}
                        </span>
                        <span className="flex items-center gap-1 text-gray-400">
                            {task.status === 'completed' ? <CheckCircle2 size={14} className="text-green-600" /> : <AlertCircle size={14} className="text-amber-600" />}
                            Status: <span className="font-medium capitalize text-neutral-700 dark:text-neutral-300">{task.status || "pending"}</span>
                            {user?.role === 'admin' && task.status === 'pending' && (
                                <button
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        handleAllocate(task._id);
                                    }}
                                    className="ml-2 rounded-lg border border-neutral-200 px-2.5 py-1 text-xs font-medium text-neutral-700 transition-colors hover:bg-neutral-100 dark:border-neutral-700 dark:text-neutral-200 dark:hover:bg-neutral-800"
                                >
                                    Allocate
                                </button>
                            )}
                        </span>


                        {task.assignedTo ? (
                            <div className="mt-1 flex items-center gap-2 rounded-full border border-neutral-200 bg-neutral-50 px-3 py-1 dark:border-neutral-700 dark:bg-neutral-800">
                                <div className="flex h-5 w-5 items-center justify-center rounded-full bg-neutral-200 text-[10px] font-semibold text-neutral-700 dark:bg-neutral-700 dark:text-neutral-100">
                                    {task.assignedTo.name?.charAt(0)}
                                </div>
                                <span className="max-w-[100px] truncate text-xs font-medium text-neutral-700 dark:text-neutral-300">{task.assignedTo.name}</span>
                                {user?.role === 'admin' && (
                                    <button
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            if (task.assignedTo) setSelectedMember(task.assignedTo);
                                            setSelectedTaskId(task._id);
                                            setShowProfile(true);
                                        }}
                                        className="rounded p-1 text-neutral-500 transition-colors hover:bg-neutral-200 dark:hover:bg-neutral-700"
                                    >
                                        <ChevronRight size={14} />
                                    </button>
                                )}
                            </div>
                        ) : (
                            user?.role === 'employee' && (
                                <div className="flex flex-col items-end gap-2 w-full">
                                    <button
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            handleRequest(task._id);
                                        }}
                                        className="flex items-center justify-center gap-1.5 rounded-lg bg-blue-600 px-3 py-2 text-xs font-medium text-white transition-colors hover:bg-blue-700"
                                    >
                                        <CheckCircle2 size={14} /> Request Claim
                                    </button>

                                    <div className="flex items-center justify-between gap-2 mt-1">
                                        <span className="text-xs text-neutral-500">Unassigned</span>
                                        {onRecommend && (
                                            <button
                                                onClick={(e) => {
                                                    e.stopPropagation();
                                                    onRecommend(task._id);
                                                }}
                                                className="flex items-center gap-1.5 rounded-lg border border-blue-200 bg-blue-50 px-3 py-1.5 text-xs font-medium text-blue-700 transition-colors hover:bg-blue-100 dark:border-blue-900 dark:bg-blue-950/40 dark:text-blue-300 dark:hover:bg-blue-950/70"
                                            >
                                                <Sparkles size={12} /> Recommended
                                            </button>
                                        )}
                                    </div>
                                </div>
                            )
                        )}
                    </div>
                </div>
            ))
            )}

            <MemberProfileModal
                isOpen={showProfile}
                onClose={() => setShowProfile(false)}
                member={selectedMember}
                taskId={selectedTaskId}
            />

            <TaskDetailModal
                isOpen={isTaskDetailOpen}
                onClose={() => setIsTaskDetailOpen(false)}
                task={activeSelectedTask}
                isAdmin={user?.role === "admin"}
                canUpdateStatus={canUpdateSelectedTaskStatus}
                onEdit={(taskToEdit) => {
                    setEditingTask(taskToEdit);
                    setIsEditOpen(true);
                }}
                onReassign={(taskToReassign) => {
                    setIsTaskDetailOpen(false);
                    handleAllocate(taskToReassign._id);
                }}
                onStatusChange={handleTaskStatusChange}
                onTaskDeleted={async () => {
                    setSelectedTask(null);
                    if (onRefresh) {
                        await onRefresh();
                    } else {
                        window.location.reload();
                    }
                }}
            />

            <EditTaskModal
                isOpen={isEditOpen}
                onClose={() => {
                    setIsEditOpen(false);
                    setEditingTask(null);
                }}
                task={editingTask}
                onSave={onUpdateTask}
                onUpdated={async (updatedTask) => {
                    if (updatedTask) {
                        setSelectedTask(updatedTask);
                    }
                    if (!onUpdateTask && onRefresh) {
                        await onRefresh();
                    }
                }}
            />

            {allocateTaskId && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
                    <div
                        onClick={() => setAllocateTaskId(undefined)}
                        className="absolute inset-0 bg-black/40 backdrop-blur-sm"
                    />
                    <div className="relative flex max-h-[80vh] w-full max-w-lg flex-col overflow-hidden rounded-2xl border border-neutral-200 bg-white shadow-2xl dark:border-neutral-700 dark:bg-neutral-900">
                        <div className="flex items-center justify-between border-b border-neutral-200 px-5 py-4 dark:border-neutral-800">
                            <h3 className="text-lg font-semibold">Select employee to allocate</h3>
                            <button
                                onClick={() => setAllocateTaskId(undefined)}
                                aria-label="Close employee allocation"
                                className="rounded-lg p-1.5 text-neutral-500 transition-colors hover:bg-neutral-100 dark:hover:bg-neutral-800"
                            >
                                <X size={18} />
                            </button>
                        </div>

                        <div className="p-4 overflow-y-auto flex flex-col gap-3">
                            {employees.length === 0 ? (
                                <p className="py-6 text-center text-sm text-neutral-500">No employees available.</p>
                            ) : (
                                employees.map((emp) => (
                                    <div
                                        key={emp._id}
                                        className="flex items-center justify-between gap-4 rounded-xl border border-neutral-200 bg-white p-3.5 transition-colors hover:bg-neutral-50 dark:border-neutral-800 dark:bg-neutral-950 dark:hover:bg-neutral-800"
                                    >
                                        <div className="flex items-center gap-3 min-w-0">
                                            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-neutral-200 text-sm font-semibold text-neutral-700 dark:bg-neutral-800 dark:text-neutral-200">
                                                {emp.name?.charAt(0)}
                                            </div>
                                            <div className="min-w-0">
                                                <p className="truncate text-sm font-semibold text-neutral-900 dark:text-white">{emp.name}</p>
                                                <p className="text-xs text-neutral-500">
                                                    Workload: {emp.currentWorkload ?? 0} •{" "}
                                                    <span className="capitalize">{emp.availabilityStatus || "available"}</span>
                                                </p>
                                                {(emp.skills?.length ?? 0) > 0 && (
                                                    <div className="flex flex-wrap gap-1 mt-1.5">
                                                        {emp.skills?.map((skill: string, idx: number) => (
                                                            <span
                                                                key={idx}
                                                                className="rounded bg-neutral-100 px-1.5 py-0.5 text-[10px] text-neutral-600 dark:bg-neutral-800 dark:text-neutral-300"
                                                            >
                                                                {skill}
                                                            </span>
                                                        ))}
                                                    </div>
                                                )}
                                            </div>
                                        </div>

                                        <button
                                            onClick={() => handleConfirmAllocation(emp._id)}
                                            className="shrink-0 rounded-lg bg-blue-600 px-3.5 py-2 text-xs font-medium text-white transition-colors hover:bg-blue-700"
                                        >
                                            Allocate
                                        </button>
                                    </div>
                                ))
                            )}
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};