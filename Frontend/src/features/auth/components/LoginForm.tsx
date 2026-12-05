import { useState } from "react";
import axios from "axios";
import toast from "react-hot-toast";
import { loginUser } from "../services/authService";
import { useUserStore } from "../../../store/useUserStore";
import { useNavigate } from "react-router-dom";

const LoginForm = () => {
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const setAuth = useUserStore((state) => state.setAuth);
    const navigate = useNavigate();

    const handleLogin = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            const res = await loginUser({ email, password });
            setAuth(res.user, res.token);
            navigate("/dashboard");
        } catch (err: unknown) {
            const message =
                (axios.isAxiosError(err) ? err.response?.data?.message : undefined) ||
                (err instanceof Error ? err.message : undefined) ||
                "Login failed. Please check your credentials.";
            toast.error(message);
        }
    };

    return (
        <form onSubmit={handleLogin} className="flex flex-col gap-5">
            <div className="flex flex-col gap-1.5">
                <label htmlFor="login-email" className="text-sm font-medium text-neutral-700 dark:text-neutral-300">Email address</label>
                <input
                    id="login-email"
                    type="email"
                    placeholder="john@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="rounded-lg border border-neutral-300 bg-white px-3 py-2.5 text-sm text-neutral-900 placeholder:text-neutral-400 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20 dark:border-neutral-700 dark:bg-neutral-950 dark:text-white dark:placeholder:text-neutral-500"
                    required
                />
            </div>
            <div className="flex flex-col gap-1.5">
                <label htmlFor="login-password" className="text-sm font-medium text-neutral-700 dark:text-neutral-300">Password</label>
                <input
                    id="login-password"
                    type="password"
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="rounded-lg border border-neutral-300 bg-white px-3 py-2.5 text-sm text-neutral-900 placeholder:text-neutral-400 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20 dark:border-neutral-700 dark:bg-neutral-950 dark:text-white dark:placeholder:text-neutral-500"
                    required
                />
            </div>
            
            <button 
                type="submit"
                className="mt-2 rounded-lg bg-blue-600 py-2.5 text-sm font-medium text-white transition-colors hover:bg-blue-700"
            >
                Login
            </button>
        </form>
    );
};

export default LoginForm;
