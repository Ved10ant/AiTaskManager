import axiosinstance from "../../../api/axiosInstance";
import { endPoints } from "../../../api/endpoints";
import type { AllocationRecommendation } from "../types";

export const allocateTask = async (taskId: string): Promise<AllocationRecommendation> => {
    const res = await axiosinstance.post(endPoints.assignedTask, { taskId })
    return res.data
}

export const assignTask = async (taskid: string, candidateId: string): Promise<unknown> => {
    const res = await axiosinstance.post(endPoints.assignedTask, { taskid, candidateId })
    return res.data
}

export const getBestCandidate = async (taskId: string): Promise<AllocationRecommendation> => {
    const res = await axiosinstance.get(`${endPoints.bestCandidate}/${taskId}`)
    return res.data
}