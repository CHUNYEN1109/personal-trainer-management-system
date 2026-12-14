import {
  InputHTMLAttributes,
  ReactNode,
  SelectHTMLAttributes,
  TextareaHTMLAttributes,
} from "react";

export const fieldClasses =
  "w-full rounded-[var(--radius-panel)] border border-steel bg-white px-3 py-2.5 text-[15px] text-ink placeholder:text-ink-soft/70 transition-colors hover:border-ink-soft focus:border-plate-blue focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-plate-blue disabled:opacity-60";

type FieldWrapperProps = {
  id?: string;
  label?: string;
  hint?: string;
  error?: string;
  children: ReactNode;
};

function FieldWrapper({ id, label, hint, error, children }: FieldWrapperProps) {
  return (
    <div>
      {label && (
        <label htmlFor={id} className="mb-1.5 block text-[13px] font-semibold">
          {label}
        </label>
      )}
      {children}
      {hint && !error && (
        <p className="mt-1.5 text-[13px] text-ink-soft">{hint}</p>
      )}
      {error && (
        <p className="mt-1.5 text-[13px] font-medium text-plate-red">{error}</p>
      )}
    </div>
  );
}

type CommonProps = { label?: string; hint?: string; error?: string };

export function Input({
  id,
  label,
  hint,
  error,
  className = "",
  ...props
}: InputHTMLAttributes<HTMLInputElement> & CommonProps) {
  return (
    <FieldWrapper id={id} label={label} hint={hint} error={error}>
      <input id={id} className={`${fieldClasses} ${className}`} {...props} />
    </FieldWrapper>
  );
}

export function Select({
  id,
  label,
  hint,
  error,
  className = "",
  children,
  ...props
}: SelectHTMLAttributes<HTMLSelectElement> & CommonProps) {
  return (
    <FieldWrapper id={id} label={label} hint={hint} error={error}>
      <select id={id} className={`${fieldClasses} ${className}`} {...props}>
        {children}
      </select>
    </FieldWrapper>
  );
}

export function Textarea({
  id,
  label,
  hint,
  error,
  className = "",
  ...props
}: TextareaHTMLAttributes<HTMLTextAreaElement> & CommonProps) {
  return (
    <FieldWrapper id={id} label={label} hint={hint} error={error}>
      <textarea id={id} className={`${fieldClasses} ${className}`} {...props} />
    </FieldWrapper>
  );
}
