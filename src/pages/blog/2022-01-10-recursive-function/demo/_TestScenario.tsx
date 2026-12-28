import React from 'react';
import type { ExpectationResult } from '../_validate.scenarios';
import { runPassed } from './_testSummary';

type Props = {
  name: string;
  description: string;
  results: ExpectationResult[];
};

export function TestScenario({ name, description, results }: Props) {
  const passed = runPassed(results);

  return (
    <li className="border-b border-border py-1 last:border-0">
      <details>
        <summary className="min-h-6 cursor-pointer">
          <span className={passed ? 'text-editorial' : 'bg-editorial px-1 text-editorial-foreground'}>
            {passed ? 'PASS' : 'FAIL'}
          </span>
          <span className="ml-2">{name}</span>
        </summary>
        <p className="mt-1 text-muted-foreground">{description}</p>
        <table className="mt-2 w-full border-collapse text-xs">
          <caption className="sr-only">Assertions for {name}</caption>
          <thead>
            <tr className="border-b border-border text-left text-muted-foreground">
              <th scope="col" className="py-1 font-medium">Assertion</th>
              <th scope="col" className="py-1 font-medium">Expected</th>
              <th scope="col" className="py-1 font-medium">Actual</th>
            </tr>
          </thead>
          <tbody>
            {results.map((item) => (
              <tr key={item.label} className="border-b border-border last:border-0">
                <td className="py-1">{item.label}</td>
                <td className="py-1 font-mono">{String(item.expected)}</td>
                <td className={`py-1 font-mono ${item.passed ? '' : 'font-semibold text-editorial'}`}>
                  {String(item.actualValue)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </details>
    </li>
  );
}
