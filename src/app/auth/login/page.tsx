import Link from "next/link";
import { AuthForm } from "@/components/auth/auth-form";

export default function LoginPage() {
  return (
    <main className="weather-bg min-h-screen px-4 py-20">
      <AuthForm mode="login" />
      <p className="mt-6 text-center text-sm text-slate-300">
        Need an account? <Link className="text-primary" href="/auth/register">Register</Link>
      </p>
    </main>
  );
}
