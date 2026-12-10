import { useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import { motion, AnimatePresence } from "framer-motion";
import {
    Sparkles,
    Code,
    Cpu,
    Terminal,
    Palette,
    Database,
    Layers,
    ChevronRight,
    ChevronLeft,
    Cloud,
    Box,
    Braces,
    Server,
    Globe,
    Layout,
} from "lucide-react";
import { GoogleLogin } from "@react-oauth/google";
import { useAuth } from "../hooks/useAuth";
import JellyRadio, { type JellyRadioItemObj } from "../../../components/shared/JellyRadio";
import { getGoogleClientId } from "../../../config/env";

const hasGoogleClientId = Boolean(getGoogleClientId());

const SKILL_OPTIONS: JellyRadioItemObj[] = [
    { value: "MERN Stack", label: "MERN Stack", icon: <Layers size={14} /> },
    { value: "Frontend", label: "Frontend", icon: <Palette size={14} /> },
    { value: "Backend", label: "Backend", icon: <Terminal size={14} /> },
    { value: "React", label: "React", icon: <Code size={14} /> },
    { value: "TypeScript", label: "TypeScript", icon: <Braces size={14} /> },
    { value: "Node.js", label: "Node.js", icon: <Server size={14} /> },
    { value: "Express", label: "Express", icon: <Globe size={14} /> },
    { value: "Next.js", label: "Next.js", icon: <Layout size={14} /> },
    { value: "Python", label: "Python", icon: <Cpu size={14} /> },
    { value: "Java", label: "Java", icon: <Terminal size={14} /> },
    { value: "Flutter", label: "Flutter", icon: <Layers size={14} /> },
    { value: "MongoDB", label: "MongoDB", icon: <Database size={14} /> },
    { value: "Tailwind CSS", label: "Tailwind", icon: <Palette size={14} /> },
    { value: "Docker", label: "Docker", icon: <Box size={14} /> },
    { value: "AWS", label: "AWS", icon: <Cloud size={14} /> },
    { value: "UI/UX Design", label: "UI/UX", icon: <Sparkles size={14} /> },
];

const slideVariants = {
    enter: (direction: number) => ({
        x: direction > 0 ? 48 : -48,
        opacity: 0,
    }),
    center: {
        x: 0,
        opacity: 1,
    },
    exit: (direction: number) => ({
        x: direction > 0 ? -48 : 48,
        opacity: 0,
    }),
};

const RegisterForm = () => {
    const [step, setStep] = useState<1 | 2>(1);
    const [direction, setDirection] = useState(1);
    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [adminRegistrationSecret, setAdminRegistrationSecret] = useState("");
    const [role, setRole] = useState("employee");
    const [selectedSkills, setSelectedSkills] = useState<string[]>([]);
    const [submitting, setSubmitting] = useState(false);
    const { register, googleLogin } = useAuth();
    const navigate = useNavigate();

    const validateStepOne = () => {
        if (!name.trim()) {
            toast.error("Please enter your full name.");
            return false;
        }
        if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
            toast.error("Please enter a valid email address.");
            return false;
        }
        if (password.length < 8) {
            toast.error("Password must be at least 8 characters long.");
            return false;
        }
        if (role === "admin" && !adminRegistrationSecret) {
            toast.error("Administrator registration key is required.");
            return false;
        }
        return true;
    };

    const goToSkillsStep = () => {
        if (!validateStepOne()) return;
        setDirection(1);
        setStep(2);
    };

    const goBackToDetails = () => {
        setDirection(-1);
        setStep(1);
    };

    const submitRegistration = async () => {
        if (submitting) return;
        if (!validateStepOne()) {
            if (step === 2) {
                setDirection(-1);
                setStep(1);
            }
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
                skills: role === "employee" ? selectedSkills : [],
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

    const handleFormSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        await submitRegistration();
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
        <div className="flex flex-col gap-5">
            {/* Step Progress Header */}
            {role === "employee" && (
                <div className="flex items-center justify-between text-xs text-neutral-400">
                    <span className="font-medium text-neutral-300">
                        Step {step} of 2 — {step === 1 ? "Account details" : "Select your skills"}
                    </span>
                    <div className="flex items-center gap-1.5">
                        <span className={`h-1.5 w-6 rounded-full transition-colors ${step === 1 ? "bg-white" : "bg-white/25"}`} />
                        <span className={`h-1.5 w-6 rounded-full transition-colors ${step === 2 ? "bg-white" : "bg-white/25"}`} />
                    </div>
                </div>
            )}

            <form onSubmit={handleFormSubmit} className="overflow-hidden">
                <AnimatePresence mode="wait" custom={direction}>
                    {step === 1 ? (
                        <motion.div
                            key="register-step-1"
                            custom={direction}
                            variants={slideVariants}
                            initial="enter"
                            animate="center"
                            exit="exit"
                            transition={{ duration: 0.24, ease: "easeOut" }}
                            className="flex flex-col gap-5"
                        >
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div className="flex flex-col gap-1.5">
                                    <label htmlFor="register-name" className="text-sm font-medium text-neutral-300">Full name</label>
                                    <input
                                        id="register-name"
                                        placeholder="John Doe"
                                        value={name}
                                        onChange={(e) => setName(e.target.value)}
                                        className="rounded-xl border border-white/10 bg-white/[0.04] px-3.5 py-2.5 text-sm text-white placeholder:text-neutral-500 focus:border-[#f6c9c9]/60 focus:outline-none focus:ring-2 focus:ring-[#f6c9c9]/20 transition-colors"
                                        required
                                    />
                                </div>
                                <div className="flex flex-col gap-1.5">
                                    <label htmlFor="register-email" className="text-sm font-medium text-neutral-300">Email address</label>
                                    <input
                                        id="register-email"
                                        type="email"
                                        placeholder="john@example.com"
                                        value={email}
                                        onChange={(e) => setEmail(e.target.value)}
                                        className="rounded-xl border border-white/10 bg-white/[0.04] px-3.5 py-2.5 text-sm text-white placeholder:text-neutral-500 focus:border-[#f6c9c9]/60 focus:outline-none focus:ring-2 focus:ring-[#f6c9c9]/20 transition-colors"
                                        required
                                    />
                                </div>
                            </div>

                            <div className="flex flex-col gap-1.5">
                                <label htmlFor="register-password" className="text-sm font-medium text-neutral-300">Password</label>
                                <input
                                    id="register-password"
                                    type="password"
                                    placeholder="••••••••"
                                    minLength={8}
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    className="rounded-xl border border-white/10 bg-white/[0.04] px-3.5 py-2.5 text-sm text-white placeholder:text-neutral-500 focus:border-[#f6c9c9]/60 focus:outline-none focus:ring-2 focus:ring-[#f6c9c9]/20 transition-colors"
                                    required
                                />
                                <p className="text-xs text-neutral-500">Minimum 8 characters.</p>
                            </div>

                            <div className="flex flex-col gap-1.5">
                                <label htmlFor="register-role" className="text-sm font-medium text-neutral-300">Account role</label>
                                <select
                                    id="register-role"
                                    value={role}
                                    onChange={(e) => {
                                        const nextRole = e.target.value;
                                        setRole(nextRole);
                                        if (nextRole !== "employee") {
                                            setStep(1);
                                        }
                                    }}
                                    className="rounded-xl border border-white/10 bg-[#1a1724] px-3.5 py-2.5 text-sm text-white focus:border-[#f6c9c9]/60 focus:outline-none focus:ring-2 focus:ring-[#f6c9c9]/20 transition-colors"
                                >
                                    <option value="employee">Employee / Developer</option>
                                    <option value="admin">Administrator (Restricted)</option>
                                </select>
                            </div>

                            {role === "admin" && (
                                <div className="flex flex-col gap-1.5">
                                    <label htmlFor="register-admin-secret" className="text-sm font-medium text-neutral-300">
                                        Administrator registration key
                                    </label>
                                    <input
                                        id="register-admin-secret"
                                        type="password"
                                        value={adminRegistrationSecret}
                                        onChange={(e) => setAdminRegistrationSecret(e.target.value)}
                                        autoComplete="off"
                                        className="rounded-xl border border-white/10 bg-white/[0.04] px-3.5 py-2.5 text-sm text-white focus:border-[#f6c9c9]/60 focus:outline-none focus:ring-2 focus:ring-[#f6c9c9]/20 transition-colors"
                                        required
                                    />
                                </div>
                            )}

                            <div className="mt-1 flex sm:flex-row gap-3">
                                {role === "employee" && (
                                    <button
                                        type="button"
                                        onClick={goToSkillsStep}
                                        disabled={submitting}
                                        className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-white/15 bg-white/[0.06] py-2.5 px-5 text-sm font-semibold text-white transition-colors hover:bg-white/[0.12] disabled:cursor-not-allowed disabled:opacity-60"
                                    >
                                        Next: Skills
                                        <ChevronRight size={16} />
                                    </button>
                                )}
                            </div>
                        </motion.div>
                    ) : (
                        <motion.div
                            key="register-step-2"
                            custom={direction}
                            variants={slideVariants}
                            initial="enter"
                            animate="center"
                            exit="exit"
                            transition={{ duration: 0.24, ease: "easeOut" }}
                            className="flex flex-col gap-5"
                        >
                            <div className="flex items-center justify-between">
                                <div>
                                    <h3 className="text-sm font-semibold text-white flex items-center gap-1.5">
                                        <Sparkles size={15} className="text-[#f6c9c9]" />
                                        Pick your skills
                                    </h3>
                                    <p className="text-xs text-neutral-400 mt-0.5">
                                        Select multiple skills to help match you with relevant tasks.
                                    </p>
                                </div>
                                <span className="rounded-full border border-white/10 bg-white/[0.05] px-2.5 py-1 text-xs font-medium text-neutral-300">
                                    {selectedSkills.length} selected
                                </span>
                            </div>

                            <JellyRadio
                                items={SKILL_OPTIONS}
                                multiple
                                selectedValues={selectedSkills}
                                onMultiChange={setSelectedSkills}
                                chipColor="#27272a"
                                activeColor="#f5f5f5"
                                textColor="#f5f5f5"
                                activeTextColor="#18181b"
                                size="md"
                                gap={8}
                                radius={18}
                                swell={0.2}
                                barge={6}
                                shrink={0.05}
                                jelly={1}
                                bounce={0.25}
                                stagger={22}
                                stiffness={580}
                                className="grid grid-cols-2 gap-2.5 sm:grid-cols-3"
                            />

                            <div className="mt-2 flex flex-col sm:flex-row gap-3">
                                <button
                                    type="button"
                                    onClick={goBackToDetails}
                                    disabled={submitting}
                                    className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-white/15 bg-white/[0.06] py-2.5 px-5 text-sm font-semibold text-white transition-colors hover:bg-white/[0.12] disabled:cursor-not-allowed disabled:opacity-60"
                                >
                                    <ChevronLeft size={16} />
                                    Back
                                </button>
                                <button
                                    type="submit"
                                    disabled={submitting}
                                    className="flex-1 rounded-xl bg-white py-2.5 px-4 text-sm font-semibold text-neutral-950 transition-colors hover:bg-neutral-200 disabled:cursor-not-allowed disabled:opacity-60"
                                >
                                    {submitting ? "Creating account..." : "Create account"}
                                </button>
                            </div>
                        </motion.div>
                    )}
                </AnimatePresence>
            </form>

            {hasGoogleClientId && role === "employee" && step === 1 && (
                <div className="flex flex-col gap-3">
                    <div className="flex items-center gap-3">
                        <div className="h-px flex-1 bg-white/10" />
                        <span className="text-xs font-medium uppercase tracking-wider text-neutral-500">or</span>
                        <div className="h-px flex-1 bg-white/10" />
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
