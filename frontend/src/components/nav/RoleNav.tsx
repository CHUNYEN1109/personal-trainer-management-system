"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { Wordmark } from "@/components/nav/Wordmark";

export type NavItem = {
  href: string;
  label: string;
};

type RoleNavProps = {
  homeHref: string;
  roleLabel: string;
  items: NavItem[];
};

function isActive(pathname: string, href: string) {
  const normalised = pathname.replace(/\/$/, "");
  return normalised === href || normalised.startsWith(`${href}/`);
}

export function RoleNav({ homeHref, roleLabel, items }: RoleNavProps) {
  const pathname = usePathname() ?? "";
  const router = useRouter();
  const { currentUser, logout } = useAuth();

  function handleSignOut() {
    logout();
    router.push("/");
  }

  return (
    <header className="border-b border-steel bg-chalk">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-8 gap-y-2 px-5 pt-4 sm:px-8 lg:flex-nowrap lg:pt-0">
        <Link href={homeHref} className="flex items-baseline gap-2 lg:py-4">
          <Wordmark />
          <span className="text-[13px] text-ink-soft">{roleLabel}</span>
        </Link>

        <div className="ml-auto flex items-center gap-3 lg:order-last">
          {currentUser && (
            <span className="hidden text-[13px] text-ink-soft sm:inline">
              {currentUser.username}
            </span>
          )}
          <button
            type="button"
            onClick={handleSignOut}
            className="rounded-[var(--radius-panel)] px-2 py-1 text-[14px] font-semibold text-ink-soft hover:text-ink"
          >
            Sign out
          </button>
        </div>

        <nav
          aria-label={`${roleLabel} navigation`}
          className="-mx-5 w-[calc(100%+2.5rem)] overflow-x-auto px-5 lg:mx-0 lg:w-auto lg:px-0"
        >
          <ul className="flex gap-6">
            {items.map((item) => {
              const active = isActive(pathname, item.href);
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    aria-current={active ? "page" : undefined}
                    className={`block whitespace-nowrap border-b-4 py-3 text-[15px] font-semibold transition-colors lg:py-[1.15rem] ${
                      active
                        ? "border-ink text-ink"
                        : "border-transparent text-ink-soft hover:border-steel hover:text-ink"
                    }`}
                  >
                    {item.label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>
      </div>
    </header>
  );
}
