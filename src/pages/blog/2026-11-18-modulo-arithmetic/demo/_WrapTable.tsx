import React from 'react';
import type { WrapRow } from '../_visualData';

type Props = {
  rows: WrapRow[];
};

export function WrapTable({ rows }: Props) {
  return (
    <table className="sr-only">
      <caption>Wrap-around slots for the dividend</caption>
      <thead>
        <tr>
          <th scope="col">Slot</th>
          <th scope="col">Modulo result</th>
          <th scope="col">JavaScript remainder</th>
        </tr>
      </thead>
      <tbody>
        {rows.map((row) => (
          <tr key={row.slot}>
            <th scope="row">{row.slot}</th>
            <td>{row.isResult ? 'yes' : 'no'}</td>
            <td>{row.isRemainder ? 'yes' : 'no'}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
