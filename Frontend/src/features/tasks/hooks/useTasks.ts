import { useState, useEffect, useCallback } from "react";
import * as taskservices from "../services/taskService"

export const useTasks = () => {
    const [tasks, setTasks] = useState<any[]>([])
    const [error, setError] = useState<any>()
    const [loading, setLoading] = useState<any>(false)

    const loadData = useCallback(async () => {
        setLoading(true)
        setError(null)
        try {
            const taskData = await taskservices.fetchTasks()
            setTasks(taskData)
        } catch (error) {
            setError(error)
        } finally {
            setLoading(false)
        }
    }, [])

    useEffect(() => {
        loadData()
    }, [loadData])

    const createTask = async (payload: any) => {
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

    const updateTask = async (id: string, payload: any) => {
        const updatedTask = await taskservices.updateTask(id, payload)
        await loadData()
        return updatedTask
    }

    const updateTaskStatus = async (id: string, status: "pending" | "in-progress" | "completed") => {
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