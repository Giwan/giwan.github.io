import React from 'react';

export function StackedBarLegend() {
  return (
    <div className="mt-2 flex gap-4 text-xs text-muted-foreground">
      <span className="flex items-center gap-1">
        <span className="inline-block h-3 w-3" style={{ backgroundColor: 'var(--color-editorial)' }} />
        confirmed
      </span>
      <span className="flex items-center gap-1">
        <span className="inline-block h-3 w-3" style={{ backgroundColor: 'var(--color-muted-foreground)' }} />
        pending
      </span>
    </div>
  );
}
