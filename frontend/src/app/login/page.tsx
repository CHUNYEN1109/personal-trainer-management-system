"use client";

import Link from "next/link";
import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { PublicHeader } from "@/components/nav/PublicHeader";
import { Button, FormMessage, Input, Panel } from "@/components/ui";
import { useAuth } from "@/context/AuthContext";
import { getCurrentUser, loginUser } from "@/lib/api/auth";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const { refreshCurrentUser } = useAuth();
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setMessage("");
    setError("");
    setIsLoading(true);

    try {
      const authResponse = await loginUser({
        email,
        password,
      });

      localStorage.setItem("authToken", authResponse.token);

      await refreshCurrentUser();

      const user = await getCurrentUser(authResponse.token);

      setMessage("Signed in. Opening your dashboard…");

      if (user.role === "CLIENT") {
        router.push("/client/dashboard");
      } else {
        router.push("/trainer/dashboard");
      }
    } catch (exception) {
      const errorMessage =
        exception instanceof Error && exception.message
          ? exception.message
          : "Couldn't sign you in. Check your email and password and try again.";

      setError(errorMessage);
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <div className="flex min-h-screen flex-col">
      <PublicHeader current="login" />

      <main className="mx-auto grid w-full max-w-6xl flex-1 items-start gap-12 px-5 pb-16 pt-8 sm:px-8 lg:grid-cols-[minmax(0,26rem)_1fr] lg:pt-16">
        <div>
          <h1 className="font-display text-[48px]">Sign in</h1>
          <p className="mt-2 text-ink-soft">
            Pick up where you left off with your sessions and clients.
          </p>

          <Panel className="mt-8 p-6">
            <form onSubmit={handleSubmit} className="space-y-5">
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
                autoComplete="current-password"
                label="Password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                required
              />

              <Button type="submit" disabled={isLoading} className="w-full">
                {isLoading ? "Signing in…" : "Sign in"}
              </Button>
            </form>

            <div className="mt-5 space-y-3">
              <FormMessage message={message} variant="success" />
              <FormMessage message={error} variant="error" />
            </div>
          </Panel>

          <p className="mt-6 text-[14px] text-ink-soft">
            New to Trainer Hub?{" "}
            <Link
              href="/register"
              className="font-semibold text-plate-blue underline-offset-4 hover:underline"
            >
              Create an account
            </Link>
          </p>
        </div>

        <aside className="hidden self-stretch rounded-[var(--radius-panel)] bg-ink p-10 text-chalk lg:flex lg:flex-col lg:justify-end">
          <p className="font-display max-w-[16ch] text-[44px]">
            Every session you buy is a plate on the bar.
          </p>
          <p className="mt-4 max-w-[48ch] text-[15px] text-steel">
            Each completed session takes one off, so you always know how much
            training is left in the package.
          </p>
        </aside>
      </main>
    </div>
  );
}
