"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Button,
  EmptyState,
  FormMessage,
  PageHeader,
  PageStatus,
  Panel,
  PanelHeader,
  StatusPlate,
} from "@/components/ui";
import { useAuth } from "@/context/AuthContext";
import {
  completeBooking,
  confirmBooking,
  getTrainerBookings,
  rejectBooking,
} from "@/lib/api/bookings";
import {
  bookingTone,
  byStartTime,
  formatSessionDay,
  formatTime,
  toSentenceCase,
} from "@/lib/status";
import type { BookingResponse } from "@/types/bookings";

function BookingRow({
  booking,
  children,
}: {
  booking: BookingResponse;
  children?: React.ReactNode;
}) {
  return (
    <li className="flex flex-col gap-3 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
      <div className="min-w-0">
        <p className="flex flex-wrap items-center gap-x-3 gap-y-1">
          <span className="numerals text-[22px] leading-tight">
            {formatSessionDay(booking.startTime)}, {formatTime(booking.startTime)}–
            {formatTime(booking.endTime)}
          </span>
          <StatusPlate tone={bookingTone(booking.status)}>
            {toSentenceCase(booking.status)}
          </StatusPlate>
        </p>
        <p className="truncate text-[14px] text-ink-soft">{booking.clientEmail}</p>
      </div>
      {children && <div className="flex shrink-0 gap-2">{children}</div>}
    </li>
  );
}

export default function TrainerBookingsPage() {
  const router = useRouter();
  const { currentUser, token, isLoading } = useAuth();

  const [bookings, setBookings] = useState<BookingResponse[]>([]);
  const [pageLoading, setPageLoading] = useState(true);
  const [actionLoadingBookingId, setActionLoadingBookingId] = useState<
    number | null
  >(null);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const loadTrainerBookings = useCallback(async () => {
    if (!token) {
      return;
    }

    try {
      setPageLoading(true);
      setError("");

      const bookingsData = await getTrainerBookings(token);

      setBookings(bookingsData);
    } catch (exception) {
      const errorMessage =
        exception instanceof Error
          ? exception.message
          : "Couldn't load your bookings. Refresh to try again.";

      setError(errorMessage);
    } finally {
      setPageLoading(false);
    }
  }, [token]);

  useEffect(() => {
    if (isLoading) {
      return;
    }

    if (!currentUser || !token) {
      router.push("/login");
      return;
    }

    if (currentUser.role !== "TRAINER") {
      router.push("/unauthorized");
    }
  }, [currentUser, isLoading, router, token]);

  useEffect(() => {
    if (isLoading || !currentUser || !token || currentUser.role !== "TRAINER") {
      return;
    }

    const timer = window.setTimeout(() => {
      void loadTrainerBookings();
    }, 0);

    return () => window.clearTimeout(timer);
  }, [currentUser, isLoading, loadTrainerBookings, token]);

  async function handleConfirmBooking(bookingId: number) {
    if (!token) {
      router.push("/login");
      return;
    }

    try {
      setActionLoadingBookingId(bookingId);
      setMessage("");
      setError("");

      await confirmBooking(token, bookingId);

      setMessage("Booking confirmed.");
      await loadTrainerBookings();
    } catch (exception) {
      const errorMessage =
        exception instanceof Error
          ? exception.message
          : "Couldn't confirm that booking. Refresh and try again.";

      setError(errorMessage);
    } finally {
      setActionLoadingBookingId(null);
    }
  }

  async function handleRejectBooking(bookingId: number) {
    if (!token) {
      router.push("/login");
      return;
    }

    try {
      setActionLoadingBookingId(bookingId);
      setMessage("");
      setError("");

      await rejectBooking(token, bookingId);

      setMessage("Booking rejected. The slot is open again.");
      await loadTrainerBookings();
    } catch (exception) {
      const errorMessage =
        exception instanceof Error
          ? exception.message
          : "Couldn't reject that booking. Refresh and try again.";

      setError(errorMessage);
    } finally {
      setActionLoadingBookingId(null);
    }
  }

  async function handleCompleteBooking(bookingId: number) {
    if (!token) {
      router.push("/login");
      return;
    }

    try {
      setActionLoadingBookingId(bookingId);
      setMessage("");
      setError("");

      await completeBooking(token, bookingId);

      setMessage("Session completed. One session came off the client's package.");
      await loadTrainerBookings();
    } catch (exception) {
      const errorMessage =
        exception instanceof Error
          ? exception.message
          : "Couldn't complete that session. The client may have no sessions left in their package.";

      setError(errorMessage);
    } finally {
      setActionLoadingBookingId(null);
    }
  }

  if (isLoading || pageLoading) {
    return <PageStatus message="Loading your bookings…" />;
  }

  const pending = bookings.filter((booking) => booking.status === "PENDING").sort(byStartTime);
  const confirmed = bookings.filter((booking) => booking.status === "CONFIRMED").sort(byStartTime);
  const history = bookings
    .filter((booking) => !["PENDING", "CONFIRMED"].includes(booking.status))
    .sort((first, second) => byStartTime(second, first));

  return (
    <div>
      <PageHeader
        title="Bookings"
        description="Answer new requests, then mark sessions completed once they're done. Completing a session takes one off the client's package."
      />

      <div className="mb-6 space-y-3">
        <FormMessage message={message} variant="success" />
        <FormMessage message={error} variant="error" />
      </div>

      <div className="space-y-8">
        <Panel className={pending.length > 0 ? "border-l-4 border-l-plate-yellow" : ""}>
          <PanelHeader
            title={`Waiting for you (${pending.length})`}
            description="Clients have asked for these times."
          />
          {pending.length === 0 ? (
            <EmptyState title="You're all caught up" description="New booking requests appear here." />
          ) : (
            <ul className="divide-y divide-steel">
              {pending.map((booking) => {
                const busy = actionLoadingBookingId === booking.id;
                return (
                  <BookingRow key={booking.id} booking={booking}>
                    <Button size="sm" onClick={() => handleConfirmBooking(booking.id)} disabled={busy}>
                      {busy ? "Saving…" : "Confirm"}
                    </Button>
                    <Button
                      size="sm"
                      variant="secondary"
                      onClick={() => handleRejectBooking(booking.id)}
                      disabled={busy}
                    >
                      Reject
                    </Button>
                  </BookingRow>
                );
              })}
            </ul>
          )}
        </Panel>

        <Panel>
          <PanelHeader title={`Confirmed (${confirmed.length})`} description="Sessions in the diary." />
          {confirmed.length === 0 ? (
            <EmptyState title="No confirmed sessions" description="Confirm a request and it moves here." />
          ) : (
            <ul className="divide-y divide-steel">
              {confirmed.map((booking) => {
                const busy = actionLoadingBookingId === booking.id;
                return (
                  <BookingRow key={booking.id} booking={booking}>
                    <Button size="sm" onClick={() => handleCompleteBooking(booking.id)} disabled={busy}>
                      {busy ? "Saving…" : "Mark completed"}
                    </Button>
                  </BookingRow>
                );
              })}
            </ul>
          )}
        </Panel>

        {history.length > 0 && (
          <Panel>
            <PanelHeader title="History" />
            <ul className="divide-y divide-steel">
              {history.map((booking) => (
                <BookingRow key={booking.id} booking={booking} />
              ))}
            </ul>
          </Panel>
        )}
      </div>
    </div>
  );
}
