import Link from "next/link";
import { PublicHeader } from "@/components/nav/PublicHeader";
import { HomeAuthAction } from "@/components/nav/HomeAuthAction";
import { PlateBar, StatusPlate, buttonClasses } from "@/components/ui";
import type { PlateTone } from "@/lib/status";

const roles = [
  {
    title: "For trainers",
    points: [
      "Open training slots for the week ahead.",
      "Confirm or decline booking requests.",
      "Sell session packages and see what's left on each.",
      "Log weight, body fat and notes after a session.",
    ],
  },
  {
    title: "For clients",
    points: [
      "Book any open slot from your trainer.",
      "See how many sessions are left in your package.",
      "Follow your progress on a chart over time.",
      "Earn trophies at 1, 5, 10 and more completed sessions.",
    ],
  },
];

const statusLegend: { tone: PlateTone; label: string; meaning: string }[] = [
  { tone: "yellow", label: "Pending", meaning: "Waiting for the trainer to confirm" },
  { tone: "blue", label: "Confirmed", meaning: "In the diary" },
  { tone: "green", label: "Completed", meaning: "Done, and a session comes off the package" },
  { tone: "red", label: "Rejected", meaning: "The trainer couldn't take it" },
  { tone: "white", label: "Cancelled", meaning: "Called off, and the slot opens again" },
];

export default function Home() {
  return (
    <div className="flex min-h-screen flex-col">
      <PublicHeader />

      <main className="flex-1">
        <section className="mx-auto grid w-full max-w-6xl items-center gap-12 px-5 pb-16 pt-10 sm:px-8 lg:grid-cols-[1.1fr_1fr] lg:pb-24 lg:pt-20">
          <div>
            <h1 className="font-display max-w-[14ch] text-[48px] sm:text-[60px] lg:text-[72px]">
              Your training package, loaded on the bar.
            </h1>
            <p className="mt-6 max-w-[52ch] text-[17px] text-ink-soft">
              Trainer Hub keeps personal trainers and their clients in step:
              open slots, booked sessions, packages that count down as you
              train, and progress you can see.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <HomeAuthAction />
            </div>
          </div>

          <figure className="rounded-[var(--radius-panel)] border border-steel bg-chalk p-6 sm:p-8">
            <p className="text-[15px] font-semibold text-ink-soft">Aoife&apos;s 10-session package</p>
            <p className="mt-1 flex items-baseline gap-2">
              <span className="numerals text-[60px] leading-none">7</span>
              <span className="text-ink-soft">sessions left</span>
            </p>
            <PlateBar total={10} remaining={7} animate className="mt-6 h-28 sm:h-32" />
            <figcaption className="mt-5 border-t border-steel pt-4 text-[14px] text-ink-soft">
              Each completed session takes a plate off. When one plate is
              left it turns yellow, so you know it&apos;s time to renew.
            </figcaption>
          </figure>
        </section>

        <section className="border-y border-steel bg-chalk">
          <div className="mx-auto grid w-full max-w-6xl gap-10 px-5 py-14 sm:px-8 md:grid-cols-2">
            {roles.map((role) => (
              <div key={role.title}>
                <h2 className="font-display text-[30px]">{role.title}</h2>
                <ul className="mt-4 space-y-2.5">
                  {role.points.map((point) => (
                    <li key={point} className="flex gap-3">
                      <span aria-hidden="true" className="mt-[0.55em] h-2 w-2 shrink-0 rounded-full bg-ink" />
                      <span>{point}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </section>

        <section className="mx-auto w-full max-w-6xl px-5 py-14 sm:px-8">
          <h2 className="font-display text-[30px]">Every booking has a colour</h2>
          <p className="mt-2 max-w-[60ch] text-ink-soft">
            Statuses use the colours of competition weight plates, so you can
            spot what needs attention at a glance.
          </p>
          <dl className="mt-6 grid gap-x-8 gap-y-4 sm:grid-cols-2 lg:grid-cols-3">
            {statusLegend.map((item) => (
              <div key={item.label} className="flex items-start gap-3">
                <dt>
                  <StatusPlate tone={item.tone}>{item.label}</StatusPlate>
                </dt>
                <dd className="text-[14px] text-ink-soft">{item.meaning}</dd>
              </div>
            ))}
          </dl>
        </section>
      </main>

      <footer className="border-t border-steel">
        <div className="mx-auto flex w-full max-w-6xl flex-wrap items-center justify-between gap-4 px-5 py-6 text-[13px] text-ink-soft sm:px-8">
          <span>Trainer Hub</span>
          <Link href="/register" className={buttonClasses("ghost", "sm")}>
            Create an account
          </Link>
        </div>
      </footer>
    </div>
  );
}
