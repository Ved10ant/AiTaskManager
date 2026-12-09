import React, { useState } from "react";
import { createPortal } from "react-dom";
import { X, Calendar, Award, Star, Mail, Shield, Briefcase } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import toast from "react-hot-toast";
import axios from "axios";
import { deleteTask } from "../../tasks/services/taskService";
import { deleteMemberProfile } from "../services/adminService";
import type { MemberProfileData } from "../types";


interface MemberProfileModalProps {
    isOpen: boolean;
    onClose: () => void;
    member: MemberProfileData | null;
    taskId?: string;
}

export const MemberProfileModal: React.FC<MemberProfileModalProps> = ({ isOpen, onClose, member, taskId }) => {
    const [isDeleting, setIsDeleting] = useState(false);

    if (!member) return null;

    const handleDeleteTask = async () => {
        if (!taskId) return;
        try {
            await deleteTask(taskId);
            toast.success("Task Deleted Successfully");
            onClose();
            window.location.reload();
        } catch {
            toast.error("Failed to delete task");
        }
    };

    const handleDeleteProfile = async () => {
        setIsDeleting(true);
        try {
            await deleteMemberProfile(member._id);
            toast.success("Profile Deleted Successfully");
            onClose();
            window.location.reload();
        } catch (error) {
            const message = axios.isAxiosError<{ message?: string }>(error)
                ? error.response?.data?.message
                : undefined;
            toast.error(message || "Failed to delete profile");
        } finally {
            setIsDeleting(false);
        }
    };

    return createPortal(
        <AnimatePresence>
            {isOpen && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={onClose}
                        className="absolute inset-0 bg-black/40 backdrop-blur-sm"
                    />
                    <motion.div
                        initial={{ scale: 0.9, opacity: 0, y: 20 }}
                        animate={{ scale: 1, opacity: 1, y: 0 }}
                        exit={{ scale: 0.9, opacity: 0, y: 20 }}
                        className="relative flex max-h-[90vh] w-full max-w-xl flex-col overflow-hidden rounded-2xl border border-neutral-200 bg-white shadow-2xl dark:border-neutral-700 dark:bg-neutral-900"
                    >
                        <div className="border-b border-neutral-200 bg-neutral-50 p-5 dark:border-neutral-800 dark:bg-neutral-900 sm:p-6">
                            <div className="flex justify-between items-center">
                                <div className="flex items-center gap-3">
                                    <div className="flex h-11 w-11 items-center justify-center rounded-full bg-neutral-200 text-lg font-semibold text-neutral-700 dark:bg-neutral-800 dark:text-neutral-200">
                                        {member.name?.charAt(0) || "U"}
                                    </div>
                                    <div>
                                        <h2 className="text-lg font-semibold text-neutral-900 dark:text-white">{member.name}</h2>
                                        <p className="text-xs text-neutral-500 dark:text-neutral-400">Team member profile</p>
                                    </div>
                                </div>
                                <button onClick={onClose} aria-label="Close member profile" className="rounded-lg p-2 text-neutral-500 transition-colors hover:bg-neutral-200 hover:text-neutral-900 dark:hover:bg-neutral-800 dark:hover:text-white">
                                    <X size={20} />
                                </button>
                            </div>
                        </div>

                        <div className="space-y-6 overflow-y-auto p-5 sm:p-6">
                            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                                <div className="rounded-xl border border-neutral-200 bg-neutral-50 p-4 dark:border-neutral-800 dark:bg-neutral-950">
                                    <p className="mb-1 flex items-center gap-1 text-[10px] font-semibold uppercase text-neutral-500">
                                        <Mail size={12} /> Contact Email
                                    </p>
                                    <p className="truncate text-sm font-medium text-neutral-900 dark:text-white">{member.email || "No email available"}</p>
                                </div>
                                <div className="rounded-xl border border-neutral-200 bg-neutral-50 p-4 dark:border-neutral-800 dark:bg-neutral-950">
                                    <p className="mb-1 flex items-center gap-1 text-[10px] font-semibold uppercase text-neutral-500">
                                        <Shield size={12} /> Access Role
                                    </p>
                                    <span className="rounded-full border border-neutral-200 bg-neutral-100 px-2 py-1 text-xs font-medium uppercase text-neutral-700 dark:border-neutral-700 dark:bg-neutral-800 dark:text-neutral-300">
                                        {member.role || "employee"}
                                    </span>
                                </div>
                            </div>

                            <div className="space-y-3">
                                <p className="flex items-center gap-1 text-[10px] font-semibold uppercase text-neutral-500">
                                    <Award size={12} /> Professional Skills
                                </p>
                                <div className="flex flex-wrap gap-2">
                                    {member.skills && member.skills.length > 0 ? (
                                        member.skills.map((skill: string) => (
                                            <span key={skill} className="rounded-lg border border-neutral-200 bg-neutral-100 px-3 py-1.5 text-xs text-neutral-700 transition-colors dark:border-neutral-700 dark:bg-neutral-800 dark:text-neutral-300">
                                                {skill}
                                            </span>
                                        ))
                                    ) : (
                                        <span className="text-xs italic text-neutral-500">No skills listed</span>
                                    )}
                                </div>
                            </div>

                            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                                <div className="rounded-xl border border-neutral-200 bg-white p-3 text-center dark:border-neutral-800 dark:bg-neutral-950">
                                    <Star className="mx-auto mb-1 text-neutral-500" size={16} />
                                    <p className="text-[10px] font-semibold uppercase text-neutral-500">Performance</p>
                                    <p className="text-sm font-semibold text-neutral-900 dark:text-white">{member.performanceScore || 50}%</p>
                                </div>
                                <div className="rounded-xl border border-neutral-200 bg-white p-3 text-center dark:border-neutral-800 dark:bg-neutral-950">
                                    <Briefcase className="mx-auto mb-1 text-neutral-500" size={16} />
                                    <p className="text-[10px] font-semibold uppercase text-neutral-500">Tasks</p>
                                    <p className="text-sm font-semibold text-neutral-900 dark:text-white">{member.currentWorkload || 0}</p>
                                </div>
                                <div className="rounded-xl border border-neutral-200 bg-white p-3 text-center dark:border-neutral-800 dark:bg-neutral-950">
                                    <Calendar className="mx-auto mb-1 text-neutral-500" size={16} />
                                    <p className="text-[10px] font-semibold uppercase text-neutral-500">Joined</p>
                                    <p className="text-[11px] font-medium text-neutral-900 dark:text-white">{new Date(member.createdAt || 0).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</p>
                                </div>
                            </div>

                            <div className="rounded-xl border border-dashed border-neutral-300 bg-neutral-50 p-4 dark:border-neutral-700 dark:bg-neutral-950">
                                <p className="mb-2 text-[10px] font-semibold uppercase text-neutral-500">Experience summary</p>
                                <p className="text-xs leading-relaxed text-neutral-600 dark:text-neutral-400">
                                    Dedicated {member.role} with {member.experienceYears || 0} years of industry experience.
                                    Successfully managed {member.currentWorkload || 0} active modules with a consistent {member.performanceScore || 50}% efficiency rating.
                                </p>
                            </div>

                            {taskId && (
                                <button onClick={handleDeleteTask} className="w-full py-2.5 bg-red-500 hover:bg-red-600 text-white rounded-xl font-bold transition-all text-sm">
                                    Delete Task
                                </button>
                            )}
                        </div>

                        <div className="flex gap-3 border-t border-neutral-200 bg-neutral-50 p-4 dark:border-neutral-800 dark:bg-neutral-900">
                            <button onClick={onClose} className="w-full rounded-lg border border-neutral-200 bg-white px-4 py-2.5 text-sm font-medium text-neutral-700 transition-colors hover:bg-neutral-100 dark:border-neutral-700 dark:bg-neutral-800 dark:text-neutral-200 dark:hover:bg-neutral-700">
                                Close
                            </button>
                            <button onClick={handleDeleteProfile} disabled={isDeleting} className="w-full rounded-lg border border-neutral-200 bg-red-500 px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-red-600 disabled:cursor-not-allowed disabled:opacity-60 dark:border-neutral-700 dark:bg-neutral-800 dark:text-neutral-200 dark:hover:bg-neutral-700">
                                {isDeleting ? "Deleting..." : "Delete Profile"}
                            </button>
                        </div>
                    </motion.div>
                </div>
            )}
        </AnimatePresence>,
        document.body
    );
};
