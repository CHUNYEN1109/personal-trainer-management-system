"use client";

import Link from "next/link";
import { buttonClasses } from "@/components/ui";
import { useAuth } from "@/context/AuthContext";

/** Landing-page calls to action that adapt to whether you're signed in. */
export function HomeAuthAction() {
  const { currentUser, isAuthenticated } = useAuth();

  if (isAuthenticated && currentUser) {
    const href =
      currentUser.role === "TRAINER" ? "/trainer/dashboard" : "/client/dashboard";

    return (
      <>
        <Link href={href} className={buttonClasses("primary")}>
          Go to my dashboard
        </Link>
        <span className="self-center text-[14px] text-ink-soft">
          Signed in as {currentUser.username}
        </span>
      </>
    );
  }

  return (
    <>
      <Link href="/register" className={buttonClasses("primary")}>
        Create an account
      </Link>
      <Link href="/login" className={buttonClasses("secondary")}>
        Sign in
      </Link>
    </>
  );
}
