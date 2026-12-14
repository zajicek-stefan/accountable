import { tableFeatures, useTable, type ColumnDef, type RowData } from "@tanstack/react-table";

export const features = tableFeatures({});

export type Columns<T extends RowData> = ColumnDef<typeof features, T, any>[];

interface Props<T extends RowData> {
  columns: Columns<T>;
  data: T[];
  empty: string;
  /** Columns to right-align, such as money. */
  numeric?: string[];
}

export function RecordTable<T extends RowData>({ columns, data, empty, numeric = [] }: Props<T>) {
  const table = useTable({ features, columns, data });
  const align = (id: string) => (numeric.includes(id) ? "num" : undefined);

  return (
    <div className="panel table-panel">
      <table className="records">
        <thead>
          {table.getHeaderGroups().map((group) => (
            <tr key={group.id}>
              {group.headers.map((header) => (
                <th key={header.id} className={align(header.column.id)}>
                  {header.isPlaceholder ? null : <table.FlexRender header={header} />}
                </th>
              ))}
            </tr>
          ))}
        </thead>
        <tbody>
          {data.length === 0 ? (
            <tr>
              <td className="empty" colSpan={columns.length}>{empty}</td>
            </tr>
          ) : (
            table.getRowModel().rows.map((row) => (
              <tr key={row.id}>
                {row.getAllCells().map((cell) => (
                  <td key={cell.id} className={align(cell.column.id)}>
                    <table.FlexRender cell={cell} />
                  </td>
                ))}
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}
