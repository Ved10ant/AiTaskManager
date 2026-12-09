export interface CandidateRecommendation {
    _id: string;
    name: string;
    email?: string;
    skills?: string[];
    availabilityStatus?: "available" | "busy";
    performanceScore?: number;
    currentWorkload?: number;
    score?: number;
    skillMatch?: number;
    workloadHours?: number;
    projectedWorkloadHours?: number;
}

export interface TaskAIInsights {
    requiredSkills: string[];
    difficulty: string;
    estimatedHours: number;
}

export interface AllocationRecommendation {
    candidate: CandidateRecommendation | null;
    candidates?: CandidateRecommendation[];
    score: number;
    reason?: string;
    aiInsights?: TaskAIInsights;
}
