import axiosInstance from "../../../api/axiosInstance";
import { endPoints } from "../../../api/endpoints";
import type { AdminMember, TaskRequestRecord } from "../types";

export const requestTaskClaim = async (taskId: string) => {
    const res = await axiosInstance.post(`${endPoints.tasks}/${taskId}/request`);
    return res.data;
};

export const fetchMembers = async (): Promise<AdminMember[]> => {
    const res = await axiosInstance.get(endPoints.members);
    return res.data;
};

export const fetchTaskRequests = async (): Promise<TaskRequestRecord[]> => {
    const res = await axiosInstance.get(endPoints.adminRequests);
    return res.data;
};

export const updateTaskRequestStatus = async (requestId: string, action: "approve" | "reject") => {
    const res = await axiosInstance.patch(`${endPoints.adminRequests}/${requestId}`, { action });
    return res.data;
};

export const deleteMemberProfile = async (memberId: string) => {
    const res = await axiosInstance.delete(`${endPoints.members}/${memberId}`);
    return res.data;
};