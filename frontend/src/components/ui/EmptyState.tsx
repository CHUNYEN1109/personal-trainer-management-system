import { ReactNode } from "react";

type EmptyStateProps = {
  title: string;
  description?: string;
  action?: ReactNode;
};

export function EmptyState({ title, description, action }: EmptyStateProps) {
  return (
    <div className="px-5 py-10">
      <p className="text-[17px] font-semibold">{title}</p>
      {description && (
        <p className="mt-1 max-w-[60ch] text-[14px] text-ink-soft">
          {description}
        </p>
      )}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}
