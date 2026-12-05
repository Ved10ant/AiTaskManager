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


    if (loading) return <div className="text-gray-400 p-4 border border-white/10 bg-white/5 rounded-2xl animate-pulse">Loading tasks...</div>;
    if (error) return <div className="text-red-400 p-4 border border-red-500/30 bg-red-500/10 rounded-2xl">Failed to load tasks.</div>;

    // authController returns `_id`, while TaskList checks `user?.id`!
    const currentUserId = user?._id || user?.id;
    const visibleTasks = user?.role === 'admin'
        ? tasks.filter(t => !t.isDeleted)
        : tasks.filter(t => !t.isDeleted && (!t.assignedTo || t.assignedTo._id === currentUserId));

    if (visibleTasks.length === 0) return <div className="text-gray-400 p-4 border border-white/10 bg-white/5 rounded-2xl text-center">No tasks available matching your criteria.</div>;

    const getPriorityColor = (priority?: string) => {
        switch (priority?.toLowerCase()) {
            case 'high': return 'text-red-400 bg-red-400/10 border-red-400/20';
            case 'medium': return 'text-amber-400 bg-amber-400/10 border-amber-400/20';
            case 'low': return 'text-emerald-400 bg-emerald-400/10 border-emerald-400/20';
            default: return 'text-gray-400 bg-gray-400/10 border-gray-400/20';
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
        { key: "pending", title: "Pending", badgeClass: "text-amber-400 bg-amber-500/10 border-amber-500/20" },
        { key: "in-progress", title: "In Progress", badgeClass: "text-blue-400 bg-blue-500/10 border-blue-500/20" },
        { key: "completed", title: "Completed", badgeClass: "text-emerald-400 bg-emerald-500/10 border-emerald-500/20" },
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
                                className="bg-white/5 border border-white/10 rounded-2xl p-3 flex flex-col gap-3 min-h-[260px]"
                            >
                                <div className="flex items-center justify-between px-1 pb-2 border-b border-white/10">
                                    <span className={`px-2.5 py-0.5 text-xs font-bold rounded-full border ${col.badgeClass}`}>
                                        {col.title}
                                    </span>
                                    <span className="text-xs text-gray-400 font-semibold">{colTasks.length}</span>
                                </div>
                                {colTasks.length === 0 ? (
                                    <p className="text-xs text-gray-500 italic text-center py-6">No tasks</p>
                                ) : (
                                    colTasks.map((task) => (
                                        <div
                                            key={task._id}
                                            onClick={() => {
                                                setSelectedTask(task);
                                                setIsTaskDetailOpen(true);
                                            }}
                                            className="p-3.5 rounded-xl bg-black/30 border border-white/10 hover:bg-white/10 transition-colors cursor-pointer space-y-2"
                                        >
                                            <div className="flex items-start justify-between gap-2">
                                                <h4 className="font-semibold text-sm text-white line-clamp-2">{task.title}</h4>
                                                <span className={`px-2 py-0.5 text-[10px] font-semibold rounded-full border shrink-0 ${getPriorityColor(task.priority)}`}>
                                                    {(task.priority || "Normal").toUpperCase()}
                                                </span>
                                            </div>
                                            {task.deadline && (
                                                <p className="text-[11px] text-gray-400 flex items-center gap-1">
                                                    <Clock size={12} /> Due: {new Date(task.deadline).toLocaleDateString()}
                                                </p>
                                            )}
                                            {task.assignedTo?.name && (
                                                <p className="text-[11px] text-cyan-300 truncate">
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
                }} key={task._id} className="p-5 border w-500 transition-colors rounded-2xl flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-white/5 border-white/10 hover:bg-white/10 w-full cursor-pointer">
                    <div className="flex-1 w-full">
                        <div className="flex items-center gap-3 mb-2">
                            <h3 className={`font-bold text-lg ${user?.role === 'admin' ? 'text-white' : 'text-gray-400'}`}>{task.title}</h3>
                            <span className={`px-2.5 py-0.5 text-xs font-semibold rounded-full border ${getPriorityColor(task.priority)}`}>
                                {(task.priority || 'Normal').toUpperCase()}
                            </span>
                        </div>
                        <p className="text-sm mb-3 text-gray-400">
                            {(task.description || "").substring(0, 100)}
                            {(task.description?.length ?? 0) > 100 ? '...' : ''}
                        </p>

                        <div className="flex flex-wrap gap-2 mb-2">
                            {task.requiredSkills?.map((skill: string, idx: number) => (
                                <span key={idx} className="flex items-center gap-1 text-xs text-cyan-300 bg-cyan-900/30 px-2 py-1 rounded-md">
                                    <Tag size={12} /> {skill}
                                </span>
                            ))}
                        </div>
                    </div>

                    <div className="flex flex-col items-start md:items-end gap-2 text-sm min-w-[150px] w-full md:w-auto">
                        <span className="flex items-center gap-1 text-gray-400">
                            <Clock size={14} className={user?.role === 'admin' ? 'text-gray-400' : 'text-purple-400'} />
                            Due: {task.deadline ? new Date(task.deadline).toLocaleDateString() : "No deadline"}
                        </span>
                        <span className="flex items-center gap-1 text-gray-400">
                            {task.status === 'completed' ? <CheckCircle2 size={14} className="text-emerald-400" /> : <AlertCircle size={14} className="text-amber-400" />}
                            Status: <span className="capitalize font-medium">{task.status || "pending"}</span>
                            {user?.role === 'admin' && task.status === 'pending' && (
                                <button
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        handleAllocate(task._id);
                                    }}
                                    className="ml-2 px-2.5 py-0.5 text-xs font-semibold rounded-lg bg-purple-600/20 hover:bg-purple-600/40 text-purple-300 border border-purple-500/30 transition-colors"
                                >
                                    Allocate
                                </button>
                            )}
                        </span>


                        {task.assignedTo ? (
                            <div className="mt-1 flex items-center gap-2 px-3 py-1 rounded-full border bg-white/10 border-white/10">
                                <div className="w-5 h-5 rounded-full bg-gradient-to-r from-cyan-500 to-purple-500 flex items-center justify-center text-white text-[10px] font-bold">
                                    {task.assignedTo.name?.charAt(0)}
                                </div>
                                <span className="font-medium text-xs truncate max-w-[100px] text-gray-300">{task.assignedTo.name}</span>
                                {user?.role === 'admin' && (
                                    <button
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            if (task.assignedTo) setSelectedMember(task.assignedTo);
                                            setSelectedTaskId(task._id);
                                            setShowProfile(true);
                                        }}
                                        className="p-1 rounded transition-colors text-gray-400 hover:bg-gray-400/20"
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
                                        className="text-xs flex items-center justify-center gap-1.5 bg-indigo-600 hover:bg-indigo-500 text-white px-3 py-2 rounded-lg transition-colors border border-indigo-500/50 shadow-lg shadow-indigo-500/20 font-bold"
                                    >
                                        <CheckCircle2 size={14} /> Request Claim
                                    </button>

                                    <div className="flex items-center justify-between gap-2 mt-1">
                                        <span className="text-xs text-gray-500 italic">Unassigned</span>
                                        {onRecommend && (
                                            <button
                                                onClick={(e) => {
                                                    e.stopPropagation();
                                                    onRecommend(task._id);
                                                }}
                                                className="text-[10px] flex items-center gap-1.5 bg-cyan-600/20 hover:bg-cyan-600/40 text-cyan-400 px-3 py-1.5 rounded-lg transition-all border border-cyan-500/30 font-bold uppercase tracking-wider"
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
                        className="absolute inset-0 bg-black/80 backdrop-blur-sm"
                    />
                    <div className="relative w-full max-w-lg bg-gray-950 border border-white/10 rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[80vh]">
                        <div className="flex items-center justify-between px-6 py-4 border-b border-white/10">
                            <h3 className="text-lg font-bold text-white">Select Employee to Allocate</h3>
                            <button
                                onClick={() => setAllocateTaskId(undefined)}
                                className="p-1.5 rounded-lg text-gray-400 hover:text-white hover:bg-white/10 transition-colors"
                            >
                                <X size={18} />
                            </button>
                        </div>

                        <div className="p-4 overflow-y-auto flex flex-col gap-3">
                            {employees.length === 0 ? (
                                <p className="text-sm text-gray-400 text-center py-6">No employees available.</p>
                            ) : (
                                employees.map((emp) => (
                                    <div
                                        key={emp._id}
                                        className="flex items-center justify-between gap-4 p-3.5 rounded-2xl bg-white/5 border border-white/10 hover:bg-white/10 transition-colors"
                                    >
                                        <div className="flex items-center gap-3 min-w-0">
                                            <div className="w-9 h-9 rounded-full bg-gradient-to-r from-cyan-500 to-purple-500 flex items-center justify-center text-white text-sm font-bold shrink-0">
                                                {emp.name?.charAt(0)}
                                            </div>
                                            <div className="min-w-0">
                                                <p className="text-sm font-semibold text-white truncate">{emp.name}</p>
                                                <p className="text-xs text-gray-400">
                                                    Workload: {emp.currentWorkload ?? 0} •{" "}
                                                    <span className="capitalize">{emp.availabilityStatus || "available"}</span>
                                                </p>
                                                {(emp.skills?.length ?? 0) > 0 && (
                                                    <div className="flex flex-wrap gap-1 mt-1.5">
                                                        {emp.skills?.map((skill: string, idx: number) => (
                                                            <span
                                                                key={idx}
                                                                className="text-[10px] text-cyan-300 bg-cyan-900/30 px-1.5 py-0.5 rounded"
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
                                            className="shrink-0 px-3.5 py-1.5 rounded-xl text-xs font-bold bg-gradient-to-r from-cyan-500 to-purple-600 text-white hover:opacity-90 transition-opacity"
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