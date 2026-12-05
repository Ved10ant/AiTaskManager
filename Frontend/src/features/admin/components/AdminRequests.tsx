
import { useEffect, useState } from "react";
import {
    fetchTaskRequests,
    updateTaskRequestStatus,
} from "../services/adminService";
import { Handshake, Check, X, Search } from "lucide-react";
import toast from "react-hot-toast";
import type { TaskRequestRecord } from "../types";

export const AdminRequests = () => {
    const [requests, setRequests] = useState<TaskRequestRecord[]>([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState("");

    // Fetch requests
    const loadData = () => {
        setLoading(true);

        fetchTaskRequests()
            .then((data) => {
                setRequests(data);
            })
            .catch((err) => {
                console.error("Failed to fetch requests", err);
                toast.error("Failed to load requests");
            })
            .finally(() => {
                setLoading(false);
            });
    };

    useEffect(() => {
        loadData();
    }, []);

    // Approve or reject request
    const handleAction = async (
        id: string,
        action: "approve" | "reject"
    ) => {
        try {
            await updateTaskRequestStatus(id, action);

            toast.success(`Request ${action}d!`);

            loadData();
        } catch (error) {
            console.error("Failed to update request status", error);
            toast.error("Failed to update status");
        }
    };

    // Loading state
    if (loading) {
        return (
            <div className="animate-pulse rounded-xl border border-neutral-200 bg-white p-5 text-sm text-neutral-500 dark:border-neutral-800 dark:bg-neutral-900">
                Loading requests...
            </div>
        );
    }

    // Pending requests count
    const pendingRequests = requests.filter(
        (request) => request.status === "pending"
    );

    // Search filtering
    const filteredRequests = requests.filter((request) =>
        `${request.task?.title ?? ""} ${request.user?.name ?? ""}`
            .toLowerCase()
            .includes(search.trim().toLowerCase())
    );

    return (
        <div className="flex h-full min-w-0 flex-col rounded-xl border border-neutral-200 bg-white p-5 shadow-sm dark:border-neutral-800 dark:bg-neutral-900">

            {/* Header */}
            <div className="mb-4 flex items-center justify-between gap-2">
                <h2 className="flex items-center gap-2 text-base font-semibold text-neutral-900 dark:text-white">
                    <Handshake
                        size={18}
                        className="text-neutral-500"
                    />
                    Requests
                </h2>

                {pendingRequests.length > 0 && (
                    <span className="shrink-0 rounded-full bg-amber-50 px-2.5 py-1 text-xs font-medium text-amber-700 dark:bg-amber-950/40 dark:text-amber-300">
                        {pendingRequests.length} pending
                    </span>
                )}
            </div>

            {/* Search */}
            <label className="relative mb-4 block">
                <Search
                    size={15}
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400"
                />

                <input
                    type="search"
                    value={search}
                    onChange={(event) => setSearch(event.target.value)}
                    placeholder="Search requests"
                    aria-label="Search requests"
                    className="w-full rounded-lg border border-neutral-200 bg-white py-2 pl-9 pr-3 text-sm text-neutral-900 placeholder:text-neutral-400 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20 dark:border-neutral-700 dark:bg-neutral-950 dark:text-white dark:placeholder:text-neutral-500"
                />
            </label>

            {/* Requests List */}
            <div className="min-h-0 flex-1 space-y-3 overflow-auto">

                {requests.length === 0 ? (
                    <p className="py-8 text-center text-sm text-neutral-500">
                        No requests yet.
                    </p>
                ) : filteredRequests.length === 0 ? (
                    <p className="py-8 text-center text-sm text-neutral-500">
                        No requests match your search.
                    </p>
                ) : (
                    filteredRequests.map((req) => (
                        <article
                            key={req._id}
                            className="min-w-0 rounded-lg border border-neutral-200 bg-white p-3.5 transition-colors hover:bg-neutral-50 dark:border-neutral-800 dark:bg-neutral-950 dark:hover:bg-neutral-800/60"
                        >

                            {/* Request Information */}
                            <div className="mb-2 flex items-start justify-between gap-2">

                                <div className="min-w-0">
                                    <h3 className="max-w-[200px] truncate text-sm font-semibold text-neutral-900 dark:text-white">
                                        {req.task?.title || "Deleted Task"}
                                    </h3>

                                    <p className="mt-1 text-xs text-neutral-500 dark:text-neutral-400">
                                        Requested by {req.user?.name || "Unknown User"}
                                    </p>
                                </div>

                                {/* Status Badge */}
                                <span
                                    className={`shrink-0 rounded-full px-2 py-1 text-[10px] font-medium uppercase ${
                                        req.status === "approved"
                                            ? "bg-green-50 text-green-700 dark:bg-green-950/40 dark:text-green-300"
                                            : req.status === "rejected"
                                            ? "bg-red-50 text-red-700 dark:bg-red-950/40 dark:text-red-300"
                                            : "bg-amber-50 text-amber-700 dark:bg-amber-950/40 dark:text-amber-300"
                                    }`}
                                >
                                    {req.status}
                                </span>

                            </div>

                            {/* Approve / Reject Actions */}
                            {req.status === "pending" && req.task && (
                                <div className="mt-4 flex flex-col gap-2 border-t border-neutral-200 pt-3 dark:border-neutral-800 sm:flex-row">

                                    <button
                                        type="button"
                                        onClick={() =>
                                            handleAction(req._id, "approve")
                                        }
                                        className="flex flex-1 items-center justify-center gap-1 rounded-lg bg-green-600 px-2 py-2 text-xs font-medium text-white transition-colors hover:bg-green-700"
                                    >
                                        <Check size={14} />
                                        Approve
                                    </button>

                                    <button
                                        type="button"
                                        onClick={() =>
                                            handleAction(req._id, "reject")
                                        }
                                        className="flex flex-1 items-center justify-center gap-1 rounded-lg border border-neutral-200 px-2 py-2 text-xs font-medium text-neutral-700 transition-colors hover:bg-neutral-100 dark:border-neutral-700 dark:text-neutral-300 dark:hover:bg-neutral-800"
                                    >
                                        <X size={14} />
                                        Reject
                                    </button>

                                </div>
                            )}

                        </article>
                    ))
                )}

            </div>
        </div>
    );
};
