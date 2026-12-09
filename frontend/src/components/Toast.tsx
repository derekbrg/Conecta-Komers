import { useEffect } from "react";

export function Toast({
  message,
  variant = "success",
  onClose,
}: {
  message: string;
  variant?: "success" | "error";
  onClose: () => void;
}) {
  useEffect(() => {
    const timer = setTimeout(onClose, 3000);
    return () => clearTimeout(timer);
  }, [onClose]);

  const tone =
    variant === "success"
      ? "border-mint bg-mint-soft text-ink"
      : "border-danger bg-surface text-danger";

  return (
    <div
      role="status"
      className={`animate-toast fixed bottom-4 left-1/2 z-50 -translate-x-1/2 rounded-action border px-4 py-3 text-body shadow-overlay ${tone}`}
    >
      {message}
    </div>
  );
}
