import { HTMLAttributes } from "react";
import type { PlateTone } from "@/lib/status";

type StatusPlateProps = HTMLAttributes<HTMLSpanElement> & {
  tone?: PlateTone;
};

const toneClasses: Record<PlateTone, string> = {
  yellow: "bg-plate-yellow text-ink",
  blue: "bg-plate-blue text-white",
  green: "bg-plate-green text-white",
  red: "bg-plate-red text-white",
  white: "bg-plate-white text-ink-soft ring-1 ring-inset ring-steel",
  ink: "bg-ink text-chalk",
};

/** A status chip drawn as a solid bumper plate. */
export function StatusPlate({
  tone = "white",
  className = "",
  children,
  ...props
}: StatusPlateProps) {
  return (
    <span
      className={`inline-flex shrink-0 items-center rounded-full px-2.5 py-0.5 text-[13px] font-semibold leading-5 ${toneClasses[tone]} ${className}`}
      {...props}
    >
      {children}
    </span>
  );
}
