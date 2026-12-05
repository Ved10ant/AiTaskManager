import { createContext, useContext } from "react";

export interface Notification {
    id: string;
    userId: string;
    message: string;
    type: string;
    timestamp: Date;
    read: boolean;
}

interface SocketContextType {
    isConnected: boolean;
    notifications: Notification[];
    unreadCount: number;
    clearNotifications: () => void;
    markAsRead: (id: string) => void;
}

export const SocketContext = createContext<SocketContextType>({
    isConnected: false,
    notifications: [],
    unreadCount: 0,
    clearNotifications: () => {},
    markAsRead: () => {},
});

export const useSocket = () => useContext(SocketContext);
