import type { BookingStatus, TrainingSlotStatus } from "@/types/bookings";

/**
 * Plate colours carry meaning across the app:
 * yellow = needs action, blue = confirmed/booked, green = done,
 * red = rejected, white = cancelled/inactive, ink = open/active.
 */
export type PlateTone = "yellow" | "blue" | "green" | "red" | "white" | "ink";

export function toSentenceCase(value: string) {
  const text = value.replace(/_/g, " ").toLowerCase();
  return text.charAt(0).toUpperCase() + text.slice(1);
}

const bookingTones: Record<BookingStatus, PlateTone> = {
  PENDING: "yellow",
  CONFIRMED: "blue",
  COMPLETED: "green",
  REJECTED: "red",
  CANCELLED: "white",
};

const slotTones: Record<TrainingSlotStatus, PlateTone> = {
  AVAILABLE: "ink",
  BOOKED: "blue",
  CANCELLED: "white",
};

export function bookingTone(status: string): PlateTone {
  return bookingTones[status as BookingStatus] ?? "white";
}

export function slotTone(status: string): PlateTone {
  return slotTones[status as TrainingSlotStatus] ?? "white";
}

export function clientTone(status: string): PlateTone {
  return status === "ACTIVE" ? "ink" : "white";
}

export function formatDateTime(value: string) {
  return new Intl.DateTimeFormat("en-IE", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(value));
}

export function formatDate(value: string) {
  return new Intl.DateTimeFormat("en-IE", { dateStyle: "medium" }).format(
    new Date(value),
  );
}

export function formatTime(value: string) {
  return new Intl.DateTimeFormat("en-IE", { timeStyle: "short" }).format(
    new Date(value),
  );
}

export function formatSessionDay(value: string) {
  return new Intl.DateTimeFormat("en-IE", {
    weekday: "short",
    day: "numeric",
    month: "short",
  }).format(new Date(value));
}

/** Group items by calendar day of `getDate(item)`, keeping input order. */
export function groupByDay<T>(items: T[], getDate: (item: T) => string) {
  const groups = new Map<string, { label: string; items: T[] }>();

  for (const item of items) {
    const date = new Date(getDate(item));
    const key = date.toDateString();
    const label = new Intl.DateTimeFormat("en-IE", {
      weekday: "long",
      day: "numeric",
      month: "long",
    }).format(date);

    if (!groups.has(key)) {
      groups.set(key, { label, items: [] });
    }
    groups.get(key)!.items.push(item);
  }

  return [...groups.values()];
}

export function byStartTime(first: { startTime: string }, second: { startTime: string }) {
  return new Date(first.startTime).getTime() - new Date(second.startTime).getTime();
}
