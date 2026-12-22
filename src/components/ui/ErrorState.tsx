import { AlertCircle, RotateCcw } from "lucide-react";
import { Button } from "./Button";

export function ErrorState({
  message,
  onRetry,
}: {
  message: string;
  onRetry?: () => void;
}) {
  return (
    <div
      role="alert"
      className="rounded-xl border border-rose-900/60 bg-rose-950/30 p-5"
    >
      <div className="flex items-start gap-3">
        <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-rose-400" />
        <div className="flex-1">
          <p className="font-semibold text-rose-100">Something went wrong</p>
          <p className="mt-1 text-sm text-rose-200/80">{message}</p>
          {onRetry ? (
            <Button
              variant="secondary"
              className="mt-4"
              onClick={onRetry}
            >
              <RotateCcw className="h-4 w-4" />
              Try again
            </Button>
          ) : null}
        </div>
      </div>
    </div>
  );
}
