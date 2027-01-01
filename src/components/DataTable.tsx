import type { ReactNode } from "react";

export interface Column<Row> {
  header: string;
  cell: (row: Row) => ReactNode;
}

interface DataTableProps<Row> {
  label: string;
  columns: Column<Row>[];
  rows: Row[];
  rowKey: (row: Row) => string;
}

export function DataTable<Row>({ label, columns, rows, rowKey }: Readonly<DataTableProps<Row>>) {
  return (
    <>
      <ul aria-label={label} className="flex flex-col gap-3 md:hidden">
        {rows.map((row) => (
          <li key={rowKey(row)} className="rounded-card border border-border bg-white p-3">
            <dl className="flex flex-col gap-2">
              {columns.map((column) => (
                <div key={column.header} className="flex items-center justify-between gap-3 text-sm">
                  <dt className="shrink-0 text-xs font-semibold text-muted">{column.header}</dt>
                  <dd className="min-w-0 break-words text-right">{column.cell(row)}</dd>
                </div>
              ))}
            </dl>
          </li>
        ))}
      </ul>
      <div className="hidden overflow-x-auto rounded-card border border-border bg-white md:block">
        <table aria-label={label} className="w-full text-left text-sm">
          <thead className="bg-muted-soft text-xs text-muted">
            <tr>
              {columns.map((column) => (
                <th key={column.header} scope="col" className="px-3 py-2.5 font-semibold">
                  {column.header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={rowKey(row)} className="border-t border-border">
                {columns.map((column) => (
                  <td key={column.header} className="h-[54px] px-3 py-2">
                    {column.cell(row)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
