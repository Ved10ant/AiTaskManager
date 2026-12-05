import React from "react";
import { Search, X, SlidersHorizontal, ArrowUpDown, LayoutList, Columns3 } from "lucide-react";

export type TaskSortOption = "newest" | "deadline" | "priority";
export type TaskViewMode = "list" | "board";

interface SearchBarProps {
    search: string;
    onSearchChange: (value: string) => void;
    statusFilter: string;
    onStatusChange: (value: string) => void;
    priorityFilter: string;
    onPriorityChange: (value: string) => void;
    sortBy: TaskSortOption;
    onSortChange: (value: TaskSortOption) => void;
    viewMode?: TaskViewMode;
    onViewModeChange?: (mode: TaskViewMode) => void;
    onReset?: () => void;
}

const SearchBar: React.FC<SearchBarProps> = ({
    search,
    onSearchChange,
    statusFilter,
    onStatusChange,
    priorityFilter,
    onPriorityChange,
    sortBy,
    onSortChange,
    viewMode = "list",
    onViewModeChange,
    onReset,
}) => {
    const hasActiveFilters =
        search.trim() !== "" ||
        statusFilter !== "all" ||
        priorityFilter !== "all" ||
        sortBy !== "newest";

    return (
        <div className="space-y-3 rounded-xl border border-neutral-200 bg-white p-3 shadow-sm sm:p-4 dark:border-neutral-800 dark:bg-neutral-900">
            <div className="flex flex-col sm:flex-row gap-3">
                {/* Search Input */}
                <div className="relative flex-1">
                    <Search
                        size={16}
                        className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-neutral-400"
                    />
                    <input
                        type="text"
                        value={search}
                        onChange={(e) => onSearchChange(e.target.value)}
                        placeholder="Search by title, description, or skill..."
                        className="w-full rounded-lg border border-neutral-300 bg-white py-2.5 pl-10 pr-9 text-sm text-neutral-900 placeholder:text-neutral-400 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20 dark:border-neutral-700 dark:bg-neutral-950 dark:text-white dark:placeholder:text-neutral-500"
                    />
                    {search && (
                        <button
                            type="button"
                            onClick={() => onSearchChange("")}
                            aria-label="Clear search"
                            className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-md p-1 text-neutral-400 transition-colors hover:bg-neutral-100 hover:text-neutral-900 dark:hover:bg-neutral-800 dark:hover:text-white"
                        >
                            <X size={14} />
                        </button>
                    )}
                </div>

                {/* View Mode Toggle */}
                {onViewModeChange && (
                    <div className="flex self-start items-center rounded-lg border border-neutral-200 bg-neutral-50 p-1 dark:border-neutral-700 dark:bg-neutral-950 sm:self-auto">
                        <button
                            type="button"
                            onClick={() => onViewModeChange("list")}
                            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                                viewMode === "list"
                                    ? "bg-white text-neutral-900 shadow-sm dark:bg-neutral-800 dark:text-white"
                                    : "text-neutral-500 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-white"
                            }`}
                        >
                            <LayoutList size={14} />
                            List
                        </button>
                        <button
                            type="button"
                            onClick={() => onViewModeChange("board")}
                            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                                viewMode === "board"
                                    ? "bg-white text-neutral-900 shadow-sm dark:bg-neutral-800 dark:text-white"
                                    : "text-neutral-500 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-white"
                            }`}
                        >
                            <Columns3 size={14} />
                            Board
                        </button>
                    </div>
                )}
            </div>

            {/* Filters & Sort Row */}
            <div className="flex flex-wrap items-center gap-2.5">
                <div className="mr-1 flex items-center gap-1.5 text-xs text-neutral-500">
                    <SlidersHorizontal size={13} className="text-neutral-500" />
                    <span>Filter:</span>
                </div>

                <select
                    value={statusFilter}
                    onChange={(e) => onStatusChange(e.target.value)}
                    aria-label="Filter by status"
                    className="rounded-lg border border-neutral-200 bg-white px-3 py-2 text-xs font-medium text-neutral-700 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20 dark:border-neutral-700 dark:bg-neutral-950 dark:text-neutral-200"
                >
                    <option value="all">All Statuses</option>
                    <option value="pending">Pending</option>
                    <option value="in-progress">In Progress</option>
                    <option value="completed">Completed</option>
                </select>

                <select
                    value={priorityFilter}
                    onChange={(e) => onPriorityChange(e.target.value)}
                    aria-label="Filter by priority"
                    className="rounded-lg border border-neutral-200 bg-white px-3 py-2 text-xs font-medium text-neutral-700 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20 dark:border-neutral-700 dark:bg-neutral-950 dark:text-neutral-200"
                >
                    <option value="all">All Priorities</option>
                    <option value="high">High</option>
                    <option value="medium">Medium</option>
                    <option value="low">Low</option>
                </select>

                <div className="flex items-center gap-1.5 ml-auto">
                    <ArrowUpDown size={13} className="text-neutral-500" />
                    <select
                        value={sortBy}
                        onChange={(e) => onSortChange(e.target.value as TaskSortOption)}
                        aria-label="Sort tasks"
                        className="rounded-lg border border-neutral-200 bg-white px-3 py-2 text-xs font-medium text-neutral-700 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20 dark:border-neutral-700 dark:bg-neutral-950 dark:text-neutral-200"
                    >
                        <option value="newest">Newest First</option>
                        <option value="deadline">Closest Deadline</option>
                        <option value="priority">Highest Priority</option>
                    </select>
                </div>

                {hasActiveFilters && onReset && (
                    <button
                        type="button"
                        onClick={onReset}
                        className="rounded-lg border border-neutral-200 px-3 py-2 text-xs font-medium text-neutral-600 transition-colors hover:bg-neutral-100 dark:border-neutral-700 dark:text-neutral-300 dark:hover:bg-neutral-800"
                    >
                        Reset
                    </button>
                )}
            </div>
        </div>
    );
};

export default SearchBar;
