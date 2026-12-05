import { Link } from "react-router-dom";
import LoginForm from "../features/auth/components/LoginForm";

const LoginPage = () => {
    return (
        <div className="flex min-h-screen items-center justify-center bg-neutral-50 p-4 dark:bg-neutral-950">
            <div className="w-full max-w-md rounded-2xl border border-neutral-200 bg-white p-7 shadow-lg shadow-neutral-900/5 dark:border-neutral-800 dark:bg-neutral-900 sm:p-9">
                <div className="mb-7 text-center">
                    <span className="mx-auto mb-4 flex h-10 w-10 items-center justify-center rounded-lg bg-blue-600 text-sm font-bold text-white">T</span>
                    <h2 className="text-2xl font-semibold tracking-tight text-neutral-900 dark:text-white">Welcome back</h2>
                    <p className="mt-2 text-sm text-neutral-500 dark:text-neutral-400">Sign in to continue to your workspace.</p>
                </div>
                
                <LoginForm />

                <p className="mt-6 text-center text-sm text-neutral-500 dark:text-neutral-400">
                    Don't have an account?{" "}
                    <Link to="/register" className="font-medium text-blue-600 underline-offset-4 hover:underline dark:text-blue-400">
                        Create an account
                    </Link>
                </p>
            </div>
        </div>
    );
};

export default LoginPage;