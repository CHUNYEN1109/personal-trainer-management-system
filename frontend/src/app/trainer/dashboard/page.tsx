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
  StatRow,
  StatusPlate,
  buttonClasses,
} from "@/components/ui";
import { useAuth } from "@/context/AuthContext";
import {
  ClientPackage,
  getTrainerClients,
  getTrainerPackages,
  TrainerClient,
} from "@/lib/api/api";
import { getTrainerBookings } from "@/lib/api/bookings";
import {
  bookingTone,
  clientTone,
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

const toneFill: Record<string, string> = {
  yellow: "bg-plate-yellow",
  blue: "bg-plate-blue",
  green: "bg-plate-green",
  red: "bg-plate-red",
  white: "bg-plate-white",
};

function getToken(): string | null {
  if (typeof window === "undefined") {
    return null;
  }

  return window.localStorage.getItem("authToken");
}

const viewAllLink =
  "text-[14px] font-semibold text-plate-blue underline-offset-4 hover:underline";

export default function TrainerDashboardPage() {
  const router = useRouter();
  const { currentUser, isAuthenticated, isLoading } = useAuth();

  const [packages, setPackages] = useState<ClientPackage[]>([]);
  const [clients, setClients] = useState<TrainerClient[]>([]);
  const [bookings, setBookings] = useState<BookingResponse[]>([]);

  const [isLoadingPackages, setIsLoadingPackages] = useState(true);
  const [isLoadingClients, setIsLoadingClients] = useState(true);
  const [isLoadingBookings, setIsLoadingBookings] = useState(true);

  const [packageSummaryError, setPackageSummaryError] = useState("");
  const [clientSummaryError, setClientSummaryError] = useState("");
  const [bookingSummaryError, setBookingSummaryError] = useState("");

  useEffect(() => {
    if (isLoading) {
      return;
    }

    if (!isAuthenticated) {
      router.push("/login");
      return;
    }

    if (currentUser?.role !== "TRAINER") {
      router.push("/unauthorized");
    }
  }, [currentUser, isAuthenticated, isLoading, router]);

  useEffect(() => {
    let isMounted = true;

    async function loadDashboardData() {
      if (isLoading || !isAuthenticated || currentUser?.role !== "TRAINER") {
        if (!isLoading && isMounted) {
          setIsLoadingPackages(false);
          setIsLoadingClients(false);
          setIsLoadingBookings(false);
        }
        return;
      }

      const token = getToken();

      if (!token) {
        if (isMounted) {
          setPackageSummaryError("Couldn't load packages.");
          setClientSummaryError("Couldn't load clients.");
          setBookingSummaryError("Couldn't load bookings.");
          setIsLoadingPackages(false);
          setIsLoadingClients(false);
          setIsLoadingBookings(false);
        }
        return;
      }

      try {
        const packageData = await getTrainerPackages(token);

        if (isMounted) {
          setPackages(packageData);
        }
      } catch {
        if (isMounted) {
          setPackageSummaryError("Couldn't load packages.");
        }
      } finally {
        if (isMounted) {
          setIsLoadingPackages(false);
        }
      }

      try {
        const clientData = await getTrainerClients(token);

        if (isMounted) {
          setClients(clientData);
        }
      } catch {
        if (isMounted) {
          setClientSummaryError("Couldn't load clients.");
        }
      } finally {
        if (isMounted) {
          setIsLoadingClients(false);
        }
      }

      try {
        const bookingData = await getTrainerBookings(token);

        if (isMounted) {
          setBookings(bookingData);
        }
      } catch {
        if (isMounted) {
          setBookingSummaryError("Couldn't load bookings.");
        }
      } finally {
        if (isMounted) {
          setIsLoadingBookings(false);
        }
      }
    }

    void loadDashboardData();

    return () => {
      isMounted = false;
    };
  }, [currentUser, isAuthenticated, isLoading]);

  const totalSessionsSold = packages.reduce(
    (total, clientPackage) => total + clientPackage.totalSessions,
    0,
  );

  const totalRemainingSessions = packages.reduce(
    (total, clientPackage) => total + clientPackage.remainingSessions,
    0,
  );

  const totalUsedSessions = totalSessionsSold - totalRemainingSessions;
  const packageUsagePercent =
    totalSessionsSold === 0
      ? 0
      : Math.round((totalUsedSessions / totalSessionsSold) * 100);

  const totalClients = clients.length;
  const activeClients = clients.filter(
    (client) => client.status === "ACTIVE",
  ).length;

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
  const pendingCount = bookings.filter(
    (booking) => booking.status === "PENDING",
  ).length;

  const bookingStatusCounts = bookingStatuses.reduce(
    (counts, status) => ({
      ...counts,
      [status]: bookings.filter((booking) => booking.status === status).length,
    }),
    {} as Record<BookingStatus, number>,
  );

  const recentClients = [...clients]
    .sort(
      (first, second) =>
        new Date(second.createdAt).getTime() -
        new Date(first.createdAt).getTime(),
    )
    .slice(0, 4);

  const recentBookings = [...bookings]
    .sort(
      (first, second) =>
        new Date(second.createdAt).getTime() -
        new Date(first.createdAt).getTime(),
    )
    .slice(0, 5);

  const isDashboardLoading =
    isLoadingPackages || isLoadingClients || isLoadingBookings;

  if (isLoading) {
    return <PageStatus message="Checking your sign-in…" />;
  }

  if (!isAuthenticated || !currentUser || currentUser.role !== "TRAINER") {
    return <PageStatus message="Redirecting…" />;
  }

  const loadError = [packageSummaryError, clientSummaryError, bookingSummaryError]
    .filter(Boolean)
    .join(" ");

  const counts = [
    { label: "Active clients", value: activeClients, detail: `of ${totalClients}` },
    { label: "Upcoming sessions", value: upcomingBookings.length },
    { label: "Sessions coached", value: totalUsedSessions },
    { label: "Sessions left to coach", value: totalRemainingSessions },
  ];

  return (
    <div className="space-y-8">
      <PageHeader
        title={`Hi, ${currentUser.username}`}
        description="Your next session, requests waiting for an answer, and how your clients' packages are going."
        action={
          <Link href="/trainer/slots" className={buttonClasses("primary")}>
            Open new slots
          </Link>
        }
      />

      {loadError && (
        <FormMessage
          variant="error"
          message={`${loadError} Refresh the page to try again.`}
        />
      )}

      <section className="grid gap-6 lg:grid-cols-[1.3fr_1fr]">
        <div className="rounded-[var(--radius-panel)] bg-ink p-6 text-chalk sm:p-8">
          <h2 className="text-[15px] font-semibold text-steel">Next session</h2>
          {isLoadingBookings ? (
            <p className="mt-4 text-steel">Loading…</p>
          ) : nextBooking ? (
            <div className="mt-3">
              <p className="font-display text-[48px] sm:text-[60px]">
                {formatSessionDay(nextBooking.startTime)},{" "}
                {formatTime(nextBooking.startTime)}
              </p>
              <div className="mt-4 flex flex-wrap items-center gap-3">
                <span className="text-[17px]">{nextBooking.clientEmail}</span>
                <StatusPlate tone={bookingTone(nextBooking.status)}>
                  {toSentenceCase(nextBooking.status)}
                </StatusPlate>
              </div>
            </div>
          ) : (
            <div className="mt-3">
              <p className="font-display text-[38px]">Nothing booked yet</p>
              <p className="mt-2 max-w-[48ch] text-steel">
                Open some slots so clients can book their next session.
              </p>
            </div>
          )}
        </div>

        <Panel className="flex flex-col justify-between p-6">
          <div>
            <h2 className="text-[19px] font-semibold">Booking requests</h2>
            <p className="mt-1 text-[14px] text-ink-soft">
              Clients wait on you to confirm or decline.
            </p>
          </div>
          <div className="mt-6 flex items-end justify-between gap-4">
            <p className="flex items-center gap-3">
              <span className="numerals text-[60px] leading-none">{pendingCount}</span>
              {pendingCount > 0 && <StatusPlate tone="yellow">Pending</StatusPlate>}
            </p>
            <Link
              href="/trainer/bookings"
              className={buttonClasses(pendingCount > 0 ? "primary" : "secondary", "sm")}
            >
              {pendingCount > 0 ? "Review requests" : "See bookings"}
            </Link>
          </div>
        </Panel>
      </section>

      <StatRow stats={counts} loading={isDashboardLoading} />

      <section className="grid gap-6 lg:grid-cols-2">
        <Panel>
          <PanelHeader
            title="All bookings by status"
            action={<Link href="/trainer/bookings" className={viewAllLink}>See bookings</Link>}
          />
          <div className="p-5">
            {bookings.length === 0 ? (
              <p className="text-[14px] text-ink-soft">
                No bookings yet. They&apos;ll show here once clients book your slots.
              </p>
            ) : (
              <>
                <div
                  className="flex h-4 overflow-hidden rounded-full ring-1 ring-inset ring-steel"
                  aria-hidden="true"
                >
                  {bookingStatuses.map((status) => {
                    const count = bookingStatusCounts[status];
                    if (count === 0) return null;
                    return (
                      <div
                        key={status}
                        className={toneFill[bookingTone(status)]}
                        style={{ width: `${(count / bookings.length) * 100}%` }}
                      />
                    );
                  })}
                </div>
                <dl className="mt-5 grid grid-cols-2 gap-x-6 gap-y-3 sm:grid-cols-3">
                  {bookingStatuses.map((status) => (
                    <div key={status} className="flex items-center justify-between gap-2">
                      <dt>
                        <StatusPlate tone={bookingTone(status)}>
                          {toSentenceCase(status)}
                        </StatusPlate>
                      </dt>
                      <dd className="numerals text-[19px]">{bookingStatusCounts[status]}</dd>
                    </div>
                  ))}
                </dl>
              </>
            )}
          </div>
        </Panel>

        <Panel>
          <PanelHeader
            title="Package sessions"
            action={<Link href="/trainer/packages" className={viewAllLink}>See packages</Link>}
          />
          <div className="p-5">
            <dl className="grid grid-cols-3 gap-4">
              {[
                ["Sold", totalSessionsSold],
                ["Coached", totalUsedSessions],
                ["Left", totalRemainingSessions],
              ].map(([label, value]) => (
                <div key={label}>
                  <dt className="text-[13px] text-ink-soft">{label}</dt>
                  <dd className="numerals text-[30px]">{value}</dd>
                </div>
              ))}
            </dl>
            <div className="mt-5">
              <div className="mb-1.5 flex justify-between text-[13px] text-ink-soft">
                <span>Coached so far</span>
                <span className="numerals text-[15px] text-ink">{packageUsagePercent}%</span>
              </div>
              <div
                className="h-3 overflow-hidden rounded-full bg-floor ring-1 ring-inset ring-steel"
                role="progressbar"
                aria-valuenow={packageUsagePercent}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-label="Package sessions coached"
              >
                <div className="h-full bg-ink" style={{ width: `${packageUsagePercent}%` }} />
              </div>
            </div>
          </div>
        </Panel>
      </section>

      <section className="grid gap-6 lg:grid-cols-2">
        <Panel>
          <PanelHeader
            title="Latest bookings"
            action={<Link href="/trainer/bookings" className={viewAllLink}>See all</Link>}
          />
          {recentBookings.length > 0 ? (
            <ul className="divide-y divide-steel">
              {recentBookings.map((booking) => (
                <li key={booking.id} className="flex items-center justify-between gap-4 px-5 py-3.5">
                  <div className="min-w-0">
                    <p className="truncate font-semibold">{booking.clientEmail}</p>
                    <p className="text-[13px] text-ink-soft">
                      {formatSessionDay(booking.startTime)}, {formatTime(booking.startTime)}
                    </p>
                  </div>
                  <StatusPlate tone={bookingTone(booking.status)}>
                    {toSentenceCase(booking.status)}
                  </StatusPlate>
                </li>
              ))}
            </ul>
          ) : (
            <EmptyState
              title="No bookings yet"
              description="When clients book one of your slots it shows up here first."
            />
          )}
        </Panel>

        <Panel>
          <PanelHeader
            title="Newest clients"
            action={<Link href="/trainer/clients" className={viewAllLink}>See all</Link>}
          />
          {recentClients.length > 0 ? (
            <ul className="divide-y divide-steel">
              {recentClients.map((client) => (
                <li key={client.id} className="flex items-center justify-between gap-4 px-5 py-3.5">
                  <div className="min-w-0">
                    <p className="truncate font-semibold">{client.clientUsername}</p>
                    <p className="truncate text-[13px] text-ink-soft">
                      {client.clientEmail}, added {formatDate(client.createdAt)}
                    </p>
                  </div>
                  {client.status !== "ACTIVE" && (
                    <StatusPlate tone={clientTone(client.status)}>Paused</StatusPlate>
                  )}
                </li>
              ))}
            </ul>
          ) : (
            <EmptyState
              title="No clients yet"
              description="Add a client to start selling packages and logging progress."
              action={
                <Link href="/trainer/clients" className={buttonClasses("secondary", "sm")}>
                  Add a client
                </Link>
              }
            />
          )}
        </Panel>
      </section>
    </div>
  );
}
