
import { Link } from "react-router-dom";
import { ChevronRight, Sparkles } from "lucide-react";
import RegisterForm from "../features/auth/components/RegisterForm";
import DotGrid from "../components/layout/DotGrid";

const RegisterPage = () => {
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

            <div className="relative z-10 mx-auto flex min-h-screen max-w-6xl flex-col justify-between px-4 py-5 sm:px-10 sm:py-8">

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
                        to="/login"
                        className="rounded-xl bg-white px-4 py-2 text-sm font-semibold text-neutral-950 transition-colors hover:bg-neutral-200"
                    >
                        Sign in
                    </Link>
                </header>

                {/* Main Hero + Register Card */}
                <main className="my-auto grid min-w-0 grid-cols-1 items-center gap-8 py-8 sm:gap-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,500px)] lg:gap-16">

                    {/* Left Editorial Copy */}
                    <div className="min-w-0 max-w-xl">
                        <h1 className="text-4xl font-semibold tracking-tight text-white sm:text-5xl lg:text-[3.25rem] lg:leading-[1.12]">
                            Sign in and get your team moving faster
                        </h1>

                        <p className="mt-4 text-base leading-relaxed text-neutral-400 sm:text-lg">
                            Intelligent task allocation, real-time workload visibility, and seamless collaboration in one focused workspace.
                        </p>

                        <div className="mt-8 flex flex-wrap items-center gap-3">
                            <Link
                                to="/login"
                                className="inline-flex items-center gap-1.5 rounded-xl bg-white px-5 py-3 text-sm font-semibold text-neutral-950 transition-colors hover:bg-neutral-200"
                            >
                                Sign in
                                <ChevronRight className="h-4 w-4" />
                            </Link>

                            <a
                                href="#register-card"
                                className="inline-flex items-center rounded-xl border border-white/10 bg-white/[0.04] px-5 py-3 text-sm font-medium text-neutral-200 backdrop-blur-md transition-colors hover:bg-white/[0.08]"
                            >
                                Get started below
                            </a>
                        </div>
                    </div>

                    {/* Right Register Card */}
                    <div
                        id="register-card"
                        className="dark mx-auto w-full min-w-0 max-w-[500px] rounded-2xl border border-white/10 bg-[#14121b]/85 p-5 shadow-2xl shadow-black/50 backdrop-blur-xl sm:p-8"
                    >
                        <div className="mb-7 text-center">
                            <span className="mx-auto mb-4 flex h-10 w-10 items-center justify-center rounded-xl border border-white/15 bg-white/5 text-sm font-bold text-white">
                                <Sparkles className="h-5 w-5 text-[#f6c9c9]" />
                            </span>

                            <h2 className="text-2xl font-semibold tracking-tight text-white">
                                Create your account
                            </h2>

                            <p className="mt-2 text-sm text-neutral-400">
                                Join your team workspace.
                            </p>
                        </div>

                        <RegisterForm />

                        <p className="mt-6 text-center text-sm text-neutral-400">
                            Already have an account?{" "}
                            <Link
                                to="/login"
                                className="font-medium text-white underline-offset-4 hover:text-[#f6c9c9] hover:underline"
                            >
                                Sign in
                            </Link>
                        </p>
                    </div>
                </main>

                <div className="h-2" />
            </div>
        </div>
    );
};

export default RegisterPage;
