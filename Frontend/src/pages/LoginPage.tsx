import { Link } from "react-router-dom";
import { ChevronRight, Sparkles } from "lucide-react";
import LoginForm from "../features/auth/components/LoginForm";
import DotGrid from "../components/layout/DotGrid";

const LoginPage = () => {
    return (
        <div className="relative min-h-screen overflow-hidden bg-[#100e14] text-white">
            {/* Interactive DotGrid Background */}
            <div className="pointer-events-none fixed inset-0 z-0">
                <DotGrid
                    baseColor="#3a3446"
                    activeColor="#f6c9c9"
                    shape="circle"
                    dotSize={3}
                    gap={7}
                    proximity={80}
                    strength={0.4}
                    bounce={0.2}
                    tension={0.2}
                    returnDuration={1.35}
                    shockRadius={360}
                    shockStrength={1.5}
                    swell={0.25}
                    stretch={0.25}
                    glow={0.95}
                    fade={0}
                    intro={true}
                />
            </div>

            <div className="relative z-10 mx-auto flex min-h-screen max-w-6xl flex-col justify-between px-6 py-6 sm:px-10 sm:py-8">
                {/* Top Navigation Bar */}
                <header className="flex items-center justify-between">
                    <div className="flex items-center gap-2.5">
                        <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/15 bg-white/5 text-sm font-bold text-white">
                            <Sparkles className="h-4 w-4 text-[#f6c9c9]" />
                        </span>
                        <span className="text-base font-semibold tracking-tight text-white">
                            Task Manager
                        </span>
                    </div>

                    <Link
                        to="/register"
                        className="rounded-xl bg-white px-4 py-2 text-sm font-semibold text-neutral-950 transition-colors hover:bg-neutral-200"
                    >
                        Get started
                    </Link>
                </header>

                {/* Main Hero + Login Card */}
                <main className="my-auto grid grid-cols-1 items-center gap-12 py-10 lg:grid-cols-[1.15fr_430px] lg:gap-16">
                    {/* Left Editorial Copy */}
                    <div className="max-w-xl">
                        <h1 className="text-4xl font-semibold tracking-tight text-white sm:text-5xl lg:text-[3.25rem] lg:leading-[1.12]">
                            Sign in and get your team moving faster
                        </h1>
                        <p className="mt-4 text-base leading-relaxed text-neutral-400 sm:text-lg">
                            Intelligent task allocation, real-time workload visibility, and seamless collaboration in one focused workspace.
                        </p>

                        <div className="mt-8 flex flex-wrap items-center gap-3">
                            <Link
                                to="/register"
                                className="inline-flex items-center gap-1.5 rounded-xl bg-white px-5 py-3 text-sm font-semibold text-neutral-950 transition-colors hover:bg-neutral-200"
                            >
                                Create account
                                <ChevronRight className="h-4 w-4" />
                            </Link>
                            <a
                                href="#login-card"
                                className="inline-flex items-center rounded-xl border border-white/10 bg-white/[0.04] px-5 py-3 text-sm font-medium text-neutral-200 backdrop-blur-md transition-colors hover:bg-white/[0.08]"
                            >
                                Sign in below
                            </a>
                        </div>
                    </div>

                    {/* Right Login Card */}
                    <div
                        id="login-card"
                        className="w-full rounded-2xl border border-white/10 bg-[#14121b]/85 p-7 shadow-2xl shadow-black/50 backdrop-blur-xl sm:p-8"
                    >
                        <div className="mb-6">
                            <h2 className="text-2xl font-semibold tracking-tight text-white">
                                Welcome back
                            </h2>
                            <p className="mt-1.5 text-sm text-neutral-400">
                                Enter your credentials or continue with Google.
                            </p>
                        </div>

                        <LoginForm />

                        <p className="mt-6 text-center text-sm text-neutral-400">
                            Don't have an account?{" "}
                            <Link
                                to="/register"
                                className="font-medium text-white underline-offset-4 hover:text-[#f6c9c9] hover:underline"
                            >
                                Create an account
                            </Link>
                        </p>
                    </div>
                </main>

                <div className="h-2" />
            </div>
        </div>
    );
};

export default LoginPage;
