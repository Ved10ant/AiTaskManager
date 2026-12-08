export interface AdminMember {
    _id: string;
    name: string;
    email: string;
    role: string;
    skills?: string[];
    bio?: string;
    avatar?: string;
    experienceYears?: number;
    currentWorkload?: number;
    performanceScore?: number;
    availabilityStatus?: "available" | "busy";
    createdAt?: string;
}

export type MemberProfileData = Pick<AdminMember, "_id" | "name"> & Partial<Omit<AdminMember, "_id" | "name">>;

export interface TaskRequestRecord {
    _id: string;
    status: "pending" | "approved" | "rejected";
    task?: { title?: string; description?: string } | null;
    user?: { name?: string; email?: string } | null;
}
