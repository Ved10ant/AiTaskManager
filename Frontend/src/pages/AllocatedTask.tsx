import { useEffect, useState } from 'react';
import { fetchTasks } from '../features/tasks/services/taskService';
import { Users, Briefcase, CheckSquare } from 'lucide-react';
import toast from 'react-hot-toast';
import { motion } from 'framer-motion';
import type { AssignedEmployee, TaskRecord } from '../features/tasks/types';

const AllocatedTask = () => {
    const [tasks, setTasks] = useState<TaskRecord[]>([]);
    const [loading, setLoading] = useState(true);

    const loadData = () => {
        fetchTasks()
            .then(data => {
                setTasks(data);
            })
            .catch(err => {
                console.error("Failed to fetch allocated tasks", err);
                toast.error("Failed to load allocation data");
            })
            .finally(() => setLoading(false));
    };

    useEffect(() => {
        loadData();
    }, []);

    if (loading) {
        return (
            <div className="flex min-h-64 items-center justify-center">
                <div className="h-8 w-8 animate-spin rounded-full border-2 border-neutral-300 border-t-blue-600 dark:border-neutral-700 dark:border-t-blue-400" />
            </div>
        );
    }

    // Filter out unassigned tasks
    const allocatedTasks = tasks.filter(
        (task): task is TaskRecord & { assignedTo: AssignedEmployee } => Boolean(task.assignedTo)
    );

    // Group tasks by user
    const usersWithTasks = allocatedTasks.reduce<Record<string, {
        user: AssignedEmployee;
        tasks: (TaskRecord & { assignedTo: AssignedEmployee })[];
    }>>((acc, task) => {
        const userId = task.assignedTo._id;
        if (!acc[userId]) {
            acc[userId] = {
                user: task.assignedTo,
                tasks: []
            };
        }
        acc[userId].tasks.push(task);
        return acc;
    }, {});

    const userArray = Object.values(usersWithTasks);

    return (
        <div className="space-y-6">

                {/* Header Section */}
                <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
                    <div>
                        <h1 className="text-2xl font-semibold tracking-tight text-neutral-900 dark:text-white sm:text-3xl">Allocation overview</h1>
                        <p className="mt-2 text-sm text-neutral-500 dark:text-neutral-400">See current task assignments by team member.</p>
                    </div>
                    <div className="flex flex-wrap gap-2">
                        <div className="inline-flex items-center gap-2 rounded-lg border border-neutral-200 bg-white px-3 py-2 text-sm text-neutral-600 dark:border-neutral-800 dark:bg-neutral-900 dark:text-neutral-300">
                            <Briefcase className="h-4 w-4 text-neutral-500" />
                            {userArray.length} employees
                        </div>
                        <div className="inline-flex items-center gap-2 rounded-lg border border-neutral-200 bg-white px-3 py-2 text-sm text-neutral-600 dark:border-neutral-800 dark:bg-neutral-900 dark:text-neutral-300">
                            <CheckSquare className="h-4 w-4 text-neutral-500" />
                            {allocatedTasks.length} tasks
                        </div>
                    </div>
                </div>

                {/* Users List Grid */}
                {userArray.length === 0 ? (
                    <div className="rounded-xl border border-neutral-200 bg-white px-6 py-16 text-center shadow-sm dark:border-neutral-800 dark:bg-neutral-900">
                        <Users className="mx-auto mb-4 h-10 w-10 text-neutral-300 dark:text-neutral-700" />
                        <p className="text-sm text-neutral-500">No team members currently have assigned tasks.</p>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
                        {userArray.map((record, index) => (
                            <motion.div
                                initial={{ opacity: 0, y: 15 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: index * 0.05 }}
                                key={record.user._id}
                                className="flex flex-col overflow-hidden rounded-xl border border-neutral-200 bg-white shadow-sm dark:border-neutral-800 dark:bg-neutral-900"
                            >
                                {/* User Header */}
                                <div className="border-b border-neutral-200 p-5 dark:border-neutral-800">
                                    <div className="flex items-start justify-between gap-3">
                                        <div className="flex min-w-0 items-center gap-3 sm:gap-4">
                                            <div className="flex h-11 w-11 items-center justify-center rounded-full bg-neutral-200 text-base font-semibold text-neutral-700 dark:bg-neutral-800 dark:text-neutral-200">
                                                {record.user.name.charAt(0).toUpperCase()}
                                            </div>
                                            <div className="min-w-0">
                                                <h3 className="break-words text-base font-semibold text-neutral-900 dark:text-white">{record.user.name}</h3>
                                                <p className="break-all text-sm text-neutral-500">{record.user.email}</p>
                                            </div>
                                        </div>
                                        <div className="flex flex-col items-center rounded-lg border border-neutral-200 bg-neutral-50 px-3 py-1.5 dark:border-neutral-700 dark:bg-neutral-950">
                                            <span className="text-xs font-medium text-neutral-500">Active tasks</span>
                                            <span className="text-lg font-semibold">{record.tasks.filter((t) => t.status !== 'completed').length}</span>
                                        </div>
                                    </div>
                                    {record.user.skills && record.user.skills.length > 0 && (
                                        <div className="mt-4 flex flex-wrap gap-2">
                                            {record.user.skills.map((skill: string, i: number) => (
                                                <span key={i} className="rounded-md bg-neutral-100 px-2 py-1 text-xs font-medium text-neutral-600 dark:bg-neutral-800 dark:text-neutral-300">
                                                    {skill}
                                                </span>
                                            ))}
                                        </div>
                                    )}
                                </div>

                                {/* User Tasks */}
                                <div className="flex-1 p-4">
                                    <h4 className="mb-3 flex items-center gap-2 px-1 text-sm font-semibold text-neutral-700 dark:text-neutral-300">
                                        <CheckSquare className="h-4 w-4 text-neutral-400" />
                                        Assigned Tasks
                                    </h4>
                                    <div className="space-y-3">
                                        {record.tasks.map((task) => (
                                            <div key={task._id} className="rounded-lg border border-neutral-200 bg-neutral-50 p-3 transition-colors hover:bg-neutral-100 dark:border-neutral-800 dark:bg-neutral-950 dark:hover:bg-neutral-800">
                                                <div className="flex justify-between items-start mb-1">
                                                    <h5 className="truncate pr-2 text-sm font-medium text-neutral-900 dark:text-white" title={task.title}>
                                                        {task.title}
                                                    </h5>
                                                    <span className={`whitespace-nowrap rounded-full px-2 py-0.5 text-[10px] font-medium uppercase ${
                                                        task.status === 'completed' ? 'bg-green-50 text-green-700 dark:bg-green-950/40 dark:text-green-300' :
                                                        task.status === 'in-progress' ? 'bg-blue-50 text-blue-700 dark:bg-blue-950/40 dark:text-blue-300' :
                                                            'bg-amber-50 text-amber-700 dark:bg-amber-950/40 dark:text-amber-300'
                                                    }`}>
                                                        {(task.status || "pending").replace('-', ' ')}
                                                    </span>
                                                </div>
                                                {task.priority && (
                                                    <div className="mt-2 flex gap-2">
                                                        <span className={`rounded-md border px-2 py-0.5 text-xs ${task.priority === 'High' ? 'border-red-200 bg-red-50 text-red-700 dark:border-red-900 dark:bg-red-950/40 dark:text-red-300' :
                                                            task.priority === 'Medium' ? 'border-amber-200 bg-amber-50 text-amber-700 dark:border-amber-900 dark:bg-amber-950/40 dark:text-amber-300' :
                                                                'border-neutral-200 bg-neutral-100 text-neutral-600 dark:border-neutral-700 dark:bg-neutral-800 dark:text-neutral-300'
                                                            }`}>
                                                            {task.priority || 'Normal'} Priority
                                                        </span>
                                                    </div>
                                                )}
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            </motion.div>
                        ))}
                    </div>
                )}
            </div>
    );
};

export default AllocatedTask;