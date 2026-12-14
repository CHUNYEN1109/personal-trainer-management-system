type FormMessageVariant = "success" | "error" | "info";

type FormMessageProps = {
  message: string;
  variant?: FormMessageVariant;
  className?: string;
};

const stripe: Record<FormMessageVariant, string> = {
  success: "border-l-plate-green",
  error: "border-l-plate-red",
  info: "border-l-plate-blue",
};

export function FormMessage({
  message,
  variant = "info",
  className = "",
}: FormMessageProps) {
  if (!message) {
    return null;
  }

  return (
    <p
      role={variant === "error" ? "alert" : "status"}
      className={`rounded-[var(--radius-panel)] border border-steel border-l-4 bg-white px-4 py-3 text-[14px] ${stripe[variant]} ${className}`}
    >
      {message}
    </p>
  );
}
