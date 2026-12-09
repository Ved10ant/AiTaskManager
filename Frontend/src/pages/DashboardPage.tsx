
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
    BarChart3,
    CheckCircle,
    Clock3,
    ListTodo,
    Plus,
} from "lucide-react";

import { useUserStore } from "../store/useUserStore";
import { useTasks } from "../features/tasks/hooks/useTasks";
import { AdminRequests } from "../features/admin/components/AdminRequests";
import { TaskList } from "../features/tasks/components/TaskList";
import { fetchMembers } from "../features/admin/services/adminService";

const DashboardPage = () => {
    const user = useUserStore((state) => state.user);

    const {
        tasks,
        loading,
        error,
        loadData,
        updateTask,
        updateTaskStatus,
    } = useTasks();

    const [employeeCount, setEmployeeCount] = useState<number | null>(null);
    const [employeeCountError, setEmployeeCountError] = useState(false);

    // Fetch employee count for admin
    useEffect(() => {
        if (user?.role !== "admin") return;

        let cancelled = false;

        fetchMembers()
            .then((members) => {
                if (!cancelled) {
                    setEmployeeCount(
                        members.filter(
                            (member) => member.role === "employee"
                        ).length
                    );
                }
            })
            .catch((fetchError: unknown) => {
                console.error("Failed to load employee count", fetchError);

                if (!cancelled) {
                    setEmployeeCountError(true);
                }
            });

        return () => {
            cancelled = true;
        };
    }, [user?.role]);

    // Dashboard statistics
    const completedTasks = tasks.filter(
        (task) => task.status === "completed"
    ).length;

    const openTasks = tasks.filter(
        (task) => task.status !== "completed"
    ).length;

    const completionRate = tasks.length
        ? Math.round((completedTasks / tasks.length) * 100)
        : 0;

    const stats = [
        ...(user?.role === "admin"
            ? [
                {
                    label: "Team members",
                    value:
                        employeeCount ??
                        (employeeCountError ? "Unavailable" : "—"),
                    detail: "Active employee accounts",
                    icon: BarChart3,
                },
            ]
            : []),

        {
            label: "Total tasks",
            value: loading ? "—" : tasks.length,
            detail: "Across your workspace",
            icon: ListTodo,
        },
        {
            label: "Open tasks",
            value: loading ? "—" : openTasks,
            detail: "Still in progress",
            icon: Clock3,
        },
        {
            label: "Completed",
            value: loading ? "—" : completedTasks,
            detail: `${completionRate}% of all tasks`,
            icon: CheckCircle,
        },
    ];

    return (
        <div className="w-full min-w-0 space-y-5 sm:space-y-7">

            {/* Dashboard Header */}
            <header className="flex min-w-0 flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">

                <div className="min-w-0">
                    <p className="text-sm font-medium text-neutral-500">
                        Workspace overview
                    </p>

                    <h1 className="mt-1 break-words text-2xl font-semibold tracking-tight text-neutral-900 dark:text-white sm:text-3xl">
                        Welcome back, {user?.name?.split(" ")[0] || "there"}
                    </h1>

                    <p className="mt-2 text-sm text-neutral-500 dark:text-neutral-400">
                        A quick view of your tasks and team activity.
                    </p>
                </div>

                <Link
                    to="/tasks"
                    className="inline-flex w-full shrink-0 items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-blue-700 focus-visible:outline-offset-2 sm:w-auto"
                >
                    {user?.role === "admin" ? (
                        <Plus size={16} />
                    ) : (
                        <ListTodo size={16} />
                    )}

                    {user?.role === "admin"
                        ? "Create a task"
                        : "View my tasks"}
                </Link>

            </header>

            {/* Dashboard Statistics */}
            <section
                aria-label="Workspace statistics"
                className="grid min-w-0 grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4 xl:grid-cols-4"
            >
                {stats.map(({ label, value, detail, icon: Icon }) => (
                    <article
                        key={label}
                        className="min-w-0 rounded-xl border border-neutral-200 bg-white p-4 shadow-sm dark:border-neutral-800 dark:bg-neutral-900 sm:p-5"
                    >
                        <div className="flex items-start justify-between gap-3">

                            <div className="min-w-0">
                                <p className="text-sm text-neutral-500 dark:text-neutral-400">
                                    {label}
                                </p>

                                <p className="mt-2 break-words text-2xl font-semibold tracking-tight text-neutral-900 dark:text-white sm:text-3xl">
                                    {value}
                                </p>
                            </div>

                            <span className="shrink-0 rounded-lg bg-neutral-100 p-2.5 text-neutral-600 dark:bg-neutral-800 dark:text-neutral-300">
                                <Icon size={18} aria-hidden="true" />
                            </span>

                        </div>

                        <p className="mt-3 text-xs text-neutral-500 dark:text-neutral-400">
                            {detail}
                        </p>
                    </article>
                ))}
            </section>

            {/* Admin Dashboard */}
            {user?.role === "admin" ? (

                <div className="grid min-w-0  grid-cols-1 items-start gap-5 xl:grid-cols-[minmax(0,1.4fr)_minmax(0,0.9fr)]">

                    {/* Recent Tasks */}
                    <section className="max-h-[600px] min-w-0 overflow-y-auto rounded-xl border border-neutral-200 bg-white p-4 shadow-sm dark:border-neutral-800 dark:bg-neutral-900 sm:p-5 xl:h-[600px]">

                        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">

                            <div className="min-w-0">
                                <h2 className="text-base font-semibold">
                                    Recent tasks
                                </h2>

                                <p className="mt-1 text-sm text-neutral-500 dark:text-neutral-400">
                                    Review and manage current work.
                                </p>
                            </div>

                            <Link
                                to="/tasks"
                                className="shrink-0 text-sm font-medium text-blue-600 hover:text-blue-700 dark:text-blue-400"
                            >
                                View all
                            </Link>

                        </div>

                        <div className="min-w-0 max-w-full">
                            <TaskList
                                tasks={tasks.slice(0, 5)}
                                loading={loading}
                                error={error}
                                onStatusChange={updateTaskStatus}
                                onUpdateTask={updateTask}
                                onRefresh={loadData}
                            />
                        </div>

                    </section>

                    {/* Requests */}
                    <div className="grid min-w-0 grid-cols-1 gap-5">
                        <div className="max-h-[600px] min-w-0 overflow-y-auto xl:h-[600px]"><AdminRequests /></div>
                    </div>

                </div>

            ) : (

                /* Employee Dashboard */
                <section className="max-h-[600px] min-w-0 overflow-y-auto rounded-xl border border-neutral-200 bg-white p-4 shadow-sm dark:border-neutral-800 dark:bg-neutral-900 sm:p-5 xl:h-[600px]">

                    <div className="mb-4">
                        <h2 className="text-base font-semibold">
                            Your tasks
                        </h2>

                        <p className="mt-1 text-sm text-neutral-500 dark:text-neutral-400">
                            Keep track of work assigned to you.
                        </p>
                    </div>

                    <div className="min-w-0 max-w-full">
                        <TaskList
                            tasks={tasks}
                            loading={loading}
                            error={error}
                            onStatusChange={updateTaskStatus}
                            onUpdateTask={updateTask}
                            onRefresh={loadData}
                        />
                    </div>

                </section>

            )}

        </div>
    );
};

export default DashboardPage;
