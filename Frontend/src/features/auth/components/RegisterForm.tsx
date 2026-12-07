import { useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import { motion, AnimatePresence } from "framer-motion";
import { Sparkles, Code, Cpu, Terminal, Palette, Database, Layers } from "lucide-react";
import { GoogleLogin } from "@react-oauth/google";
import { useAuth } from "../hooks/useAuth";

const hasGoogleClientId = Boolean(import.meta.env.VITE_GOOGLE_CLIENT_ID);

const SKILL_OPTIONS = [
    { id: "mern", label: "MERN Stack", icon: <Layers size={14} /> },
    { id: "frontend", label: "Frontend", icon: <Palette size={14} /> },
    { id: "backend", label: "Backend", icon: <Terminal size={14} /> },
    { id: "python", label: "Python", icon: <Cpu size={14} /> },
    { id: "java", label: "Java", icon: <Terminal size={14} /> },
    { id: "flutter", label: "Flutter", icon: <Layers size={14} /> },
    { id: "mongo", label: "MongoDB", icon: <Database size={14} /> },
    { id: "react", label: "React", icon: <Code size={14} /> },
];

const RegisterForm = () => {
    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [adminRegistrationSecret, setAdminRegistrationSecret] = useState("");
    const [role, setRole] = useState("employee");
    const [selectedSkills, setSelectedSkills] = useState<string[]>([]);
    const [submitting, setSubmitting] = useState(false);
    const { register, googleLogin } = useAuth();
    const navigate = useNavigate();

    const toggleSkill = (skill: string) => {
        setSelectedSkills(prev =>
            prev.includes(skill) ? prev.filter(s => s !== skill) : [...prev, skill]
        );
    };

    const handleRegister = async (e: React.FormEvent) => {
        e.preventDefault();
        if (submitting) return;
        if (password.length < 8) {
            toast.error("Password must be at least 8 characters long.");
            return;
        }
        setSubmitting(true);
        try {
            await register({
                name: name.trim(),
                email: email.trim(),
                password,
                role,
                ...(role === "admin" ? { adminRegistrationSecret } : {}),
                skills: role === "employee" ? selectedSkills : []
            });
            navigate("/dashboard");
        } catch (err: unknown) {
            const message =
                (axios.isAxiosError(err) ? err.response?.data?.message : undefined) ||
                (err instanceof Error ? err.message : undefined) ||
                "Registration failed. Please try again.";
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
            await googleLogin({
                credential,
                skills: selectedSkills,
            });
            toast.success("Account ready! Signed in with Google");
            navigate("/dashboard");
        } catch (err: unknown) {
            const message =
                (axios.isAxiosError(err) ? err.response?.data?.message : undefined) ||
                (err instanceof Error ? err.message : undefined) ||
                "Google sign-up failed. Please try again.";
            toast.error(message);
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <div className="flex flex-col gap-6">
            <form onSubmit={handleRegister} className="flex flex-col gap-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="flex flex-col gap-1.5">
                        <label htmlFor="register-name" className="text-sm font-medium text-neutral-700 dark:text-neutral-300">Full name</label>
                        <input
                            id="register-name"
                            placeholder="John Doe"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            className="rounded-lg border border-neutral-300 bg-white px-3 py-2.5 text-sm text-neutral-900 placeholder:text-neutral-400 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20 dark:border-neutral-700 dark:bg-neutral-950 dark:text-white dark:placeholder:text-neutral-500"
                            required
                        />
                    </div>
                    <div className="flex flex-col gap-1.5">
                        <label htmlFor="register-email" className="text-sm font-medium text-neutral-700 dark:text-neutral-300">Email address</label>
                        <input
                            id="register-email"
                            type="email"
                            placeholder="john@example.com"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            className="rounded-lg border border-neutral-300 bg-white px-3 py-2.5 text-sm text-neutral-900 placeholder:text-neutral-400 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20 dark:border-neutral-700 dark:bg-neutral-950 dark:text-white dark:placeholder:text-neutral-500"
                            required
                        />
                    </div>
                </div>

                <div className="flex flex-col gap-1.5">
                    <label htmlFor="register-password" className="text-sm font-medium text-neutral-700 dark:text-neutral-300">Password</label>
                    <input
                        id="register-password"
                        type="password"
                        placeholder="••••••••"
                        minLength={8}
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        className="rounded-lg border border-neutral-300 bg-white px-3 py-2.5 text-sm text-neutral-900 placeholder:text-neutral-400 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20 dark:border-neutral-700 dark:bg-neutral-950 dark:text-white dark:placeholder:text-neutral-500"
                        required
                    />
                    <p className="text-xs text-neutral-500">Minimum 8 characters.</p>
                </div>

                {/* Role & Skills Selection (Skills only for employees) */}
                <div className="flex flex-col space-y-4">
                    <div className="flex flex-col gap-1.5">
                        <label htmlFor="register-role" className="text-sm font-medium text-neutral-700 dark:text-neutral-300">Account role</label>
                        <select
                            id="register-role"
                            value={role}
                            onChange={(e) => setRole(e.target.value)}
                            className="rounded-lg border border-neutral-300 bg-white px-3 py-2.5 text-sm text-neutral-900 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20 dark:border-neutral-700 dark:bg-neutral-950 dark:text-white"
                        >
                            <option value="employee">Employee / Developer</option>
                            <option value="admin">Administrator (Restricted)</option>
                        </select>
                    </div>

                    {role === "admin" && (
                        <div className="flex flex-col gap-1.5">
                            <label htmlFor="register-admin-secret" className="text-sm font-medium text-neutral-700 dark:text-neutral-300">
                                Administrator registration key
                            </label>
                            <input
                                id="register-admin-secret"
                                type="password"
                                value={adminRegistrationSecret}
                                onChange={(e) => setAdminRegistrationSecret(e.target.value)}
                                autoComplete="off"
                                className="rounded-lg border border-neutral-300 bg-white px-3 py-2.5 text-sm text-neutral-900 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20 dark:border-neutral-700 dark:bg-neutral-950 dark:text-white"
                                required
                            />
                        </div>
                    )}

                    <AnimatePresence>
                        {role === 'employee' && (
                            <motion.div
                                initial={{ height: 0, opacity: 0 }}
                                animate={{ height: 'auto', opacity: 1 }}
                                exit={{ height: 0, opacity: 0 }}
                                className="overflow-hidden rounded-xl border border-neutral-200 bg-neutral-50 p-4 dark:border-neutral-800 dark:bg-neutral-950"
                            >
                                <label className="mb-3 flex items-center gap-1.5 text-xs font-semibold text-neutral-700 dark:text-neutral-300">
                                    <Sparkles size={14} /> Skills
                                </label>
                                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                                    {SKILL_OPTIONS.map((skill) => (
                                        <button
                                            key={skill.id}
                                            type="button"
                                            onClick={() => toggleSkill(skill.label)}
                                            className={`flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-bold transition-all border ${selectedSkills.includes(skill.label)
                                                ? "border-blue-300 bg-blue-50 text-blue-700 dark:border-blue-800 dark:bg-blue-950/40 dark:text-blue-300"
                                                : "border-neutral-200 bg-white text-neutral-600 hover:bg-neutral-100 dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-400 dark:hover:bg-neutral-800"
                                                }`}
                                        >
                                            <span className={selectedSkills.includes(skill.label) ? "text-blue-600 dark:text-blue-400" : "text-neutral-400"}>
                                                {skill.icon}
                                            </span>
                                            {skill.label}
                                        </button>
                                    ))}
                                </div>
                                <p className="mt-3 text-xs text-neutral-500">These skills help match you with relevant tasks.</p>
                            </motion.div>
                        )}
                    </AnimatePresence>
                </div>

                <button
                    type="submit"
                    disabled={submitting}
                    className="mt-2 rounded-lg bg-blue-600 py-2.5 text-sm font-medium text-white transition-colors hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
                >
                    {submitting ? "Creating account..." : "Create account"}
                </button>
            </form>

            {hasGoogleClientId && role === "employee" && (
                <div className="flex flex-col gap-3">
                    <div className="flex items-center gap-3">
                        <div className="h-px flex-1 bg-neutral-200 dark:bg-neutral-800" />
                        <span className="text-xs font-medium uppercase tracking-wider text-neutral-400">or</span>
                        <div className="h-px flex-1 bg-neutral-200 dark:bg-neutral-800" />
                    </div>
                    <div className="flex justify-center">
                        <GoogleLogin
                            text="signup_with"
                            onSuccess={(res) => handleGoogleSuccess(res.credential)}
                            onError={() => toast.error("Google sign-up failed")}
                        />
                    </div>
                </div>
            )}
        </div>
    );
};

export default RegisterForm;
