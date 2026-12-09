import { useEffect, useState } from "react";
import { fetchMembers } from "../services/adminService";
import { Users, ChevronRight, Search } from "lucide-react";
import { MemberProfileModal } from "./MemberProfileModal";
import type { AdminMember } from "../types";

export const AdminMembers = () => {
    const [members, setMembers] = useState<AdminMember[]>([]);
    const [loading, setLoading] = useState(true);
    const [selectedMember, setSelectedMember] = useState<AdminMember | null>(null);
    const [showModal, setShowModal] = useState(false);
    const [search, setSearch] = useState("");

    useEffect(() => {
        fetchMembers()
            .then(data => setMembers(data))
            .catch(err => console.error("Failed to fetch members", err))
            .finally(() => setLoading(false));
    }, []);

    if (loading) return <div className="animate-pulse rounded-xl border border-neutral-200 bg-white p-5 text-sm text-neutral-500 dark:border-neutral-800 dark:bg-neutral-900">Loading members...</div>;
    const filteredMembers = members.filter((member) =>
        `${member.name} ${member.email}`.toLowerCase().includes(search.trim().toLowerCase())
    );

    return (
        <div className="rounded-xl border border-neutral-200 bg-white p-5 shadow-sm dark:border-neutral-800 dark:bg-neutral-900">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                <h2 className="flex items-center gap-2 text-base font-semibold">
                    <Users size={18} className="text-neutral-500" />
                    Team members
                </h2>
                <label className="relative block w-full sm:max-w-56">
                    <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400" />
                    <input
                        type="search"
                        value={search}
                        onChange={(event) => setSearch(event.target.value)}
                        placeholder="Search members"
                        aria-label="Search members"
                        className="w-full rounded-lg border border-neutral-200 bg-white py-2 pl-9 pr-3 text-sm text-neutral-900 placeholder:text-neutral-400 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20 dark:border-neutral-700 dark:bg-neutral-950 dark:text-white dark:placeholder:text-neutral-500"
                    />
                </label>
            </div>
            <div className="space-y-3 sm:hidden">
                {filteredMembers.map((member) => (
                    <article key={member._id} className="rounded-lg border border-neutral-200 bg-white p-4 dark:border-neutral-800 dark:bg-neutral-950">
                        <div className="flex items-start justify-between gap-3">
                            <div className="min-w-0">
                                <h3 className="break-words font-medium text-neutral-900 dark:text-white">{member.name}</h3>
                                <p className="break-all text-sm text-neutral-600 dark:text-neutral-400">{member.email}</p>
                            </div>
                            <button
                                onClick={() => { setSelectedMember(member); setShowModal(true); }}
                                aria-label={`View ${member.name}'s profile`}
                                className="shrink-0 rounded-lg p-2 text-neutral-500 transition-colors hover:bg-neutral-100 hover:text-neutral-900 dark:hover:bg-neutral-800 dark:hover:text-white"
                            >
                                <ChevronRight size={18} />
                            </button>
                        </div>
                        <div className="mt-3 flex flex-wrap items-center gap-2 text-xs">
                            <span className="rounded-full border border-neutral-200 bg-neutral-100 px-2 py-1 font-medium capitalize text-neutral-700 dark:border-neutral-700 dark:bg-neutral-800 dark:text-neutral-300">
                                {(member.role || "employee").toUpperCase()}
                            </span>
                            <span className="text-neutral-600 dark:text-neutral-400">
                                {member.currentWorkload ?? 0} tasks
                            </span>
                        </div>
                    </article>
                ))}
                {filteredMembers.length === 0 && (
                    <p className="py-8 text-center text-sm text-neutral-500">No team members match your search.</p>
                )}
            </div>
            <div className="hidden overflow-x-auto sm:block">
                <table className="w-full min-w-[560px] text-left text-sm">
                    <thead className="border-b border-neutral-200 text-xs uppercase tracking-wide text-neutral-500 dark:border-neutral-800 dark:text-neutral-400">
                        <tr>
                            <th className="px-3 py-3 font-medium">Name</th>
                            <th className="px-3 py-3 font-medium">Email</th>
                            <th className="px-3 py-3 font-medium">Role</th>
                            <th className="px-3 py-3 font-medium">Tasks</th>
                            <th className="px-3 py-3 text-right font-medium">Profile</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-neutral-100 dark:divide-neutral-800">
                        {filteredMembers.map(member => (
                            <tr key={member._id} className="transition-colors hover:bg-neutral-50 dark:hover:bg-neutral-800/50">
                                <td className="px-3 py-3 font-medium text-neutral-900 dark:text-white">{member.name}</td>
                                <td className="px-3 py-3 text-neutral-600 dark:text-neutral-400">{member.email}</td>
                                <td className="px-3 py-3">
                                    <span className="rounded-full border border-neutral-200 bg-neutral-100 px-2 py-1 text-xs font-medium capitalize text-neutral-700 dark:border-neutral-700 dark:bg-neutral-800 dark:text-neutral-300">
                                        {(member.role || "employee").toUpperCase()}
                                    </span>
                                </td>
                                <td className="px-3 py-3 text-neutral-600 dark:text-neutral-400">{member.currentWorkload ?? 0}</td>
                                <td className="px-3 py-3 text-right">
                                    <button 
                                        onClick={() => { setSelectedMember(member); setShowModal(true); }}
                                        aria-label={`View ${member.name}'s profile`}
                                        className="rounded-lg p-2 text-neutral-500 transition-colors hover:bg-neutral-100 hover:text-neutral-900 dark:hover:bg-neutral-800 dark:hover:text-white"
                                    >
                                        <ChevronRight size={18} />
                                    </button>
                                </td>
                            </tr>
                        ))}
                        {filteredMembers.length === 0 && (
                            <tr><td colSpan={5} className="px-3 py-8 text-center text-sm text-neutral-500">No team members match your search.</td></tr>
                        )}
                    </tbody>
                </table>
            </div>

            <MemberProfileModal 
                isOpen={showModal} 
                onClose={() => setShowModal(false)} 
                member={selectedMember} 
            />
        </div>
    );
};
