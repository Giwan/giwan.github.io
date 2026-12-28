import React, { useState, useEffect, useRef } from 'react';
import { X, RefreshCw, Download } from 'lucide-react';

interface UpdateNotificationProps {
  onUpdate: () => void;
  onDismiss: () => void;
  isVisible: boolean;
}

const spinnerClassName = (isUpdating: boolean): string =>
  `h-4 w-4 mr-1 ${isUpdating ? 'animate-spin' : ''}`;

const UpdateNotification: React.FC<UpdateNotificationProps> = ({
  onUpdate,
  onDismiss,
  isVisible
}) => {
  const [isAnimating, setIsAnimating] = useState(false);
  const [isUpdating, setIsUpdating] = useState(false);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (isVisible) {
      timerRef.current = setTimeout(() => setIsAnimating(true), 100);
    } else {
      setIsAnimating(false);
    }
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, [isVisible]);

  const finishAndDismiss = (action: () => void) => {
    if (timerRef.current) clearTimeout(timerRef.current);
    document.getElementById("main-content")?.focus();
    setIsAnimating(false);
    timerRef.current = setTimeout(action, 200);
  };

  const handleUpdate = () => {
    if (isUpdating) return;
    setIsUpdating(true);
    finishAndDismiss(onUpdate);
  };

  const handleDismiss = () => finishAndDismiss(onDismiss);

  return (
    <div
      role="status"
      aria-live="polite"
      aria-atomic="true"
      className="fixed bottom-20 right-4 z-50 max-w-sm"
    >
      {isVisible && (
        <div
          className={`transition-all duration-300 ease-in-out ${
            isAnimating ? 'translate-y-0 opacity-100' : 'translate-y-full opacity-0'
          }`}
        >
          <div className="bg-background border border-control-border rounded-lg shadow-lg p-4 text-foreground">
            <div className="flex items-start justify-between mb-3">
              <div className="flex items-center">
                <Download className="h-5 w-5 text-editorial mr-2 flex-shrink-0" aria-hidden="true" />
                <h3 className="text-sm font-medium text-foreground">
                  Update Available
                </h3>
              </div>
              <button
                type="button"
                onClick={handleDismiss}
                className="focus-editorial inline-flex h-9 w-9 items-center justify-center rounded-md text-muted-foreground hover:text-foreground transition-colors"
                aria-label="Dismiss update notification"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <p className="text-sm text-muted-foreground mb-4">
              A new version of the blog is available. Update now to get the latest content and features.
            </p>

            <div className="flex gap-2">
              <button
                type="button"
                aria-disabled={isUpdating}
                onClick={handleUpdate}
                className="focus-editorial inline-flex min-h-9 items-center px-3 py-2 bg-primary text-primary-foreground hover:bg-primary/90 text-sm font-medium rounded-md transition-colors"
              >
                <RefreshCw className={spinnerClassName(isUpdating)} aria-hidden="true" />
                {isUpdating ? 'Updating...' : 'Update'}
              </button>
              <button
                type="button"
                onClick={handleDismiss}
                className="focus-editorial inline-flex min-h-9 items-center px-3 py-2 bg-secondary text-secondary-foreground hover:bg-accent text-sm font-medium rounded-md transition-colors"
              >
                Later
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default UpdateNotification;
