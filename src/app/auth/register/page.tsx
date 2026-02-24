import Link from "next/link";
import { AuthForm } from "@/components/auth/auth-form";

export default function RegisterPage() {
  return (
    <main className="weather-bg min-h-screen px-4 py-20">
      <AuthForm mode="register" />
      <p className="mt-6 text-center text-sm text-slate-300">
        Already have an account? <Link className="text-primary" href="/auth/login">Login</Link>
      </p>
    </main>
  );
}
