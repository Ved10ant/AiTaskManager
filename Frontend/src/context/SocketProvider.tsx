import React, { useEffect, useMemo, useState } from "react";
import { io } from "socket.io-client";
import { useUserStore } from "../store/useUserStore";
import toast from "react-hot-toast";
import { SocketContext, type Notification } from "./SocketContext";

interface NotificationPayload {
    userId: string;
    message: string;
    type?: string;
}

export const SocketProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const userId = useUserStore((state) => state.user?._id ?? state.user?.id);
    const token = useUserStore((state) => state.token);
    const [isConnected, setIsConnected] = useState(false);
    const [notifications, setNotifications] = useState<Notification[]>([]);

    useEffect(() => {
        if (!userId || !token) return;

        const apiUrl = new URL(
            import.meta.env.VITE_API_URL || "http://localhost:5001/api",
            window.location.origin
        );
        const socketUrl = import.meta.env.VITE_SOCKET_URL || apiUrl.origin;
        const socket = io(socketUrl, {
            auth: { token },
        });

        socket.on("connect", () => setIsConnected(true));
        socket.on("disconnect", () => setIsConnected(false));
        socket.on("connect_error", (error) => {
            setIsConnected(false);
            console.error("Socket connection failed:", error.message);
        });
        socket.on("notification", (data: NotificationPayload) => {
            if (String(data.userId) !== String(userId) || typeof data.message !== "string") {
                return;
            }

            const notification: Notification = {
                id: crypto.randomUUID(),
                userId: String(userId),
                message: data.message,
                type: data.type || "general",
                timestamp: new Date(),
                read: false,
            };
            setNotifications((previous) => [notification, ...previous]);
            toast.success(data.message, { duration: 6000 });
        });

        return () => {
            socket.disconnect();
        };
    }, [userId, token]);

    const visibleNotifications = useMemo(
        () => notifications.filter((notification) => notification.userId === String(userId)),
        [notifications, userId]
    );
    const value = useMemo(() => ({
        isConnected,
        notifications: visibleNotifications,
        unreadCount: visibleNotifications.filter((notification) => !notification.read).length,
        clearNotifications: () => {
            setNotifications((previous) =>
                previous.filter((notification) => notification.userId !== String(userId))
            );
        },
        markAsRead: (id: string) => {
            setNotifications((previous) =>
                previous.map((notification) =>
                    notification.id === id ? { ...notification, read: true } : notification
                )
            );
        },
    }), [isConnected, visibleNotifications, userId]);

    return (
        <SocketContext.Provider value={value}>
            {children}
        </SocketContext.Provider>
    );
};
