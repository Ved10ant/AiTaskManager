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
        <div className="bg-white/5 backdrop-blur-md border border-white/10 rounded-2xl p-3 sm:p-4 space-y-3">
            <div className="flex flex-col sm:flex-row gap-3">
                {/* Search Input */}
                <div className="relative flex-1">
                    <Search
                        size={16}
                        className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none"
                    />
                    <input
                        type="text"
                        value={search}
                        onChange={(e) => onSearchChange(e.target.value)}
                        placeholder="Search by title, description, or skill..."
                        className="w-full pl-10 pr-9 py-2.5 text-sm rounded-xl bg-black/30 border border-white/10 text-white placeholder:text-gray-500 focus:outline-none focus:ring-2 focus:ring-purple-500 transition-all"
                    />
                    {search && (
                        <button
                            type="button"
                            onClick={() => onSearchChange("")}
                            aria-label="Clear search"
                            className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-gray-400 hover:text-white rounded-md hover:bg-white/10 transition-colors"
                        >
                            <X size={14} />
                        </button>
                    )}
                </div>

                {/* View Mode Toggle */}
                {onViewModeChange && (
                    <div className="flex items-center bg-black/30 border border-white/10 rounded-xl p-1 self-start sm:self-auto">
                        <button
                            type="button"
                            onClick={() => onViewModeChange("list")}
                            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                                viewMode === "list"
                                    ? "bg-gradient-to-r from-cyan-500 to-purple-600 text-white shadow"
                                    : "text-gray-400 hover:text-white"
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
                                    ? "bg-gradient-to-r from-cyan-500 to-purple-600 text-white shadow"
                                    : "text-gray-400 hover:text-white"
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
                <div className="flex items-center gap-1.5 text-xs text-gray-400 mr-1">
                    <SlidersHorizontal size={13} className="text-cyan-400" />
                    <span>Filter:</span>
                </div>

                <select
                    value={statusFilter}
                    onChange={(e) => onStatusChange(e.target.value)}
                    aria-label="Filter by status"
                    className="px-3 py-1.5 text-xs font-medium rounded-xl bg-black/30 border border-white/10 text-gray-200 focus:outline-none focus:ring-2 focus:ring-purple-500"
                    style={{ backgroundColor: "#0f172a" }}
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
                    className="px-3 py-1.5 text-xs font-medium rounded-xl bg-black/30 border border-white/10 text-gray-200 focus:outline-none focus:ring-2 focus:ring-purple-500"
                    style={{ backgroundColor: "#0f172a" }}
                >
                    <option value="all">All Priorities</option>
                    <option value="high">High</option>
                    <option value="medium">Medium</option>
                    <option value="low">Low</option>
                </select>

                <div className="flex items-center gap-1.5 ml-auto">
                    <ArrowUpDown size={13} className="text-purple-400" />
                    <select
                        value={sortBy}
                        onChange={(e) => onSortChange(e.target.value as TaskSortOption)}
                        aria-label="Sort tasks"
                        className="px-3 py-1.5 text-xs font-medium rounded-xl bg-black/30 border border-white/10 text-gray-200 focus:outline-none focus:ring-2 focus:ring-purple-500"
                        style={{ backgroundColor: "#0f172a" }}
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
                        className="px-2.5 py-1.5 text-xs font-medium text-gray-400 hover:text-white bg-white/5 hover:bg-white/10 border border-white/10 rounded-xl transition-colors"
                    >
                        Reset
                    </button>
                )}
            </div>
        </div>
    );
};

export default SearchBar;
