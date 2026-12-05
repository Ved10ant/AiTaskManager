import { Link } from "react-router-dom";
import RegisterForm from "../features/auth/components/RegisterForm";

const RegisterPage = () => {
    return (
        <div className="flex min-h-screen items-center justify-center bg-neutral-50 p-4 dark:bg-neutral-950">
            <div className="w-full max-w-xl rounded-2xl border border-neutral-200 bg-white p-6 shadow-lg shadow-neutral-900/5 dark:border-neutral-800 dark:bg-neutral-900 sm:p-8">
                <div className="mb-7 text-center">
                    <span className="mx-auto mb-4 flex h-10 w-10 items-center justify-center rounded-lg bg-blue-600 text-sm font-bold text-white">T</span>
                    <h2 className="text-2xl font-semibold tracking-tight text-neutral-900 dark:text-white">Create your account</h2>
                    <p className="mt-2 text-sm text-neutral-500 dark:text-neutral-400">Join your team workspace.</p>
                </div>
                
                <RegisterForm />

                <p className="mt-6 text-center text-sm text-neutral-500 dark:text-neutral-400">
                    Already have an account?{" "}
                    <Link to="/login" className="font-medium text-blue-600 underline-offset-4 hover:underline dark:text-blue-400">
                        Sign in
                    </Link>
                </p>
            </div>
        </div>
    );
};

export default RegisterPage;
