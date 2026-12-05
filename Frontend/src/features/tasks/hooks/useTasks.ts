import { useState, useEffect, useCallback } from "react";
import * as taskservices from "../services/taskService"
import type { TaskMutation, TaskRecord, TaskStatus } from "../types";

export const useTasks = (includeDeleted = false) => {
    const [tasks, setTasks] = useState<TaskRecord[]>([])
    const [error, setError] = useState<unknown>(null)
    const [loading, setLoading] = useState(false)

    const loadData = useCallback(async () => {
        setLoading(true)
        setError(null)
        try {
            const taskData = await taskservices.fetchTasks(includeDeleted)
            setTasks(taskData)
        } catch (error) {
            setError(error)
        } finally {
            setLoading(false)
        }
    }, [includeDeleted])

    useEffect(() => {
        loadData()
    }, [loadData])

    const createTask = async (payload: TaskMutation) => {
        setLoading(true)
        try {
            const createdTask = await taskservices.createTask(payload)
            await loadData()
            return createdTask
        } catch (error) {
            setError(error)
            throw error; // Rethrow so the UI can catch it
        } finally {
            setLoading(false)
        }
    }

    const updateTask = async (id: string, payload: Partial<TaskMutation>) => {
        const updatedTask = await taskservices.updateTask(id, payload)
        await loadData()
        return updatedTask
    }

    const updateTaskStatus = async (id: string, status: TaskStatus) => {
        const updatedTask = await taskservices.updateTaskStatus(id, status)
        setTasks((prev) => prev.map((t) => (t._id === id ? updatedTask : t)))
        return updatedTask
    }

    const deletTask = async (id: string) => {
        await taskservices.deleteTask(id)
        await loadData()
    }

    return {
        tasks,
        error,
        loading,
        loadData,
        createTask,
        updateTask,
        updateTaskStatus,
        deletTask
    }
}