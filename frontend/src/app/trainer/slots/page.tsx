"use client";

import { FormEvent, useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Button,
  EmptyState,
  FormMessage,
  Input,
  PageHeader,
  PageStatus,
  Panel,
  PanelHeader,
  StatusPlate,
} from "@/components/ui";
import { useAuth } from "@/context/AuthContext";
import {
  cancelTrainingSlot,
  createTrainingSlot,
  getTrainerSlots,
} from "@/lib/api/bookings";
import {
  byStartTime,
  formatTime,
  groupByDay,
  slotTone,
  toSentenceCase,
} from "@/lib/status";
import type { TrainingSlotResponse } from "@/types/bookings";

function toLocalDateTimeValue(date: Date) {
  const timezoneOffset = date.getTimezoneOffset() * 60000;
  return new Date(date.getTime() - timezoneOffset).toISOString().slice(0, 16);
}

function getDefaultStartTime() {
  const now = new Date();
  const defaultStartTime = new Date(now.getTime() + 24 * 60 * 60 * 1000);
  defaultStartTime.setMinutes(0, 0, 0);

  return toLocalDateTimeValue(defaultStartTime);
}

function getDefaultEndTime() {
  const now = new Date();
  const defaultStartTime = new Date(now.getTime() + 24 * 60 * 60 * 1000);
  defaultStartTime.setMinutes(0, 0, 0);

  const defaultEndTime = new Date(defaultStartTime.getTime() + 60 * 60 * 1000);

  return toLocalDateTimeValue(defaultEndTime);
}

