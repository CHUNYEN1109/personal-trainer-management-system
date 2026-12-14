import Link from "next/link";
import { Wordmark } from "@/components/nav/Wordmark";
import { buttonClasses } from "@/components/ui";

export default function UnauthorizedPage() {
  return (
    <main className="mx-auto flex min-h-screen w-full max-w-xl flex-col justify-center px-6 py-12">
      <Wordmark className="mb-10" />
      <h1 className="font-display text-[38px]">This page isn&apos;t part of your account</h1>
      <p className="mt-3 max-w-[60ch] text-ink-soft">
        Trainer pages are only for trainers and client pages are only for
        clients. Go to your dashboard, or sign in with a different account.
      </p>
      <div className="mt-8 flex flex-wrap gap-3">
        <Link href="/dashboard" className={buttonClasses("primary")}>
          Go to my dashboard
        </Link>
        <Link href="/login" className={buttonClasses("secondary")}>
          Sign in with another account
        </Link>
      </div>
    </main>
  );
}
