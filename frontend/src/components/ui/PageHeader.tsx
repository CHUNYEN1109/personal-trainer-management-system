import { ReactNode } from "react";

type PageHeaderProps = {
  title: string;
  description?: string;
  action?: ReactNode;
};

export function PageHeader({ title, description, action }: PageHeaderProps) {
  return (
    <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <h1 className="font-display text-[38px]">{title}</h1>
        {description && (
          <p className="mt-2 max-w-[65ch] text-ink-soft">{description}</p>
        )}
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  );
}

/** Centered loading / redirect message used while auth is resolving. */
export function PageStatus({ message }: { message: string }) {
  return (
    <div className="flex min-h-[50vh] items-center justify-center px-6">
      <p className="text-ink-soft" role="status">
        {message}
      </p>
    </div>
  );
}