export default function TrainerSlotsPage() {
  const router = useRouter();
  const { currentUser, token, isLoading } = useAuth();

  const [startTime, setStartTime] = useState(getDefaultStartTime);
  const [endTime, setEndTime] = useState(getDefaultEndTime);
  const [trainerSlots, setTrainerSlots] = useState<TrainingSlotResponse[]>([]);
  const [isLoadingSlots, setIsLoadingSlots] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  // Captured once per visit: slots that have already ended drop off the list.
  const [pageOpenedAt] = useState(() => Date.now());

  const loadTrainerSlots = useCallback(async () => {
    if (!token) {
      return;
    }

    try {
      setIsLoadingSlots(true);
      const slots = await getTrainerSlots(token);
      setTrainerSlots(slots);
    } catch (exception) {
      const errorMessage =
        exception instanceof Error
          ? exception.message
          : "Couldn't load your slots. Refresh to try again.";

      setError(errorMessage);
    } finally {
      setIsLoadingSlots(false);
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
      return;
    }

    const timeoutId = window.setTimeout(() => {
      void loadTrainerSlots();
    }, 0);

    return () => window.clearTimeout(timeoutId);
  }, [currentUser, isLoading, loadTrainerSlots, router, token]);

  async function handleCreateSlot(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!token) {
      router.push("/login");
      return;
    }

    if (!startTime || !endTime) {
      setError("Choose a start and an end time.");
      return;
    }

    if (new Date(endTime) <= new Date(startTime)) {
      setError("The end time needs to be after the start time.");
      return;
    }

    try {
      setIsSubmitting(true);
      setMessage("");
      setError("");

      await createTrainingSlot(token, {
        startTime,
        endTime,
      });

      setMessage("Slot opened. Clients can book it now.");

      await loadTrainerSlots();

      const nextStartTime = new Date(
        new Date(startTime).getTime() + 60 * 60 * 1000,
      );
      const nextEndTime = new Date(nextStartTime.getTime() + 60 * 60 * 1000);

      setStartTime(toLocalDateTimeValue(nextStartTime));
      setEndTime(toLocalDateTimeValue(nextEndTime));
    } catch (exception) {
      const errorMessage =
        exception instanceof Error
          ? exception.message
          : "Couldn't open that slot. Check it doesn't overlap another one.";

      setError(errorMessage);
    } finally {
      setIsSubmitting(false);
    }
  }

  async function handleCancelSlot(slotId: number) {
    if (!token) {
      router.push("/login");
      return;
    }

    const confirmed = window.confirm(
      "Close this slot? Clients won't be able to book it.",
    );

    if (!confirmed) {
      return;
    }

    try {
      setMessage("");
      setError("");

      await cancelTrainingSlot(token, slotId);

      setMessage("Slot closed.");
      await loadTrainerSlots();
    } catch (exception) {
      const errorMessage =
        exception instanceof Error
          ? exception.message
          : "Couldn't close that slot. Refresh and try again.";

      setError(errorMessage);
    }
  }

  if (isLoading) {
    return <PageStatus message="Checking your sign-in…" />;
  }

  if (!currentUser || currentUser.role !== "TRAINER") {
    return <PageStatus message="Redirecting…" />;
  }

  const upcoming = trainerSlots
    .filter((slot) => new Date(slot.endTime).getTime() >= pageOpenedAt)
    .sort(byStartTime);
  const slotDays = groupByDay(upcoming, (slot) => slot.startTime);
  const openCount = upcoming.filter((slot) => slot.status === "AVAILABLE").length;

  return (
    <div>
      <PageHeader
        title="Slots"
        description="Open the times you can train. Clients see open slots and send you a booking request."
      />

      <div className="mb-6 space-y-3">
        <FormMessage message={message} variant="success" />
        <FormMessage message={error} variant="error" />
      </div>

      <div className="grid items-start gap-8 lg:grid-cols-[22rem_1fr]">
        <Panel className="lg:sticky lg:top-6">
          <PanelHeader title="Open a slot" description="After saving, the form moves on an hour so you can add the next one." />
          <form onSubmit={handleCreateSlot} className="space-y-4 p-5">
            <Input
              id="startTime"
              type="datetime-local"
              label="Starts"
              value={startTime}
              onChange={(event) => setStartTime(event.target.value)}
              required
            />
            <Input
              id="endTime"
              type="datetime-local"
              label="Ends"
              value={endTime}
              onChange={(event) => setEndTime(event.target.value)}
              required
            />
            <Button type="submit" disabled={isSubmitting} className="w-full">
              {isSubmitting ? "Opening…" : "Open slot"}
            </Button>
          </form>
        </Panel>

        <Panel>
          <PanelHeader
            title="Your upcoming slots"
            description={`${openCount} open, ${upcoming.length - openCount} booked or closed`}
          />
          {isLoadingSlots && trainerSlots.length === 0 ? (
            <p className="px-5 py-6 text-ink-soft">Loading slots…</p>
          ) : slotDays.length === 0 ? (
            <EmptyState
              title="No upcoming slots"
              description="Open your first slot and clients can start booking."
            />
          ) : (
            slotDays.map((day) => (
              <section key={day.label} className="border-b border-steel last:border-b-0">
                <h3 className="bg-floor/60 px-5 py-2 text-[13px] font-semibold text-ink-soft">
                  {day.label}
                </h3>
                <ul className="divide-y divide-steel">
                  {day.items.map((slot) => (
                    <li key={slot.id} className="flex items-center justify-between gap-4 px-5 py-3">
                      <div className="flex flex-wrap items-center gap-3">
                        <span className="numerals text-[22px]">
                          {formatTime(slot.startTime)}–{formatTime(slot.endTime)}
                        </span>
                        <StatusPlate tone={slotTone(slot.status)}>
                          {slot.status === "AVAILABLE" ? "Open" : toSentenceCase(slot.status)}
                        </StatusPlate>
                      </div>
                      {slot.status === "AVAILABLE" && (
                        <Button variant="ghost" size="sm" onClick={() => handleCancelSlot(slot.id)}>
                          Close slot
                        </Button>
                      )}
                    </li>
                  ))}
                </ul>
              </section>
            ))
          )}
        </Panel>
      </div>
    </div>
  );
}
