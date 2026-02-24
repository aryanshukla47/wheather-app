"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { signIn } from "next-auth/react";
import { motion } from "framer-motion";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

const loginSchema = z.object({ email: z.string().email(), password: z.string().min(8) });
const registerSchema = loginSchema.extend({ name: z.string().min(2) });

export function AuthForm({ mode }: { mode: "login" | "register" }) {
  const router = useRouter();
  const [serverError, setServerError] = useState("");
  const schema = mode === "login" ? loginSchema : registerSchema;

  const form = useForm<z.infer<typeof schema>>({
    resolver: zodResolver(schema),
    defaultValues: { email: "", password: "", ...(mode === "register" ? { name: "" } : {}) }
  });

  const onSubmit = form.handleSubmit(async (values) => {
    setServerError("");

    if (mode === "register") {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values)
      });

      if (!res.ok) {
        const payload = await res.json();
        setServerError(payload.error || "Unable to create account");
        return;
      }
    }

    const result = await signIn("credentials", {
      email: values.email,
      password: values.password,
      redirect: false
    });

    if (result?.error) {
      setServerError("Invalid credentials");
      return;
    }

    router.push("/dashboard");
  });

  return (
    <motion.form
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      onSubmit={onSubmit}
      className="glass mx-auto w-full max-w-md space-y-4 p-8"
    >
      <h1 className="text-2xl font-semibold">{mode === "login" ? "Welcome back" : "Create your account"}</h1>
      {mode === "register" && <Input placeholder="Name" {...form.register("name" as never)} />}
      <Input placeholder="Email" type="email" {...form.register("email" as never)} />
      <Input placeholder="Password" type="password" {...form.register("password" as never)} />
      {serverError && <p className="text-sm text-red-300">{serverError}</p>}
      <Button className="w-full" disabled={form.formState.isSubmitting}>
        {form.formState.isSubmitting ? "Loading..." : mode === "login" ? "Login" : "Register"}
      </Button>
    </motion.form>
  );
}
