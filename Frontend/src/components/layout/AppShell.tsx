import { useEffect, useState } from "react";
import { Link, NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";
import {
    Bell,
    BriefcaseBusiness,
    CheckSquare,
    ChevronDown,
    LayoutDashboard,
    LogOut,
    Menu,
    Moon,
    Pin,
    PinOff,
    Settings,
    Sun,
    Trash2,
    X,
    ClipboardList,
    Users,
} from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import { useUserStore } from "../../store/useUserStore";
import { useThemeStore } from "../../store/useThemeStore";
import { useSocket } from "../../context/SocketContext";

type NavItem = {
    label: string;
    path: string;
    icon: typeof LayoutDashboard;
};

const PINNED_STORAGE_KEY = "taskmanager.sidebar.pinned";

const routeTitles: Record<string, string> = {
    "/dashboard": "Dashboard",
    "/tasks": "Tasks",
    "/members": "Members",
    "/allocate": "Allocation",
    "/requests": "Requests",
    "/settings": "Settings",
};

const readPinnedPreference = () => {
    try {
        return localStorage.getItem(PINNED_STORAGE_KEY) === "true";
    } catch {
        return false;
    }
};

export default function AppShell() {
    const { user, logout } = useUserStore();
    const { theme, toggleTheme } = useThemeStore();
    const { notifications, unreadCount, clearNotifications } = useSocket();
    const navigate = useNavigate();
    const { pathname } = useLocation();

    const [pinned, setPinned] = useState(readPinnedPreference);
    const [hovered, setHovered] = useState(false);
    const [mobileOpen, setMobileOpen] = useState(false);
    const [notificationsOpen, setNotificationsOpen] = useState(false);
    const [profileOpen, setProfileOpen] = useState(false);

    useEffect(() => {
        try {
            localStorage.setItem(PINNED_STORAGE_KEY, String(pinned));
        } catch {
            // The sidebar remains usable when storage is unavailable.
        }
    }, [pinned]);

    const navItems: NavItem[] = user?.role === "admin"
        ? [
            { label: "Dashboard", path: "/dashboard", icon: LayoutDashboard },
            { label: "Tasks", path: "/tasks", icon: CheckSquare },
            { label: "Members", path: "/members", icon: Users },
            { label: "Allocation", path: "/allocate", icon: BriefcaseBusiness },
            { label: "Requests", path: "/requests", icon: ClipboardList },
        ]
        : [
            { label: "Dashboard", path: "/dashboard", icon: LayoutDashboard },
            { label: "My tasks", path: "/tasks", icon: CheckSquare },
        ];

    const visibleNotifications = [...notifications].sort(
        (first, second) => new Date(second.timestamp).getTime() - new Date(first.timestamp).getTime()
    );

    const initials = (user?.name || "User")
        .split(/\s+/)
        .map((part) => part[0])
        .join("")
        .slice(0, 2)
        .toUpperCase();
    const expanded = pinned || hovered;
    const pageTitle = routeTitles[pathname] || "Task Manager";

    const handleLogout = () => {
        logout();
        navigate("/login");
    };

    const renderNavigation = (isExpanded: boolean, closeOnNavigate = false) => (
        <>
            <div className={`px-3 pb-2 pt-5 text-[11px] font-semibold uppercase tracking-wide text-neutral-400 ${isExpanded ? "block" : "sr-only"}`}>
                Workspace
            </div>
            <nav aria-label="Primary navigation" className="space-y-1 px-2">
                {navItems.map(({ label, path, icon: Icon }) => (
                    <NavLink
                        key={path}
                        to={path}
                        end
                        title={isExpanded ? undefined : label}
                        aria-label={label}
                        onClick={closeOnNavigate ? () => setMobileOpen(false) : undefined}
                        className={({ isActive }) =>
                            `group flex h-10 items-center rounded-lg text-sm font-medium transition-colors ${
                                isExpanded ? "gap-3 px-3" : "justify-center px-0"
                            } ${
                                isActive
                                    ? "bg-neutral-100 text-neutral-950 dark:bg-neutral-800 dark:text-white"
                                    : "text-neutral-600 hover:bg-neutral-100 hover:text-neutral-950 dark:text-neutral-400 dark:hover:bg-neutral-800 dark:hover:text-white"
                            }`
                        }
                    >
                        <Icon size={18} aria-hidden="true" />
                        {isExpanded && <span>{label}</span>}
                    </NavLink>
                ))}
            </nav>
            <div className="mt-auto space-y-1 px-2 pb-3">
                <NavLink
                    to="/settings"
                    title={isExpanded ? undefined : "Settings"}
                    aria-label="Settings"
                    onClick={closeOnNavigate ? () => setMobileOpen(false) : undefined}
                    className={({ isActive }) =>
                        `flex h-10 items-center rounded-lg text-sm font-medium transition-colors ${
                            isExpanded ? "gap-3 px-3" : "justify-center px-0"
                        } ${
                            isActive
                                ? "bg-neutral-100 text-neutral-950 dark:bg-neutral-800 dark:text-white"
                                : "text-neutral-600 hover:bg-neutral-100 dark:text-neutral-400 dark:hover:bg-neutral-800"
                        }`
                    }
                >
                    <Settings size={18} aria-hidden="true" />
                    {isExpanded && <span>Settings</span>}
                </NavLink>
                <button
                    type="button"
                    onClick={handleLogout}
                    title={isExpanded ? undefined : "Sign out"}
                    aria-label="Sign out"
                    className={`flex h-10 w-full items-center rounded-lg text-sm font-medium text-neutral-600 transition-colors hover:bg-red-50 hover:text-red-700 dark:text-neutral-400 dark:hover:bg-red-950/40 dark:hover:text-red-300 ${
                        isExpanded ? "gap-3 px-3" : "justify-center px-0"
                    }`}
                >
                    <LogOut size={18} aria-hidden="true" />
                    {isExpanded && <span>Sign out</span>}
                </button>
            </div>
        </>
    );

    return (
        <div className="min-h-screen bg-neutral-50 text-neutral-900 transition-colors dark:bg-neutral-950 dark:text-neutral-100">
            <aside
                onMouseEnter={() => setHovered(true)}
                onMouseLeave={() => setHovered(false)}
                className={`fixed inset-y-0 left-0 z-50 hidden flex-col border-r border-neutral-200 bg-white transition-[width,box-shadow] duration-200 dark:border-neutral-800 dark:bg-neutral-950 md:flex ${
                    expanded ? "w-60 shadow-xl shadow-neutral-900/10 dark:shadow-black/30" : "w-16"
                }`}
            >
                <div className={`flex h-16 items-center border-b border-neutral-200 dark:border-neutral-800 ${expanded ? "justify-between px-3" : "justify-center"}`}>
                    <Link to="/dashboard" aria-label="Task Manager home" className="flex items-center gap-2.5 overflow-hidden">
                        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-blue-600 text-sm font-bold text-white">T</span>
                        {expanded && <span className="whitespace-nowrap text-sm font-semibold tracking-tight">Task Manager</span>}
                    </Link>
                    {expanded && (
                        <button
                            type="button"
                            onClick={() => setPinned((value) => !value)}
                            aria-label={pinned ? "Unpin sidebar" : "Pin sidebar"}
                            aria-pressed={pinned}
                            title={pinned ? "Unpin sidebar" : "Pin sidebar"}
                            className="rounded-md p-2 text-neutral-500 hover:bg-neutral-100 hover:text-neutral-900 dark:hover:bg-neutral-800 dark:hover:text-white"
                        >
                            {pinned ? <PinOff size={16} /> : <Pin size={16} />}
                        </button>
                    )}
                </div>
                {renderNavigation(expanded)}
            </aside>

            <AnimatePresence>
                {mobileOpen && (
                    <>
                        <motion.button
                            type="button"
                            aria-label="Close navigation"
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            onClick={() => setMobileOpen(false)}
                            className="fixed inset-0 z-50 bg-black/40 md:hidden"
                        />
                        <motion.aside
                            initial={{ x: "-100%" }}
                            animate={{ x: 0 }}
                            exit={{ x: "-100%" }}
                            transition={{ duration: 0.18 }}
                            className="fixed inset-y-0 left-0 z-[60] flex w-64 flex-col border-r border-neutral-200 bg-white shadow-xl dark:border-neutral-800 dark:bg-neutral-950 md:hidden"
                        >
                            <div className="flex h-16 items-center justify-between border-b border-neutral-200 px-3 dark:border-neutral-800">
                                <Link to="/dashboard" className="flex items-center gap-2.5" onClick={() => setMobileOpen(false)}>
                                    <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-600 text-sm font-bold text-white">T</span>
                                    <span className="text-sm font-semibold">Task Manager</span>
                                </Link>
                                <button type="button" aria-label="Close navigation" onClick={() => setMobileOpen(false)} className="rounded-md p-2 text-neutral-500 hover:bg-neutral-100 dark:hover:bg-neutral-800">
                                    <X size={18} />
                                </button>
                            </div>
                            {renderNavigation(true, true)}
                        </motion.aside>
                    </>
                )}
            </AnimatePresence>

            <header className="fixed inset-x-0 top-0 z-40 flex h-16 items-center justify-between border-b border-neutral-200 bg-white/95 px-4 backdrop-blur md:left-16 md:px-6 dark:border-neutral-800 dark:bg-neutral-950/95">
                <div className="flex min-w-0 items-center gap-3">
                    <button
                        type="button"
                        onClick={() => setPinned((value) => !value)}
                        aria-label={pinned ? "Unpin sidebar" : "Pin sidebar open"}
                        aria-pressed={pinned}
                        title={pinned ? "Unpin sidebar" : "Pin sidebar open"}
                        className="hidden rounded-lg p-2 text-neutral-600 hover:bg-neutral-100 dark:text-neutral-300 dark:hover:bg-neutral-800 md:inline-flex"
                    >
                        <Menu size={18} />
                    </button>
                    <button
                        type="button"
                        onClick={() => setMobileOpen(true)}
                        aria-label="Open navigation"
                        className="rounded-lg p-2 text-neutral-600 hover:bg-neutral-100 dark:text-neutral-300 dark:hover:bg-neutral-800 md:hidden"
                    >
                        <Menu size={19} />
                    </button>
                    <div className="min-w-0">
                        <p className="truncate text-sm font-semibold">{pageTitle}</p>
                        <p className="hidden text-xs text-neutral-500 sm:block">Workspace / {pageTitle}</p>
                    </div>
                </div>

                <div className="flex items-center gap-1 sm:gap-2">
                    <div className="relative">
                        <button
                            type="button"
                            onClick={() => {
                                setNotificationsOpen((open) => !open);
                                setProfileOpen(false);
                            }}
                            aria-label={`Notifications${unreadCount ? `, ${unreadCount} unread` : ""}`}
                            aria-expanded={notificationsOpen}
                            className="relative rounded-lg p-2 text-neutral-600 hover:bg-neutral-100 dark:text-neutral-300 dark:hover:bg-neutral-800"
                        >
                            <Bell size={18} />
                            {unreadCount > 0 && <span className="absolute right-1 top-1 h-2 w-2 rounded-full bg-blue-600 ring-2 ring-white dark:ring-neutral-950" />}
                        </button>
                        <AnimatePresence>
                            {notificationsOpen && (
                                <motion.div
                                    initial={{ opacity: 0, y: 6 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    exit={{ opacity: 0, y: 6 }}
                                    className="absolute right-0 mt-2 w-[min(22rem,calc(100vw-2rem))] overflow-hidden rounded-xl border border-neutral-200 bg-white shadow-xl dark:border-neutral-800 dark:bg-neutral-900"
                                >
                                    <div className="flex items-center justify-between border-b border-neutral-200 px-4 py-3 dark:border-neutral-800">
                                        <h2 className="text-sm font-semibold">Notifications</h2>
                                        <button type="button" onClick={clearNotifications} aria-label="Clear notifications" className="rounded-md p-1.5 text-neutral-500 hover:bg-neutral-100 hover:text-red-600 dark:hover:bg-neutral-800">
                                            <Trash2 size={15} />
                                        </button>
                                    </div>
                                    <div className="max-h-80 overflow-y-auto">
                                        {visibleNotifications.length ? visibleNotifications.map((notification) => (
                                            <div key={notification.id} className="border-b border-neutral-100 px-4 py-3 last:border-0 dark:border-neutral-800">
                                                <p className="text-sm text-neutral-800 dark:text-neutral-200">{notification.message}</p>
                                                <p className="mt-1 text-xs text-neutral-500">{new Date(notification.timestamp).toLocaleString()}</p>
                                            </div>
                                        )) : <p className="px-4 py-8 text-center text-sm text-neutral-500">You’re all caught up.</p>}
                                    </div>
                                </motion.div>
                            )}
                        </AnimatePresence>
                    </div>

                    <button
                        type="button"
                        onClick={toggleTheme}
                        aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} theme`}
                        className="rounded-lg p-2 text-neutral-600 hover:bg-neutral-100 dark:text-neutral-300 dark:hover:bg-neutral-800"
                    >
                        {theme === "dark" ? <Sun size={18} /> : <Moon size={18} />}
                    </button>

                    <div className="relative">
                        <button
                            type="button"
                            onClick={() => {
                                setProfileOpen((open) => !open);
                                setNotificationsOpen(false);
                            }}
                            aria-expanded={profileOpen}
                            aria-label="Open profile menu"
                            className="flex items-center gap-2 rounded-lg p-1.5 hover:bg-neutral-100 dark:hover:bg-neutral-800"
                        >
                            <span className="flex h-8 w-8 items-center justify-center rounded-full bg-neutral-200 text-xs font-semibold text-neutral-700 dark:bg-neutral-700 dark:text-neutral-100">{initials}</span>
                            <ChevronDown size={15} className="hidden text-neutral-500 sm:block" />
                        </button>
                        <AnimatePresence>
                            {profileOpen && (
                                <motion.div
                                    initial={{ opacity: 0, y: 6 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    exit={{ opacity: 0, y: 6 }}
                                    className="absolute right-0 mt-2 w-60 overflow-hidden rounded-xl border border-neutral-200 bg-white shadow-xl dark:border-neutral-800 dark:bg-neutral-900"
                                >
                                    <div className="border-b border-neutral-200 px-4 py-3 dark:border-neutral-800">
                                        <p className="truncate text-sm font-semibold">{user?.name}</p>
                                        <p className="truncate text-xs text-neutral-500">{user?.email}</p>
                                    </div>
                                    <Link to="/settings" onClick={() => setProfileOpen(false)} className="flex items-center gap-2 px-4 py-3 text-sm text-neutral-700 hover:bg-neutral-50 dark:text-neutral-300 dark:hover:bg-neutral-800">
                                        <Settings size={16} /> Account settings
                                    </Link>
                                    <button type="button" onClick={handleLogout} className="flex w-full items-center gap-2 border-t border-neutral-200 px-4 py-3 text-left text-sm text-red-600 hover:bg-red-50 dark:border-neutral-800 dark:text-red-400 dark:hover:bg-red-950/30">
                                        <LogOut size={16} /> Sign out
                                    </button>
                                </motion.div>
                            )}
                        </AnimatePresence>
                    </div>
                </div>
            </header>

            <main className="min-h-screen pt-16 md:pl-16">
                <div className="mx-auto w-full max-w-[1600px] px-4 py-7 sm:px-6 lg:px-8">
                    <Outlet />
                </div>
            </main>
        </div>
    );
}
