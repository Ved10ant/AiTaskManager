import { useState } from "react";
import { assignTask } from "../services/allocationService";
import toast from "react-hot-toast";
import ScoreMeter from "./ScoreMeter";
import { motion, AnimatePresence } from "framer-motion";
import { X, Sparkles, BrainCircuit, UserCheck, ShieldCheck, Cpu } from "lucide-react";
import type { AllocationRecommendation, CandidateRecommendation } from "../types";

type Props = {
    data: AllocationRecommendation & { candidate: CandidateRecommendation };
    taskId: string;
    onClose: () => void;
    onAssigned?: (updatedTask?: unknown) => void;
};

const BestCandidateModal: React.FC<Props> = ({ data, taskId, onClose, onAssigned }) => {
    const [assigned, setAssigned] = useState(false);

    const candidateId = data.candidate?._id;
    
    const handleAssign = async () => {
        if (!candidateId || !taskId) {
            toast.error("Missing candidate or task identification");
            return;
        }
        try {
            setAssigned(true);
            const res = await assignTask(taskId, candidateId.toString());
            if (onAssigned) {
                onAssigned(res);
            }
            toast.success("Assignment Confirmed! Employee notified.");
            onClose();
        } catch (error) {
            console.error("Failed to assign task", error);
            toast.error("Failed to finalize assignment");
        } finally {
            setAssigned(false);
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

                {/* Modal Content */}
                <motion.div 
                    initial={{ scale: 0.9, opacity: 0, y: 20 }}
                    animate={{ scale: 1, opacity: 1, y: 0 }}
                    exit={{ scale: 0.9, opacity: 0, y: 20 }}
                    className="relative max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-neutral-200 bg-white shadow-2xl dark:border-neutral-700 dark:bg-neutral-900"
                >
                    {/* Header with Background Glow */}
                    <div className="border-b border-neutral-200 bg-neutral-50 p-5 dark:border-neutral-800 dark:bg-neutral-900 sm:p-6">
                        <div className="flex justify-between items-center">
                            <div className="flex items-center gap-3">
                                <div className="rounded-lg bg-neutral-200 p-2.5 text-neutral-700 dark:bg-neutral-800 dark:text-neutral-200">
                                    <BrainCircuit className="h-5 w-5" />
                                </div>
                                <div>
                                    <h2 className="text-lg font-semibold tracking-tight text-neutral-900 dark:text-white">Recommended candidate</h2>
                                    <p className="text-xs text-neutral-500 dark:text-neutral-400">Based on skills, performance, and current workload</p>
                                </div>
                            </div>
                            <button
                                onClick={onClose}
                                aria-label="Close recommendation"
                                className="rounded-lg p-2 text-neutral-500 transition-colors hover:bg-neutral-200 hover:text-neutral-900 dark:hover:bg-neutral-800 dark:hover:text-white"
                            >
                                <X size={20} />
                            </button>
                        </div>
                    </div>

                    <div className="space-y-5 p-5 sm:p-6">
                        {/* Candidate Card */}
                        <div className="rounded-xl border border-neutral-200 bg-white p-4 dark:border-neutral-800 dark:bg-neutral-950">
                            <div className="flex items-start gap-4">
                                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-neutral-200 text-lg font-semibold text-neutral-700 dark:bg-neutral-800 dark:text-neutral-200">
                                    {data.candidate.name.charAt(0).toUpperCase() || "?"}
                                </div>
                                <div className="flex-1">
                                    <div className="flex items-center justify-between">
                                        <h3 className="mb-0.5 text-base font-semibold text-neutral-900 dark:text-white">{data.candidate?.name}</h3>
                                        <span className="flex items-center gap-1 text-[10px] font-medium uppercase text-green-700 dark:text-green-300">
                                            <ShieldCheck size={12} /> Eligible
                                        </span>
                                    </div>
                                    <div className="mt-2 flex flex-wrap gap-2 text-xs">
                                        <span className="rounded-full bg-green-50 px-2.5 py-1 font-medium capitalize text-green-700 dark:bg-green-950/40 dark:text-green-300">
                                            {data.candidate?.availabilityStatus || "available"}
                                        </span>
                                        {typeof data.candidate?.performanceScore === "number" && (
                                            <span className="rounded-full bg-neutral-100 px-2.5 py-1 text-neutral-600 dark:bg-neutral-800 dark:text-neutral-300">
                                                Performance {data.candidate.performanceScore}%
                                            </span>
                                        )}
                                        {typeof data.candidate?.currentWorkload === "number" && (
                                            <span className="rounded-full bg-neutral-100 px-2.5 py-1 text-neutral-600 dark:bg-neutral-800 dark:text-neutral-300">
                                                {data.candidate.currentWorkload} recorded tasks
                                            </span>
                                        )}
                                    </div>
                                    <div className="flex flex-wrap gap-1.5 mt-2">
                                        {data.candidate?.skills?.slice(0, 3).map(skill => (
                                            <span key={skill} className="rounded-md border border-neutral-200 bg-neutral-100 px-2 py-1 text-[10px] font-medium uppercase text-neutral-600 dark:border-neutral-700 dark:bg-neutral-800 dark:text-neutral-300">
                                                {skill}
                                            </span>
                                        ))}
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Analysis Grid */}
                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                            <div className="rounded-xl border border-neutral-200 bg-neutral-50 p-4 dark:border-neutral-800 dark:bg-neutral-950">
                                <ScoreMeter score={displayScore} />
                            </div>
                            <div className="flex flex-col justify-center rounded-xl border border-neutral-200 bg-neutral-50 p-4 dark:border-neutral-800 dark:bg-neutral-950">
                                <span className="mb-2 text-[10px] font-semibold uppercase text-neutral-500">Task estimate</span>
                                <div className="mb-1 flex items-center gap-2 font-medium text-neutral-800 dark:text-neutral-200">
                                    <Cpu size={14} className="text-neutral-500" />
                                    <span className="text-sm capitalize">{data.aiInsights?.difficulty || 'Medium'} Difficulty</span>
                                </div>
                                <div className="flex items-center gap-2 font-medium text-neutral-800 dark:text-neutral-200">
                                    <Sparkles size={14} className="text-neutral-500" />
                                    <span className="text-sm">Est. {data.aiInsights?.estimatedHours || 4} Hours</span>
                                </div>
                                {data.aiInsights?.requiredSkills?.length ? (
                                    <div className="mt-3 border-t border-neutral-200 pt-3 dark:border-neutral-800">
                                        <p className="mb-2 text-[10px] font-medium uppercase text-neutral-500">Required skills</p>
                                        <div className="flex flex-wrap gap-1.5">
                                            {data.aiInsights.requiredSkills.map((skill) => (
                                                <span key={skill} className="rounded-md border border-neutral-200 bg-white px-2 py-1 text-[10px] text-neutral-600 dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-300">
                                                    {skill}
                                                </span>
                                            ))}
                                        </div>
                                    </div>
                                ) : null}
                            </div>
                        </div>

                        {/* Recognition Note */}
                        {data.reason && (
                            <div className="rounded-xl border border-blue-200 bg-blue-50 p-4 dark:border-blue-900 dark:bg-blue-950/30">
                                <div className="mb-2 flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-blue-700 dark:text-blue-300">
                                    <UserCheck size={14} /> Allocation Strategy
                                </div>
                                <p className="text-sm leading-relaxed text-neutral-700 dark:text-neutral-300">
                                    {data.reason}
                                </p>
                            </div>
                        )}
                    </div>

                    {/* Footer Actions */}
                    <div className="flex gap-3 border-t border-neutral-200 bg-neutral-50 p-4 dark:border-neutral-800 dark:bg-neutral-900 sm:p-5">
                        <button
                            onClick={onClose}
                            className="flex-1 rounded-lg border border-neutral-200 bg-white px-4 py-2.5 text-sm font-medium text-neutral-700 transition-colors hover:bg-neutral-100 dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-300 dark:hover:bg-neutral-800"
                        >
                            Decline
                        </button>
                        <button
                            onClick={handleAssign}
                            disabled={assigned}
                            className="relative flex-[2] overflow-hidden rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                            <span className="relative z-10 flex items-center justify-center gap-2">
                                {assigned ? "Finalizing..." : <><ShieldCheck size={18} /> Confirm Allocation</>}
                            </span>
                        </button>
                    </div>
                </motion.div>
            </div>
        </AnimatePresence>
    );
};

export default BestCandidateModal;