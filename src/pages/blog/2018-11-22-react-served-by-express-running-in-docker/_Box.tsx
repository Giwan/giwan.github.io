import React from 'react';
import type { FlowBox } from './_boxes';

type Props = {
  box: FlowBox;
  isDetail?: boolean;
  onSelect: (box: FlowBox) => void;
};

const buttonClass =
  'focus-editorial w-full cursor-pointer rounded-none border border-border bg-card p-4 text-left transition-colors hover:border-editorial hover:text-editorial';

/** Presentational only: it renders a step and reports clicks. No state, no data. */
export function Box({ box, isDetail = false, onSelect }: Props) {
  return (
    <button
      type="button"
      className={buttonClass}
      aria-label={
        isDetail
          ? `Back to all steps. ${box.label}: ${box.description}`
          : `Show details for ${box.label}`
      }
      onClick={() => onSelect(box)}
    >
      <span className="block font-semibold">
        {box.label}
        {!isDetail && (
          <span aria-hidden="true" className="ml-2 text-editorial">
            ➔
          </span>
        )}
      </span>
      {isDetail && (
        <span className="mt-2 block text-sm text-muted-foreground">
          {box.description}
        </span>
      )}
    </button>
  );
}

export default Box;
