import React from 'react';
import { CheckCircle2, Info, AlertTriangle, XCircle, X } from 'lucide-react';
import { useMarketplace } from '../../context/MarketplaceContext';

export const ToastRegion: React.FC = () => {
  const { toasts, dismissToast } = useMarketplace();

  if (toasts.length === 0) return null;

  return (
    <div
      aria-live="polite"
      className="fixed bottom-4 right-4 z-50 flex flex-col gap-2 max-w-sm w-full pointer-events-none px-4 sm:px-0"
    >
      {toasts.map((t) => {
        const icon =
          t.variant === 'success' ? (
            <CheckCircle2 className="w-4 h-4 text-success shrink-0 mt-0.5" />
          ) : t.variant === 'warning' ? (
            <AlertTriangle className="w-4 h-4 text-warning shrink-0 mt-0.5" />
          ) : t.variant === 'error' ? (
            <XCircle className="w-4 h-4 text-light-error shrink-0 mt-0.5" />
          ) : (
            <Info className="w-4 h-4 text-light-primary shrink-0 mt-0.5" />
          );

        return (
          <div
            key={t.id}
            className="pointer-events-auto bg-light-surface-container-lowest border border-light-outline-variant rounded p-3 shadow-sm flex items-start justify-between gap-3"
          >
            <div className="flex items-start gap-2.5 min-w-0">
              {icon}
              <div className="min-w-0">
                <p className="font-label text-label-lg text-light-on-surface">{t.title}</p>
                {t.description && (
                  <p className="font-body text-body-sm text-light-on-surface-variant mt-0.5">
                    {t.description}
                  </p>
                )}
              </div>
            </div>
            <button
              type="button"
              onClick={() => dismissToast(t.id)}
              aria-label="Dismiss notification"
              className="text-light-outline hover:text-light-on-surface p-0.5 shrink-0"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        );
      })}
    </div>
  );
};
