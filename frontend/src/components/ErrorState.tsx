import { Button } from "./Button";

export function ErrorState({
  message,
  onRetry,
}: {
  message: string;
  onRetry: () => void;
}) {
  return (
    <div
      role="alert"
      className="rounded-card border border-danger/30 bg-surface px-6 py-8 text-center"
    >
      <p className="font-display text-title text-ink">Algo salió mal</p>
      <p className="mt-1 text-body text-ink-2">{message}</p>
      <div className="mt-4 flex justify-center">
        <Button variant="secondary" onClick={onRetry}>
          Reintentar
        </Button>
      </div>
    </div>
  );
}
