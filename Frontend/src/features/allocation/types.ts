export interface CandidateRecommendation {
    _id: string;
    name: string;
    skills?: string[];
    availabilityStatus?: "available" | "busy";
    performanceScore?: number;
    currentWorkload?: number;
}

export interface TaskAIInsights {
    requiredSkills: string[];
    difficulty: string;
    estimatedHours: number;
}

export interface AllocationRecommendation {
    candidate: CandidateRecommendation | null;
    score: number;
    reason?: string;
    aiInsights?: TaskAIInsights;
}
