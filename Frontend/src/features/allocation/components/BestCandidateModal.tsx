
import { useState } from "react";
import { assignTask } from "../services/allocationService";
import toast from "react-hot-toast";
import ScoreMeter from "./ScoreMeter";
import { motion, AnimatePresence } from "framer-motion";
import {
    X,
    Sparkles,
    BrainCircuit,
    ShieldCheck,
    Cpu,
    UserCheck,
    Users,
} from "lucide-react";
import type {
    AllocationRecommendation,
    CandidateRecommendation,
} from "../types";

type CandidateWithScore = CandidateRecommendation & {
    score?: number;
    skillMatch?: number;
    workloadHours?: number;
    projectedWorkloadHours?: number;
};

type Props = {
    data: AllocationRecommendation & {
        candidate: CandidateRecommendation;
        candidates?: CandidateWithScore[];
    };
    taskId: string;
    onClose: () => void;
    onAssigned?: (updatedTask?: unknown) => void;
};

const BestCandidateModal: React.FC<Props> = ({
    data,
    taskId,
    onClose,
    onAssigned,
}) => {
    const [assigningId, setAssigningId] = useState<string | null>(null);

    // Support both old API responses and new multiple-candidate responses.
    const candidates: CandidateWithScore[] = data.candidates?.length
        ? [...data.candidates]
        : data.candidate
            ? [data.candidate]
            : [];
    candidates.sort((a, b) => (b.score ?? 0) - (a.score ?? 0));

    const handleAssign = async (candidateId: string) => {
        if (!candidateId || !taskId) {
            toast.error("Missing candidate or task identification");
            return;
        }

        if (assigningId) return;

        try {
            setAssigningId(candidateId);

            const res = await assignTask(taskId, candidateId);

            onAssigned?.(res);

            toast.success("Task assigned successfully! Employee notified.");

            onClose();
        } catch (error) {
            console.error("Failed to assign task", error);
            toast.error("Failed to finalize assignment");
        } finally {
            setAssigningId(null);
        }
    };

    const displayScore = Math.round(data.score * 100);

    return (
        <AnimatePresence>
            <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">

                {/* Backdrop */}
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    onClick={onClose}
                    className="absolute inset-0 bg-black/40 backdrop-blur-sm"
                />

                {/* Modal */}
                <motion.div
                    initial={{ scale: 0.9, opacity: 0, y: 20 }}
                    animate={{ scale: 1, opacity: 1, y: 0 }}
                    exit={{ scale: 0.9, opacity: 0, y: 20 }}
                    className="relative max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-neutral-200 bg-white shadow-2xl dark:border-neutral-700 dark:bg-neutral-900"
                >

                    {/* Header */}
                    <div className="border-b border-neutral-200 bg-neutral-50 p-5 dark:border-neutral-800 dark:bg-neutral-900 sm:p-6">
                        <div className="flex items-start justify-between gap-3">

                            <div className="flex min-w-0 items-center gap-3">
                                <div className="rounded-lg bg-neutral-200 p-2.5 text-neutral-700 dark:bg-neutral-800 dark:text-neutral-200">
                                    <BrainCircuit className="h-5 w-5" />
                                </div>

                                <div className="min-w-0">
                                    <h2 className="break-words text-lg font-semibold tracking-tight text-neutral-900 dark:text-white">
                                        AI Employee Recommendations
                                    </h2>

                                    <p className="text-xs text-neutral-500 dark:text-neutral-400">
                                        Compare eligible employees and choose who should receive this task.
                                    </p>
                                </div>
                            </div>

                            <button
                                onClick={onClose}
                                aria-label="Close recommendation"
                                className="shrink-0 rounded-lg p-2 text-neutral-500 transition-colors hover:bg-neutral-200 hover:text-neutral-900 dark:hover:bg-neutral-800 dark:hover:text-white"
                            >
                                <X size={20} />
                            </button>
                        </div>
                    </div>

                    <div className="space-y-5 p-5 sm:p-6">

                        {/* Task Analysis */}
                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">

                            <div className="rounded-xl border border-neutral-200 bg-neutral-50 p-4 dark:border-neutral-800 dark:bg-neutral-950">
                                <p className="mb-3 flex items-center gap-2 text-xs font-semibold uppercase text-neutral-500">
                                    <Sparkles size={14} />
                                    Best recommendation
                                </p>

                                <ScoreMeter score={displayScore} />

                                <p className="mt-2 text-xs text-neutral-500">
                                    Top candidate's overall score
                                </p>
                            </div>

                            <div className="rounded-xl border border-neutral-200 bg-neutral-50 p-4 dark:border-neutral-800 dark:bg-neutral-950">

                                <span className="mb-3 block text-[10px] font-semibold uppercase text-neutral-500">
                                    Task estimate
                                </span>

                                <div className="mb-2 flex items-center gap-2 font-medium text-neutral-800 dark:text-neutral-200">
                                    <Cpu size={14} className="text-neutral-500" />
                                    <span className="text-sm">
                                        {data.aiInsights?.difficulty || "Medium"} Difficulty
                                    </span>
                                </div>

                                <div className="flex items-center gap-2 font-medium text-neutral-800 dark:text-neutral-200">
                                    <Sparkles size={14} className="text-neutral-500" />
                                    <span className="text-sm">
                                        Est. {data.aiInsights?.estimatedHours || 4} Hours
                                    </span>
                                </div>

                                {data.aiInsights?.requiredSkills?.length ? (
                                    <div className="mt-3 border-t border-neutral-200 pt-3 dark:border-neutral-800">
                                        <p className="mb-2 text-[10px] font-medium uppercase text-neutral-500">
                                            Required skills
                                        </p>

                                        <div className="flex flex-wrap gap-1.5">
                                            {data.aiInsights.requiredSkills.map((skill) => (
                                                <span
                                                    key={skill}
                                                    className="rounded-md border border-neutral-200 bg-white px-2 py-1 text-[10px] text-neutral-600 dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-300"
                                                >
                                                    {skill}
                                                </span>
                                            ))}
                                        </div>
                                    </div>
                                ) : null}
                            </div>
                        </div>

                        {/* Candidate Count */}
                        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                            <div className="min-w-0">
                                <h3 className="flex items-center gap-2 font-semibold text-neutral-900 dark:text-white">
                                    <Users size={17} />
                                    Eligible Employees
                                </h3>

                                <p className="mt-1 text-xs text-neutral-500">
                                    Select any employee to assign this task.
                                </p>
                            </div>

                            <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700 dark:bg-blue-950/40 dark:text-blue-300">
                                {candidates.length} Found
                            </span>
                        </div>

                        {/* All Candidates */}
                        <div className="space-y-3">
                            {candidates.map((candidate, index) => {
                                const candidateId = candidate._id.toString();
                                const isAssigning = assigningId === candidateId;
                                const score = candidate.score ??
                                    (index === 0 ? displayScore : 0);

                                return (
                                    <motion.div
                                        key={candidateId}
                                        initial={{ opacity: 0, y: 10 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        transition={{ delay: index * 0.06 }}
                                        className="rounded-xl border border-neutral-200 bg-white p-4 transition-colors hover:border-blue-300 dark:border-neutral-800 dark:bg-neutral-950 dark:hover:border-blue-800"
                                    >
                                        <div className="flex flex-col gap-4 sm:flex-row sm:items-center">

                                            {/* Employee Info */}
                                            <div className="flex min-w-0 flex-1 items-start gap-3">

                                                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-neutral-200 text-lg font-semibold text-neutral-700 dark:bg-neutral-800 dark:text-neutral-200">
                                                    {candidate.name?.charAt(0).toUpperCase() || "?"}
                                                </div>

                                                <div className="min-w-0 flex-1">
                                                    <div className="flex flex-wrap items-center gap-2">
                                                        <h4 className="font-semibold text-neutral-900 dark:text-white">
                                                            {candidate.name}
                                                        </h4>

                                                        {index === 0 && (
                                                            <span className="rounded-full bg-green-50 px-2 py-0.5 text-[10px] font-semibold text-green-700 dark:bg-green-950/40 dark:text-green-300">
                                                                Best Match
                                                            </span>
                                                        )}
                                                    </div>

                                                    <p className="mt-1 text-xs text-neutral-500">
                                                        {candidate.email}
                                                    </p>

                                                    <div className="mt-2 flex flex-wrap gap-2 text-xs">
                                                        <span className="rounded-full bg-green-50 px-2 py-1 font-medium capitalize text-green-700 dark:bg-green-950/40 dark:text-green-300">
                                                            {candidate.availabilityStatus || "available"}
                                                        </span>

                                                        {typeof candidate.performanceScore === "number" && (
                                                            <span className="rounded-full bg-neutral-100 px-2 py-1 text-neutral-600 dark:bg-neutral-800 dark:text-neutral-300">
                                                                Performance: {candidate.performanceScore}%
                                                            </span>
                                                        )}
                                                    </div>

                                                    {/* Skills */}
                                                    <div className="mt-2 flex flex-wrap gap-1.5">
                                                        {candidate.skills?.map((skill) => (
                                                            <span
                                                                key={skill}
                                                                className="rounded-md border border-neutral-200 bg-neutral-100 px-2 py-1 text-[10px] font-medium uppercase text-neutral-600 dark:border-neutral-700 dark:bg-neutral-800 dark:text-neutral-300"
                                                            >
                                                                {skill}
                                                            </span>
                                                        ))}
                                                    </div>
                                                </div>
                                            </div>

                                            {/* Score and Assign */}
                                            <div className="flex shrink-0 items-center justify-between gap-4 sm:flex-col sm:items-end">

                                                <div className="text-right">
                                                    <p className="text-2xl font-bold text-neutral-900 dark:text-white">
                                                        {Math.round(score)}%
                                                    </p>

                                                    <p className="text-[10px] uppercase tracking-wide text-neutral-500">
                                                        Match score
                                                    </p>
                                                </div>

                                                <button
                                                    type="button"
                                                    onClick={() => handleAssign(candidateId)}
                                                    disabled={!!assigningId}
                                                    className="inline-flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
                                                >
                                                    <ShieldCheck size={15} />
                                                    {isAssigning ? "Assigning..." : "Assign Task"}
                                                </button>
                                            </div>
                                        </div>

                                        {/* Workload */}
                                        {typeof candidate.projectedWorkloadHours === "number" && (
                                            <div className="mt-3 border-t border-neutral-100 pt-3 text-xs text-neutral-500 dark:border-neutral-800">
                                                Current workload: {candidate.workloadHours ?? 0} hours
                                                <span className="mx-2">•</span>
                                                Projected: {candidate.projectedWorkloadHours} hours
                                            </div>
                                        )}
                                    </motion.div>
                                );
                            })}

                            {candidates.length === 0 && (
                                <div className="rounded-xl border border-dashed border-neutral-300 p-8 text-center dark:border-neutral-700">
                                    <UserCheck className="mx-auto mb-3 text-neutral-400" size={28} />
                                    <p className="font-medium text-neutral-800 dark:text-white">
                                        No eligible employees found
                                    </p>
                                    <p className="mt-1 text-sm text-neutral-500">
                                        Try updating the task's required skills.
                                    </p>
                                </div>
                            )}
                        </div>

                        {/* Allocation Strategy */}
                        {data.reason && (
                            <div className="rounded-xl border border-blue-200 bg-blue-50 p-4 dark:border-blue-900 dark:bg-blue-950/30">
                                <div className="mb-2 flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-blue-700 dark:text-blue-300">
                                    <UserCheck size={14} />
                                    Allocation Strategy
                                </div>

                                <p className="text-sm leading-relaxed text-neutral-700 dark:text-neutral-300">
                                    {data.reason}
                                </p>
                            </div>
                        )}
                    </div>

                    {/* Footer */}
                    <div className="flex justify-end border-t border-neutral-200 bg-neutral-50 p-4 dark:border-neutral-800 dark:bg-neutral-900 sm:p-5">
                        <button
                            onClick={onClose}
                            disabled={!!assigningId}
                            className="rounded-lg border border-neutral-200 bg-white px-5 py-2.5 text-sm font-medium text-neutral-700 transition-colors hover:bg-neutral-100 disabled:opacity-50 dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-300 dark:hover:bg-neutral-800"
                        >
                            Close
                        </button>
                    </div>
                </motion.div>
            </div>
        </AnimatePresence>
    );
};

export default BestCandidateModal;
