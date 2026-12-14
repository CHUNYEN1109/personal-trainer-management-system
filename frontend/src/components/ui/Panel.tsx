import { HTMLAttributes, ReactNode } from "react";

type PanelProps = HTMLAttributes<HTMLElement> & {
  as?: "section" | "div" | "article";
};

/** Flat chalk panel with a steel border: the one container style. */
export function Panel({
  as: Tag = "section",
  className = "",
  children,
  ...props
}: PanelProps) {
  return (
    <Tag
      className={`rounded-[var(--radius-panel)] border border-steel bg-chalk ${className}`}
      {...props}
    >
      {children}
    </Tag>
  );
}

type PanelHeaderProps = {
  title: string;
  description?: string;
  action?: ReactNode;
};

export function PanelHeader({ title, description, action }: PanelHeaderProps) {
  return (
    <div className="flex flex-wrap items-start justify-between gap-3 border-b border-steel px-5 py-4">
      <div>
        <h2 className="text-[19px] font-semibold leading-tight">{title}</h2>
        {description && (
          <p className="mt-1 max-w-[70ch] text-[13px] text-ink-soft">
            {description}
          </p>
        )}
      </div>
      {action}
    </div>
  );
}
