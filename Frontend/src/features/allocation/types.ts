export interface CandidateRecommendation {
    _id: string;
    name: string;
    skills?: string[];
}

export interface TaskAIInsights {
    requiredSkills: string[];
    difficulty: string;
    estimatedHours: number;
}

export interface AllocationRecommendation {
    candidate: CandidateRecommendation;
    score: number;
    reason?: string;
    aiInsights?: TaskAIInsights;
}
