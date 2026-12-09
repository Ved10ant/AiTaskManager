import { useEffect, useState } from 'react';
import { fetchTaskRequests, updateTaskRequestStatus } from '../features/admin/services/adminService';
import { Check, X, ClipboardList, Clock, CheckCircle, XCircle, Search } from 'lucide-react';
import toast from 'react-hot-toast';
import { motion } from 'framer-motion';
import type { TaskRequestRecord } from '../features/admin/types';

const RequestPage = () => {
    const [requests, setRequests] = useState<TaskRequestRecord[]>([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState("");
    const [statusFilter, setStatusFilter] = useState("all");

    const loadData = () => {
        fetchTaskRequests()
            .then(data => setRequests(data))
            .catch(err => {
                console.error("Failed to fetch requests", err);
                toast.error("Failed to load requests");
            })
            .finally(() => setLoading(false));
    };

    useEffect(() => {
        loadData();
    }, []);

    const handleAction = async (id: string, action: "approve" | "reject") => {
        try {
            await updateTaskRequestStatus(id, action);
            toast.success(`Request ${action}d!`);
            loadData();
        } catch {
            toast.error("Failed to update status");
        }
    };

    if (loading) {
        return (
            <div className="flex min-h-64 items-center justify-center">
                <div className="h-8 w-8 animate-spin rounded-full border-2 border-neutral-300 border-t-blue-600 dark:border-neutral-700 dark:border-t-blue-400" />
            </div>
        );
    }

    const filteredRequests = requests.filter((request) => {
        const query = search.trim().toLowerCase();
        const matchesSearch = !query || `${request.task?.title ?? ""} ${request.user?.name ?? ""} ${request.user?.email ?? ""}`.toLowerCase().includes(query);
        return matchesSearch && (statusFilter === "all" || request.status === statusFilter);
    });

    return (
        <div className="space-y-6">
                {/* Header */}
            <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
                <div>
                    <h1 className="text-2xl font-semibold tracking-tight text-neutral-900 dark:text-white sm:text-3xl">Requests</h1>
                    <p className="mt-2 text-sm text-neutral-500 dark:text-neutral-400">Review task assignment requests from your team.</p>
                </div>
                <div className="flex flex-wrap gap-2">
                    <span className="inline-flex items-center gap-2 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-sm font-medium text-amber-700 dark:border-amber-900 dark:bg-amber-950/40 dark:text-amber-300">
                        <Clock size={15} /> {requests.filter((request) => request.status === "pending").length} pending
                    </span>
                    <span className="inline-flex items-center gap-2 rounded-lg border border-green-200 bg-green-50 px-3 py-2 text-sm font-medium text-green-700 dark:border-green-900 dark:bg-green-950/40 dark:text-green-300">
                        <CheckCircle size={15} /> {requests.filter((request) => request.status === "approved").length} approved
                    </span>
                </div>
            </header>

                {/* Request List */}
                <section className="overflow-hidden rounded-xl border border-neutral-200 bg-white shadow-sm dark:border-neutral-800 dark:bg-neutral-900">
                    <div className="flex flex-col gap-3 border-b border-neutral-200 p-4 dark:border-neutral-800 sm:flex-row">
                        <label className="relative min-w-0 flex-1">
                            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400" />
                            <input
                                type="search"
                                value={search}
                                onChange={(event) => setSearch(event.target.value)}
                                placeholder="Search task or requester"
                                aria-label="Search task requests"
                                className="w-full rounded-lg border border-neutral-200 bg-white py-2.5 pl-9 pr-3 text-sm text-neutral-900 placeholder:text-neutral-400 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20 dark:border-neutral-700 dark:bg-neutral-950 dark:text-white dark:placeholder:text-neutral-500"
                            />
                        </label>
                        <select
                            aria-label="Filter requests by status"
                            value={statusFilter}
                            onChange={(event) => setStatusFilter(event.target.value)}
                            className="rounded-lg border border-neutral-200 bg-white px-3 py-2.5 text-sm text-neutral-700 focus:border-blue-500 focus:outline-none dark:border-neutral-700 dark:bg-neutral-950 dark:text-neutral-200"
                        >
                            <option value="all">All statuses</option>
                            <option value="pending">Pending</option>
                            <option value="approved">Approved</option>
                            <option value="rejected">Rejected</option>
                        </select>
                    </div>
                    {requests.length === 0 || filteredRequests.length === 0 ? (
                        <div className="flex flex-col items-center p-12 text-center">
                            <ClipboardList className="mb-4 h-10 w-10 text-neutral-300 dark:text-neutral-700" />
                            <p className="text-sm text-neutral-500">
                                {requests.length === 0 ? "No task requests yet." : "No requests match these filters."}
                            </p>
                        </div>
                    ) : (
                        <div className="divide-y divide-neutral-100 dark:divide-neutral-800">
                            {filteredRequests.map((req) => (
                                <motion.div 
                                    key={req._id} 
                                    initial={{ opacity: 0, y: 10 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    className="flex flex-col gap-4 p-4 transition-colors hover:bg-neutral-50 dark:hover:bg-neutral-800/40 sm:flex-row sm:items-center sm:justify-between sm:p-5"
                                >
                                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                                        <div className="flex-1">
                                            <div className="mb-2 flex flex-wrap items-center gap-2 sm:gap-3">
                                                <h3 className="min-w-0 break-words text-base font-semibold text-neutral-900 dark:text-white">
                                                    {req.task?.title || "Deleted Task"}
                                                </h3>
                                                <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-medium capitalize ${
                                                    req.status === 'approved' ? 'bg-green-50 text-green-700 dark:bg-green-950/40 dark:text-green-300' :
                                                    req.status === 'rejected' ? 'bg-red-50 text-red-700 dark:bg-red-950/40 dark:text-red-300' :
                                                    'bg-amber-50 text-amber-700 dark:bg-amber-950/40 dark:text-amber-300'
                                                }`}>
                                                    {req.status === 'approved' && <CheckCircle className="w-3 h-3" />}
                                                    {req.status === 'rejected' && <XCircle className="w-3 h-3" />}
                                                    {req.status === 'pending' && <Clock className="w-3 h-3" />}
                                                    {req.status}
                                                </span>
                                            </div>
                                            
                                            <div className="mt-1 flex flex-col gap-1 text-sm text-neutral-600 dark:text-neutral-400">
                                                <p className="break-words"><span className="font-medium text-neutral-800 dark:text-neutral-200">Requested by:</span> {req.user?.name} ({req.user?.email})</p>
                                                {req.task && (
                                                    <p className="max-w-2xl truncate text-neutral-500">{req.task.description}</p>
                                                )}
                                            </div>
                                        </div>

                                        {req.status === 'pending' && req.task && (
                                            <div className="flex min-w-[120px] flex-row gap-2 sm:flex-col">
                                                <button
                                                    onClick={() => handleAction(req._id, "approve")}
                                                    className="flex w-full flex-1 items-center justify-center gap-2 rounded-lg bg-green-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-green-700"
                                                >
                                                    <Check className="w-4 h-4" /> Approve
                                                </button>
                                                <button
                                                    onClick={() => handleAction(req._id, "reject")}
                                                    className="flex w-full flex-1 items-center justify-center gap-2 rounded-lg border border-neutral-200 px-4 py-2 text-sm font-medium text-neutral-700 transition-colors hover:bg-neutral-100 dark:border-neutral-700 dark:text-neutral-300 dark:hover:bg-neutral-800"
                                                >
                                                    <X className="w-4 h-4" /> Reject
                                                </button>
                                            </div>
                                        )}
                                    </div>
                                </motion.div>
                            ))}
                        </div>
                    )}
                </section>
        </div>
    );
};

export default RequestPage;