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
  cancelClientBooking,
  createBooking,
  getAvailableSlots,
  getClientBookings,
} from "@/lib/api/bookings";
import {
  bookingTone,
  byStartTime,
  formatSessionDay,
  formatTime,
  groupByDay,
  toSentenceCase,
} from "@/lib/status";
import type { BookingResponse, TrainingSlotResponse } from "@/types/bookings";

export default function ClientBookingsPage() {
  const router = useRouter();
  const { currentUser, token, isLoading } = useAuth();

  const [availableSlots, setAvailableSlots] = useState<TrainingSlotResponse[]>(
    [],
  );
  const [bookings, setBookings] = useState<BookingResponse[]>([]);
  const [pageLoading, setPageLoading] = useState(true);
  const [actionLoadingSlotId, setActionLoadingSlotId] = useState<number | null>(
    null,
  );
  const [actionLoadingBookingId, setActionLoadingBookingId] = useState<
    number | null
  >(null);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  // Captured once per visit: slots that have already started can't be booked.
  const [pageOpenedAt] = useState(() => Date.now());

  const loadBookingData = useCallback(async () => {
    if (!token) {
      return;
    }

    try {
      setPageLoading(true);
      setError("");

      const [slotsData, bookingsData] = await Promise.all([
        getAvailableSlots(token),
        getClientBookings(token),
      ]);

      setAvailableSlots(slotsData);
      setBookings(bookingsData);
    } catch (exception) {
      const errorMessage =
        exception instanceof Error
          ? exception.message
          : "Couldn't load slots and bookings. Refresh to try again.";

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

    if (currentUser.role !== "CLIENT") {
      router.push("/unauthorized");
    }
  }, [currentUser, isLoading, router, token]);

  useEffect(() => {
    if (isLoading || !currentUser || !token || currentUser.role !== "CLIENT") {
      return;
    }

    const timer = window.setTimeout(() => {
      void loadBookingData();
    }, 0);

    return () => window.clearTimeout(timer);
  }, [currentUser, isLoading, loadBookingData, token]);

  async function handleBookSlot(slotId: number) {
    if (!token) {
      router.push("/login");
      return;
    }

    try {
      setActionLoadingSlotId(slotId);
      setMessage("");
      setError("");

      await createBooking(token, { slotId });

      setMessage("Booked. Your trainer will confirm it soon.");
      await loadBookingData();
    } catch (exception) {
      const errorMessage =
        exception instanceof Error ? exception.message : "Couldn't book that slot. It may have just been taken. Pick another.";

      setError(errorMessage);
    } finally {
      setActionLoadingSlotId(null);
    }
  }

  async function handleCancelBooking(bookingId: number) {
    if (!token) {
      router.push("/login");
      return;
    }

    const confirmed = window.confirm(
      "Cancel this booking? The slot will open up for other clients.",
    );

    if (!confirmed) {
      return;
    }

    try {
      setActionLoadingBookingId(bookingId);
      setMessage("");
      setError("");

      await cancelClientBooking(token, bookingId);

      setMessage("Booking cancelled.");
      await loadBookingData();
    } catch (exception) {
      const errorMessage =
        exception instanceof Error
          ? exception.message
          : "Couldn't cancel that booking. Refresh and try again.";

      setError(errorMessage);
    } finally {
      setActionLoadingBookingId(null);
    }
  }

  if (isLoading || pageLoading) {
    return <PageStatus message="Loading open slots and your bookings…" />;
  }

  const futureSlots = availableSlots
    .filter((slot) => new Date(slot.startTime).getTime() > pageOpenedAt)
    .sort(byStartTime);
  const slotDays = groupByDay(futureSlots, (slot) => slot.startTime);
  const activeBookings = bookings
    .filter((booking) => booking.status === "PENDING" || booking.status === "CONFIRMED")
    .sort(byStartTime);
  const pastBookings = bookings
    .filter((booking) => booking.status !== "PENDING" && booking.status !== "CONFIRMED")
    .sort((first, second) => byStartTime(second, first));

  return (
    <div>
      <PageHeader
        title="Book a session"
        description="Pick an open slot from your trainer. It stays pending until they confirm it."
      />

      <div className="mb-6 space-y-3">
        <FormMessage message={message} variant="success" />
        <FormMessage message={error} variant="error" />
      </div>

      <div className="grid gap-8 lg:grid-cols-[1.25fr_1fr]">
        <Panel>
          <PanelHeader
            title="Open slots"
            description={`${futureSlots.length} ${futureSlots.length === 1 ? "slot" : "slots"} you can book`}
          />
          {slotDays.length === 0 ? (
            <EmptyState
              title="No open slots right now"
              description="Your trainer hasn't opened any new times yet. Check back soon."
            />
          ) : (
            <div>
              {slotDays.map((day) => (
                <section key={day.label} className="border-b border-steel last:border-b-0">
                  <h3 className="bg-floor/60 px-5 py-2 text-[13px] font-semibold text-ink-soft">
                    {day.label}
                  </h3>
                  <ul className="divide-y divide-steel">
                    {day.items.map((slot) => (
                      <li key={slot.id} className="flex items-center justify-between gap-4 px-5 py-3.5">
                        <div className="min-w-0">
                          <p className="numerals text-[24px] leading-tight">
                            {formatTime(slot.startTime)}–{formatTime(slot.endTime)}
                          </p>
                          <p className="truncate text-[13px] text-ink-soft">
                            with {slot.trainerEmail}
                          </p>
                        </div>
                        <Button
                          size="sm"
                          onClick={() => handleBookSlot(slot.id)}
                          disabled={actionLoadingSlotId === slot.id}
                        >
                          {actionLoadingSlotId === slot.id ? "Booking…" : "Book"}
                        </Button>
                      </li>
                    ))}
                  </ul>
                </section>
              ))}
            </div>
          )}
        </Panel>

        <div className="space-y-8">
          <Panel>
            <PanelHeader title="Coming up" />
            {activeBookings.length === 0 ? (
              <EmptyState
                title="Nothing booked"
                description="Book an open slot and it will show here while it waits for your trainer."
              />
            ) : (
              <ul className="divide-y divide-steel">
                {activeBookings.map((booking) => (
                  <li key={booking.id} className="px-5 py-4">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <p className="font-semibold">
                          {formatSessionDay(booking.startTime)},{" "}
                          {formatTime(booking.startTime)}–{formatTime(booking.endTime)}
                        </p>
                        <p className="text-[13px] text-ink-soft">with {booking.trainerEmail}</p>
                      </div>
                      <StatusPlate tone={bookingTone(booking.status)}>
                        {toSentenceCase(booking.status)}
                      </StatusPlate>
                    </div>
                    <Button
                      variant="ghost"
                      size="sm"
                      className="-ml-3 mt-2 text-plate-red hover:text-plate-red"
                      onClick={() => handleCancelBooking(booking.id)}
                      disabled={actionLoadingBookingId === booking.id}
                    >
                      {actionLoadingBookingId === booking.id ? "Cancelling…" : "Cancel booking"}
                    </Button>
                  </li>
                ))}
              </ul>
            )}
          </Panel>

          {pastBookings.length > 0 && (
            <Panel>
              <PanelHeader title="History" />
              <ul className="divide-y divide-steel">
                {pastBookings.map((booking) => (
                  <li key={booking.id} className="flex items-center justify-between gap-3 px-5 py-3">
                    <div>
                      <p className="text-[14px] font-semibold">
                        {formatSessionDay(booking.startTime)}, {formatTime(booking.startTime)}
                      </p>
                      <p className="text-[13px] text-ink-soft">with {booking.trainerEmail}</p>
                    </div>
                    <StatusPlate tone={bookingTone(booking.status)}>
                      {toSentenceCase(booking.status)}
                    </StatusPlate>
                  </li>
                ))}
              </ul>
            </Panel>
          )}
        </div>
      </div>
    </div>
  );
}
