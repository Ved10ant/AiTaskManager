import axiosinstance from "../../../api/axiosInstance";
import { endPoints } from "../../../api/endpoints";
import type { TaskMutation, TaskRecord, TaskStatus } from "../types";

export const fetchTasks = async (includeDeleted = false): Promise<TaskRecord[]> => {
    const res = await axiosinstance.get(endPoints.tasks, {
        params: includeDeleted ? { includeDeleted: true } : undefined,
    })
    return res.data;
}

export const createTask = async (payload: TaskMutation): Promise<TaskRecord> => {
    const res = await axiosinstance.post(endPoints.tasks, payload)
    return res.data
}

export const updateTask = async (id: string, payload: Partial<TaskMutation>): Promise<TaskRecord> => {
    const res = await axiosinstance.patch(`${endPoints.tasks}/${id}`, payload)
    return res.data
}

export const deleteTask = async (id: string) => {
    const res = await axiosinstance.delete(`${endPoints.tasks}/${id}`)
    return res.data
}

export const updateTaskStatus = async (id: string, status: TaskStatus): Promise<TaskRecord> => {
    const res = await axiosinstance.put(`${endPoints.tasks}/${id}/status`, { status });
    return res.data;
};