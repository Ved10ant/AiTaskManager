export type TaskStatus = "pending" | "in-progress" | "completed";

export interface AssignedEmployee {
    _id: string;
    id?: string;
    name: string;
    email?: string;
    skills?: string[];
    currentWorkload?: number;
    performanceScore?: number;
    availabilityStatus?: "available" | "busy";
}

export interface TaskRecord {
    _id: string;
    id?: string;
    title: string;
    name?: string;
    description?: string;
    requiredSkills?: string[];
    deadline?: string | Date | null;
    dueDate?: string | Date | null;
    priority?: string;
    status?: string;
    isDeleted?: boolean;
    assignedTo?: AssignedEmployee | null;
    assignee?: AssignedEmployee | null;
    assigneeName?: string;
    assigneeEmail?: string;
    createdAt?: string;
    createdBy?: string;
}

export interface TaskMutation {
    title: string;
    description: string;
    requiredSkills: string[];
    deadline: string;
    priority: string;
    status?: TaskStatus;
}

export interface CandidateRecommendation {
    _id: string;
    name: string;
    email: string;
    skills: string[];
    availabilityStatus: string;
    performanceScore?: number;
}

export interface AllocationRecommendation {
    candidate: CandidateRecommendation;
    candidates: (CandidateRecommendation & {
        score: number;
        skillMatch: number;
        workloadHours: number;
        projectedWorkloadHours: number;
    })[];
    score: number;
    aiInsights?: {
        requiredSkills: string[];
        difficulty: string;
        estimatedHours: number;
    };
    reason?: string;
}