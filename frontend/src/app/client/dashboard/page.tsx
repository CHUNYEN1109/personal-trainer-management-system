"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  EmptyState,
  FormMessage,
  PageHeader,
  PageStatus,
  Panel,
  PanelHeader,
  PlateBar,
  StatRow,
  StatusPlate,
  TrophyPlate,
  buttonClasses,
} from "@/components/ui";
import { useAuth } from "@/context/AuthContext";
import {
  ClientPackage,
  getClientPackages,
  getClientProgressRecords,
  getClientTrophies,
  ProgressRecord,
  Trophy,
} from "@/lib/api/api";
import { getClientBookings } from "@/lib/api/bookings";
import {
  bookingTone,
  formatDate,
  formatSessionDay,
  formatTime,
  toSentenceCase,
} from "@/lib/status";
import type { BookingResponse, BookingStatus } from "@/types/bookings";

const bookingStatuses: BookingStatus[] = [
  "PENDING",
  "CONFIRMED",
  "COMPLETED",
  "CANCELLED",
  "REJECTED",
];

function getToken(): string | null {
  if (typeof window === "undefined") {
    return null;
  }

  return window.localStorage.getItem("authToken");
}

const viewAllLink =
  "text-[14px] font-semibold text-plate-blue underline-offset-4 hover:underline";

