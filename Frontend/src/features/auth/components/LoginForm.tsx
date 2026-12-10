import { useState } from "react";
import axios from "axios";
import toast from "react-hot-toast";
import { useNavigate } from "react-router-dom";
import { GoogleLogin } from "@react-oauth/google";
import { useAuth } from "../hooks/useAuth";
import { getGoogleClientId } from "../../../config/env";

const hasGoogleClientId = Boolean(getGoogleClientId());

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
                    <label htmlFor="login-email" className="text-sm font-medium text-neutral-300">Email address</label>
                    <input
                        id="login-email"
                        type="email"
                        placeholder="john@example.com"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        className="rounded-xl border border-white/10 bg-white/[0.04] px-3.5 py-2.5 text-sm text-white placeholder:text-neutral-500 focus:border-[#f6c9c9]/60 focus:outline-none focus:ring-2 focus:ring-[#f6c9c9]/20 transition-colors"
                        required
                    />
                </div>
                <div className="flex flex-col gap-1.5">
                    <label htmlFor="login-password" className="text-sm font-medium text-neutral-300">Password</label>
                    <input
                        id="login-password"
                        type="password"
                        placeholder="••••••••"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        className="rounded-xl border border-white/10 bg-white/[0.04] px-3.5 py-2.5 text-sm text-white placeholder:text-neutral-500 focus:border-[#f6c9c9]/60 focus:outline-none focus:ring-2 focus:ring-[#f6c9c9]/20 transition-colors"
                        required
                    />
                </div>

                <button
                    type="submit"
                    disabled={submitting}
                    className="mt-2 rounded-xl bg-white py-2.5 text-sm font-semibold text-neutral-950 transition-colors hover:bg-neutral-200 disabled:cursor-not-allowed disabled:opacity-60"
                >
                    {submitting ? "Signing in..." : "Login"}
                </button>
            </form>

            {hasGoogleClientId && (
                <div className="flex flex-col gap-3">
                    <div className="flex items-center gap-3">
                        <div className="h-px flex-1 bg-white/10" />
                        <span className="text-xs font-medium uppercase tracking-wider text-neutral-500">or</span>
                        <div className="h-px flex-1 bg-white/10" />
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
