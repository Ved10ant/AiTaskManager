import { Users } from "lucide-react";
import { AdminMembers } from "../features/admin/components/AdminMembers";

export default function TeamMemberList() {
    return (
        <div className="space-y-6">
            <header>
                <div className="mb-2 flex items-center gap-2 text-sm font-medium text-neutral-500 dark:text-neutral-400">
                    <Users size={16} aria-hidden="true" />
                    Team
                </div>
                <h1 className="text-2xl font-semibold tracking-tight text-neutral-900 dark:text-white sm:text-3xl">
                    Members
                </h1>
                <p className="mt-2 text-sm text-neutral-500 dark:text-neutral-400">
                    View team members, roles, and task counts.
                </p>
            </header>
            <AdminMembers />
        </div>
    );
}