export default function ClientDashboardPage() {
  const router = useRouter();
  const { currentUser, isAuthenticated, isLoading } = useAuth();

  const [bookings, setBookings] = useState<BookingResponse[]>([]);
  const [packages, setPackages] = useState<ClientPackage[]>([]);
  const [progressRecords, setProgressRecords] = useState<ProgressRecord[]>([]);
  const [trophies, setTrophies] = useState<Trophy[]>([]);

  const [isLoadingBookings, setIsLoadingBookings] = useState(true);
  const [isLoadingPackages, setIsLoadingPackages] = useState(true);
  const [isLoadingProgress, setIsLoadingProgress] = useState(true);
  const [isLoadingTrophies, setIsLoadingTrophies] = useState(true);

  const [bookingSummaryError, setBookingSummaryError] = useState("");
  const [packageSummaryError, setPackageSummaryError] = useState("");
  const [progressSummaryError, setProgressSummaryError] = useState("");
  const [trophySummaryError, setTrophySummaryError] = useState("");

  useEffect(() => {
    if (isLoading) {
      return;
    }

    if (!isAuthenticated) {
      router.push("/login");
      return;
    }

    if (currentUser?.role !== "CLIENT") {
      router.push("/unauthorized");
    }
  }, [currentUser, isAuthenticated, isLoading, router]);

  useEffect(() => {
    let isMounted = true;

    async function loadDashboardData() {
      if (isLoading || !isAuthenticated || currentUser?.role !== "CLIENT") {
        if (!isLoading && isMounted) {
          setIsLoadingBookings(false);
          setIsLoadingPackages(false);
          setIsLoadingProgress(false);
          setIsLoadingTrophies(false);
        }
        return;
      }

      const token = getToken();

      if (!token) {
        if (isMounted) {
          setBookingSummaryError("Couldn't load your bookings.");
          setPackageSummaryError("Couldn't load your packages.");
          setProgressSummaryError("Couldn't load your progress.");
          setTrophySummaryError("Couldn't load your trophies.");
          setIsLoadingBookings(false);
          setIsLoadingPackages(false);
          setIsLoadingProgress(false);
          setIsLoadingTrophies(false);
        }
        return;
      }

      try {
        const bookingData = await getClientBookings(token);

        if (isMounted) {
          setBookings(bookingData);
        }
      } catch {
        if (isMounted) {
          setBookingSummaryError("Couldn't load your bookings.");
        }
      } finally {
        if (isMounted) {
          setIsLoadingBookings(false);
        }
      }

      try {
        const packageData = await getClientPackages(token);

        if (isMounted) {
          setPackages(packageData);
        }
      } catch {
        if (isMounted) {
          setPackageSummaryError("Couldn't load your packages.");
        }
      } finally {
        if (isMounted) {
          setIsLoadingPackages(false);
        }
      }

      try {
        const progressData = await getClientProgressRecords(token);

        if (isMounted) {
          setProgressRecords(progressData);
        }
      } catch {
        if (isMounted) {
          setProgressSummaryError("Couldn't load your progress.");
        }
      } finally {
        if (isMounted) {
          setIsLoadingProgress(false);
        }
      }

      try {
        const trophyData = await getClientTrophies(token);

        if (isMounted) {
          setTrophies(trophyData);
        }
      } catch {
        if (isMounted) {
          setTrophySummaryError("Couldn't load your trophies.");
        }
      } finally {
        if (isMounted) {
          setIsLoadingTrophies(false);
        }
      }
    }

    void loadDashboardData();

    return () => {
      isMounted = false;
    };
  }, [currentUser, isAuthenticated, isLoading]);

  const upcomingBookings = useMemo(() => {
    return bookings
      .filter(
        (booking) =>
          booking.status === "PENDING" || booking.status === "CONFIRMED",
      )
      .sort(
        (first, second) =>
          new Date(first.startTime).getTime() -
          new Date(second.startTime).getTime(),
      );
  }, [bookings]);

  const nextBooking = upcomingBookings[0];

  const bookingStatusCounts = bookingStatuses.reduce(
    (counts, status) => ({
      ...counts,
      [status]: bookings.filter((booking) => booking.status === status).length,
    }),
    {} as Record<BookingStatus, number>,
  );

  const activePackages = packages.filter(
    (clientPackage) => clientPackage.remainingSessions > 0,
  ).length;

  const totalSessionsPurchased = packages.reduce(
    (total, clientPackage) => total + clientPackage.totalSessions,
    0,
  );

  const totalRemainingSessions = packages.reduce(
    (total, clientPackage) => total + clientPackage.remainingSessions,
    0,
  );

  const totalUsedSessions = totalSessionsPurchased - totalRemainingSessions;

  const recentProgressRecords = [...progressRecords]
    .sort(
      (first, second) =>
        new Date(second.recordedAt).getTime() -
        new Date(first.recordedAt).getTime(),
    )
    .slice(0, 4);

  const latestTrophies = [...trophies]
    .sort(
      (first, second) =>
        new Date(second.awardedAt).getTime() -
        new Date(first.awardedAt).getTime(),
    )
    .slice(0, 4);

  const isDashboardLoading =
    isLoadingBookings ||
    isLoadingPackages ||
    isLoadingProgress ||
    isLoadingTrophies;

  if (isLoading) {
    return <PageStatus message="Checking your sign-in…" />;
  }

  if (!isAuthenticated || !currentUser || currentUser.role !== "CLIENT") {
    return <PageStatus message="Redirecting…" />;
  }

  const loadError = [
    bookingSummaryError,
    packageSummaryError,
    progressSummaryError,
    trophySummaryError,
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <div className="space-y-8">
      <PageHeader
        title={`Hi, ${currentUser.username}`}
        description="Your next session, what's left in your package, and how your training is going."
        action={
          <Link href="/client/bookings" className={buttonClasses("primary")}>
            Book a session
          </Link>
        }
      />

      {loadError && (
        <FormMessage variant="error" message={`${loadError} Refresh the page to try again.`} />
      )}

      <section className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-[var(--radius-panel)] bg-ink p-6 text-chalk sm:p-8">
          <h2 className="text-[15px] font-semibold text-steel">Your next session</h2>
          {isLoadingBookings ? (
            <p className="mt-4 text-steel">Loading…</p>
          ) : nextBooking ? (
            <div className="mt-3">
              <p className="font-display text-[48px] sm:text-[56px]">
                {formatSessionDay(nextBooking.startTime)},{" "}
                {formatTime(nextBooking.startTime)}
              </p>
              <div className="mt-4 flex flex-wrap items-center gap-3">
                <span>with {nextBooking.trainerEmail}</span>
                <StatusPlate tone={bookingTone(nextBooking.status)}>
                  {toSentenceCase(nextBooking.status)}
                </StatusPlate>
              </div>
              {nextBooking.status === "PENDING" && (
                <p className="mt-3 text-[14px] text-steel">
                  Your trainer still needs to confirm this one.
                </p>
              )}
            </div>
          ) : (
            <div className="mt-3">
              <p className="font-display text-[38px]">Nothing booked</p>
              <p className="mt-2 max-w-[44ch] text-steel">
                Pick one of your trainer&apos;s open slots to get your next
                session in the diary.
              </p>
              <Link
                href="/client/bookings"
                className="mt-5 inline-flex rounded-[var(--radius-panel)] bg-chalk px-4 py-2.5 font-semibold text-ink hover:bg-white"
              >
                See open slots
              </Link>
            </div>
          )}
        </div>

        <Panel className="p-6 sm:p-8">
          <div className="flex items-baseline justify-between gap-4">
            <h2 className="text-[15px] font-semibold text-ink-soft">Sessions left</h2>
            <Link href="/client/packages" className={viewAllLink}>
              See packages
            </Link>
          </div>
          {isLoadingPackages ? (
            <p className="mt-4 text-ink-soft">Loading…</p>
          ) : totalSessionsPurchased > 0 ? (
            <>
              <p className="mt-2 flex items-baseline gap-2">
                <span className="numerals text-[60px] leading-none">{totalRemainingSessions}</span>
                <span className="text-ink-soft">of {totalSessionsPurchased}</span>
              </p>
              <PlateBar
                total={totalSessionsPurchased}
                remaining={totalRemainingSessions}
                className="mt-4"
              />
              <p className="mt-3 text-[14px] text-ink-soft">
                {totalRemainingSessions === 0
                  ? "Your package is used up. Ask your trainer about a new one."
                  : totalRemainingSessions === 1
                    ? "Last session left. Talk to your trainer about renewing."
                    : `${totalUsedSessions} done across ${packages.length} ${packages.length === 1 ? "package" : "packages"}.`}
              </p>
            </>
          ) : (
            <p className="mt-3 max-w-[44ch] text-ink-soft">
              You don&apos;t have a package yet. Your trainer adds one when you
              buy a block of sessions.
            </p>
          )}
        </Panel>
      </section>

      <p className="text-[14px] text-ink-soft">
        Your client ID is{" "}
        <span className="numerals text-[17px] text-ink">{currentUser.id}</span>. Give it to
        your trainer so they can add you.
      </p>

      <StatRow
        stats={[
          { label: "Upcoming sessions", value: upcomingBookings.length },
          { label: "Sessions completed", value: bookingStatusCounts.COMPLETED },
          { label: "Packages with sessions", value: activePackages },
          { label: "Trophies earned", value: trophies.length },
        ]}
        loading={isDashboardLoading}
      />

      <section className="grid gap-6 lg:grid-cols-[1.4fr_1fr]">
        <Panel>
          <PanelHeader
            title="Latest from your trainer"
            action={<Link href="/client/progress" className={viewAllLink}>See progress</Link>}
          />
          {recentProgressRecords.length > 0 ? (
            <ul className="divide-y divide-steel">
              {recentProgressRecords.map((record) => (
                <li key={record.id} className="px-5 py-4">
                  <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
                    <p className="font-semibold">{formatDate(record.recordedAt)}</p>
                    <p className="flex gap-5 text-[14px] text-ink-soft">
                      <span>
                        Weight{" "}
                        <span className="numerals text-[17px] text-ink">
                          {record.weight !== null ? `${record.weight} kg` : "–"}
                        </span>
                      </span>
                      <span>
                        Body fat{" "}
                        <span className="numerals text-[17px] text-ink">
                          {record.bodyFat !== null ? `${record.bodyFat}%` : "–"}
                        </span>
                      </span>
                    </p>
                  </div>
                  {record.dietSuggestion && (
                    <p className="mt-2 max-w-[70ch] border-l-2 border-steel pl-3 text-[14px] text-ink-soft">
                      {record.dietSuggestion}
                    </p>
                  )}
                </li>
              ))}
            </ul>
          ) : (
            <EmptyState
              title="No progress logged yet"
              description="Your trainer records weight, body fat and notes after a session. They'll show up here."
            />
          )}
        </Panel>

        <Panel>
          <PanelHeader
            title="Recent trophies"
            action={<Link href="/client/trophies" className={viewAllLink}>See all</Link>}
          />
          {latestTrophies.length > 0 ? (
            <ul className="divide-y divide-steel">
              {latestTrophies.map((trophy) => (
                <li key={trophy.id} className="flex items-center gap-4 px-5 py-3.5">
                  <TrophyPlate trophy={trophy} size="sm" />
                  <div className="min-w-0">
                    <p className="font-semibold">{trophy.title}</p>
                    <p className="text-[13px] text-ink-soft">
                      Earned {formatDate(trophy.awardedAt)}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            <EmptyState
              title="No trophies yet"
              description="Complete your first session to earn one."
            />
          )}
        </Panel>
      </section>
    </div>
  );
}
