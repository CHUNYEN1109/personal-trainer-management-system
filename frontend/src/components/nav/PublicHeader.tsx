import Link from "next/link";
import { Wordmark } from "@/components/nav/Wordmark";

type PublicHeaderProps = {
  current?: "login" | "register";
};

export function PublicHeader({ current }: PublicHeaderProps) {
  return (
    <header className="mx-auto flex w-full max-w-6xl items-center justify-between px-5 py-5 sm:px-8">
      <Link href="/" aria-label="Trainer Hub home">
        <Wordmark />
      </Link>
      <nav aria-label="Account" className="flex items-center gap-5 text-[15px] font-semibold">
        <Link
          href="/login"
          aria-current={current === "login" ? "page" : undefined}
          className="text-ink-soft hover:text-ink aria-[current=page]:text-ink"
        >
          Sign in
        </Link>
        <Link
          href="/register"
          aria-current={current === "register" ? "page" : undefined}
          className="rounded-[var(--radius-panel)] bg-ink px-4 py-2 text-chalk hover:bg-[#3a3f45]"
        >
          Create an account
        </Link>
      </nav>
    </header>
  );
}
