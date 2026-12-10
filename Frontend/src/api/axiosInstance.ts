import axios from "axios"
import { getApiUrl } from "../config/env";

const API_URL = getApiUrl();

const axiosinstance = axios.create({
    baseURL: API_URL,
    headers: {
        "Content-Type": "application/json"
    }
})

axiosinstance.interceptors.request.use((config) => {
    try {
        const token = localStorage.getItem('token')
        if (token && config.headers) {
            config.headers.Authorization = `Bearer ${token}`
        }
    } catch (err) {
        console.error(err)
    }
    return config;
})

axiosinstance.interceptors.response.use(
    (response) => response,
    (error) => {
        const status = error?.response?.status;
        const requestUrl = error?.config?.url || "";
        const isAuthEntryEndpoint =
            requestUrl.includes("/auth/login") ||
            requestUrl.includes("/auth/register") ||
            requestUrl.includes("/auth/google");
        if (status === 401 && !isAuthEntryEndpoint) {
            try {
                localStorage.removeItem("token");
                localStorage.removeItem("user");
            } catch (err) {
                console.error(err)
            }
            if (typeof window !== "undefined" && window.location.pathname !== "/login") {
                window.location.href = "/login";
            }
        }
        return Promise.reject(error);
    }
);


export default axiosinstance