import axiosInstance from "../../../api/axiosInstance";
import { endPoints } from "../../../api/endpoints";
import type { User } from "../../../store/useUserStore";

export interface LoginPayload {
    email: string;
    password: string;
}

export interface RegisterPayload {
    name: string;
    email: string;
    password: string;
    role?: string;
    adminRegistrationSecret?: string;
    skills?: string[];
}

export interface GoogleAuthPayload {
    credential: string;
    skills?: string[];
}

export interface AuthResponse {
    user: User;
    token: string;
}

export interface UpdateProfilePayload {
    name?: string;
    skills?: string[];
    email?: string;
    bio?: string;
    availabilityStatus?: "available" | "busy";
}

export interface ChangePasswordPayload {
    currentPassword: string;
    newPassword: string;
}

export interface DeleteAccountPayload {
    password: string;
}

export const loginUser = async (payload: LoginPayload): Promise<AuthResponse> => {
    const res = await axiosInstance.post(endPoints.login, payload);
    return res.data;
};

export const registerUser = async (payload: RegisterPayload): Promise<AuthResponse> => {
    const res = await axiosInstance.post(endPoints.register, payload);
    return res.data;
};

export const googleAuthLogin = async (payload: GoogleAuthPayload): Promise<AuthResponse> => {
    const res = await axiosInstance.post(endPoints.googleAuth, payload);
    return res.data;
};

export const getProfile = async (): Promise<User> => {
    const res = await axiosInstance.get(endPoints.profile);
    return res.data;
};

export const updateProfile = async (payload: UpdateProfilePayload): Promise<User> => {
    const res = await axiosInstance.patch(endPoints.updateProfile, payload);
    return res.data;
};

export const changePassword = async (payload: ChangePasswordPayload): Promise<{ message: string }> => {
    const res = await axiosInstance.patch(endPoints.changePassword, payload);
    return res.data;
};

export const deleteAccount = async (payload: DeleteAccountPayload): Promise<{ message: string }> => {
    const res = await axiosInstance.delete(endPoints.deleteAccount, { data: payload });
    return res.data;
};