import React from 'react';

type Props = {
  message: string;
};

export function ErrorAlert({ message }: Props) {
  return (
    <p
      role="alert"
      className="rounded-none border border-editorial bg-editorial px-3 py-2 text-sm text-editorial-foreground"
    >
      {message}
    </p>
  );
}
