import { useState } from "react";
import axios from "axios";
import toast from "react-hot-toast";
import { useNavigate } from "react-router-dom";
import { GoogleLogin } from "@react-oauth/google";
import { useAuth } from "../hooks/useAuth";

const hasGoogleClientId = Boolean(import.meta.env.VITE_GOOGLE_CLIENT_ID);

const LoginForm = () => {
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [submitting, setSubmitting] = useState(false);
    const { login, googleLogin } = useAuth();
    const navigate = useNavigate();

    const handleLogin = async (e: React.FormEvent) => {
        e.preventDefault();
        if (submitting) return;
        setSubmitting(true);
        try {
            await login(email.trim(), password);
            navigate("/dashboard");
        } catch (err: unknown) {
            const message =
                (axios.isAxiosError(err) ? err.response?.data?.message : undefined) ||
                (err instanceof Error ? err.message : undefined) ||
                "Login failed. Please check your credentials.";
            toast.error(message);
        } finally {
            setSubmitting(false);
        }
    };

    const handleGoogleSuccess = async (credential?: string) => {
        if (!credential) {
            toast.error("Google did not return a valid credential.");
            return;
        }
        if (submitting) return;
        setSubmitting(true);
        try {
            await googleLogin({ credential });
            toast.success("Signed in with Google");
            navigate("/dashboard");
        } catch (err: unknown) {
            const message =
                (axios.isAxiosError(err) ? err.response?.data?.message : undefined) ||
                (err instanceof Error ? err.message : undefined) ||
                "Google sign-in failed. Please try again.";
            toast.error(message);
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <div className="flex flex-col gap-5">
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
                    disabled={submitting}
                    className="mt-2 rounded-lg bg-blue-600 py-2.5 text-sm font-medium text-white transition-colors hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
                >
                    {submitting ? "Signing in..." : "Login"}
                </button>
            </form>

            {hasGoogleClientId && (
                <div className="flex flex-col gap-3">
                    <div className="flex items-center gap-3">
                        <div className="h-px flex-1 bg-neutral-200 dark:bg-neutral-800" />
                        <span className="text-xs font-medium uppercase tracking-wider text-neutral-400">or</span>
                        <div className="h-px flex-1 bg-neutral-200 dark:bg-neutral-800" />
                    </div>
                    <div className="flex justify-center">
                        <GoogleLogin
                            onSuccess={(res) => handleGoogleSuccess(res.credential)}
                            onError={() => toast.error("Google login failed")}
                        />
                    </div>
                </div>
            )}
        </div>
    );
};

export default LoginForm;
