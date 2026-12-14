import type { Trophy } from "@/lib/api/api";

const stamps: Record<string, string> = {
  FIRST_SESSION_COMPLETED: "1",
  FIVE_SESSIONS_COMPLETED: "5",
  TEN_SESSIONS_COMPLETED: "10",
  FIRST_PROGRESS_RECORDED: "1st",
};

/** A trophy drawn as a bumper plate stamped with its milestone. */
export function TrophyPlate({
  trophy,
  size = "lg",
  locked = false,
}: {
  trophy: Pick<Trophy, "type">;
  size?: "sm" | "lg";
  /** Not earned yet: drawn as an empty, dashed plate. */
  locked?: boolean;
}) {
  const stamp = stamps[trophy.type] ?? "★";
  const dimension = size === "lg" ? "h-24 w-24" : "h-11 w-11";
  const text = size === "lg" ? (stamp.length > 2 ? "text-[26px]" : "text-[38px]") : "text-[17px]";

  return (
    <span
      aria-hidden="true"
      className={`relative inline-flex shrink-0 items-center justify-center rounded-full ${
        locked ? "border-2 border-dashed border-steel text-ink-soft" : "bg-ink text-chalk"
      } ${dimension}`}
    >
      {!locked && <span className="absolute inset-[14%] rounded-full border border-ink-soft" />}
      <span className={`numerals relative ${text}`}>{stamp}</span>
    </span>
  );
}
