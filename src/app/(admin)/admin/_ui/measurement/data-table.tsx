import type { ReactNode } from 'react';

export interface DataRow {
  key: string;
  cells: readonly ReactNode[];
}

export function DataTable({
  caption,
  headings,
  rows,
}: Readonly<{ caption: string; headings: readonly string[]; rows: readonly DataRow[] }>) {
  return (
    <div className="relative overflow-x-auto" tabIndex={0} role="region" aria-label={caption}>
      <table className="w-full border-collapse text-sm">
        <caption className="sr-only">{caption}</caption>
        <thead>
          <tr className="border-b-2 border-line">
            {headings.map((heading, index) => (
              <th
                key={heading}
                scope="col"
                className={index === 0 ? 'py-2 pe-4 text-start' : 'px-2 py-2 text-end'}
              >
                {heading}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map(({ key, cells: [first, ...rest] }) => (
            <tr key={key} className="border-b border-line-soft">
              <th scope="row" className="py-2 pe-4 text-start font-normal">
                {first}
              </th>
              {rest.map((cell, index) => (
                <td key={headings[index + 1]} className="px-2 py-2 text-end tabular-nums">
                  {cell}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
