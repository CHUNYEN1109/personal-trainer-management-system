"use client";

import Link from "next/link";
import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { PublicHeader } from "@/components/nav/PublicHeader";
import { Button, FormMessage, Input, Panel } from "@/components/ui";
import { useAuth } from "@/context/AuthContext";
import { getCurrentUser, registerUser } from "@/lib/api/auth";
import type { UserRole } from "@/types/auth";

const roleOptions: { value: UserRole; title: string; description: string }[] = [
  {
    value: "CLIENT",
    title: "I train with a coach",
    description: "Book sessions, see your package and track progress.",
  },
  {
    value: "TRAINER",
    title: "I coach clients",
    description: "Open slots, confirm bookings and log client progress.",
  },
];

export default function RegisterPage() {
  const router = useRouter();
  const { refreshCurrentUser } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [username, setUsername] = useState("");
  const [role, setRole] = useState<UserRole>("CLIENT");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setMessage("");
    setError("");
    setIsLoading(true);

    try {
      const authResponse = await registerUser({
        email,
        password,
        username,
        role,
      });

      localStorage.setItem("authToken", authResponse.token);

      await refreshCurrentUser();

      const user = await getCurrentUser(authResponse.token);

      setMessage("Account created. Opening your dashboard…");

      if (user.role === "CLIENT") {
        router.push("/client/dashboard");
      } else {
        router.push("/trainer/dashboard");
      }
    } catch (exception) {
      const errorMessage =
        exception instanceof Error && exception.message
          ? exception.message
          : "Couldn't create your account. Check the details and try again.";

      setError(errorMessage);
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <div className="flex min-h-screen flex-col">
      <PublicHeader current="register" />

      <main className="mx-auto w-full max-w-xl flex-1 px-5 pb-16 pt-8 sm:px-8 lg:pt-16">
        <h1 className="font-display text-[48px]">Create an account</h1>
        <p className="mt-2 text-ink-soft">
          Choose how you&apos;ll use Trainer Hub. You can&apos;t switch roles later.
        </p>

        <Panel className="mt-8 p-6">
          <form onSubmit={handleSubmit} className="space-y-5">
            <fieldset>
              <legend className="mb-2 text-[13px] font-semibold">Account type</legend>
              <div className="grid gap-3 sm:grid-cols-2">
                {roleOptions.map((option) => (
                  <label
                    key={option.value}
                    className="relative cursor-pointer rounded-[var(--radius-panel)] border border-steel bg-white p-4 transition-colors hover:border-ink-soft has-[:checked]:border-ink has-[:checked]:shadow-[inset_0_0_0_1px_var(--ink)] has-[:focus-visible]:outline has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-plate-blue"
                  >
                    <input
                      type="radio"
                      name="role"
                      value={option.value}
                      checked={role === option.value}
                      onChange={() => setRole(option.value)}
                      className="sr-only"
                    />
                    <span className="block font-semibold">{option.title}</span>
                    <span className="mt-1 block text-[13px] text-ink-soft">
                      {option.description}
                    </span>
                  </label>
                ))}
              </div>
            </fieldset>

            <Input
              id="username"
              name="username"
              type="text"
              autoComplete="username"
              label="Name shown to others"
              value={username}
              onChange={(event) => setUsername(event.target.value)}
              required
              placeholder="e.g. Aoife M"
            />

            <Input
              id="email"
              name="email"
              type="email"
              autoComplete="email"
              label="Email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              required
              placeholder="you@example.com"
            />

            <Input
              id="password"
              name="password"
              type="password"
              autoComplete="new-password"
              label="Password"
              hint="At least 6 characters."
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              required
              minLength={6}
            />

            <Button type="submit" disabled={isLoading} className="w-full">
              {isLoading ? "Creating account…" : "Create account"}
            </Button>
          </form>

          <div className="mt-5 space-y-3">
            <FormMessage message={message} variant="success" />
            <FormMessage message={error} variant="error" />
          </div>
        </Panel>

        <p className="mt-6 text-[14px] text-ink-soft">
          Already have an account?{" "}
          <Link
            href="/login"
            className="font-semibold text-plate-blue underline-offset-4 hover:underline"
          >
            Sign in
          </Link>
        </p>
      </main>
    </div>
  );
}
