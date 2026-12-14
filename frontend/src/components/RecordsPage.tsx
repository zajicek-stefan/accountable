import type { RowData } from "@tanstack/react-table";
import { useEffect, useState } from "react";
import { AddDialog, type Field } from "./AddDialog";
import { RecordTable, type Columns } from "./RecordTable";

interface Props<T extends RowData> {
  title: string;
  noun: string; // "deal", for "Add deal", "No deals yet.", "20 deals"
  plural: string;
  columns: Columns<T>;
  numeric?: string[];
  load: () => Promise<T[]>;
  fields: Field[];
  /** Turns the form values into the request and sends it; returns the new record. */
  save: (values: Record<string, string>) => Promise<T>;
}

/** A page with a title, an Add button and a table, newest first. */
export function RecordsPage<T extends RowData>({ title, noun, plural, columns, numeric, load, fields, save }: Props<T>) {
  const [records, setRecords] = useState<T[] | null>(null);
  const [failed, setFailed] = useState(false);
  const [adding, setAdding] = useState(false);

  useEffect(() => {
    load().then(setRecords, () => setFailed(true));
  }, [load]);

  const count = records?.length ?? 0;

  return (
    <main>
      <header className="page">
        <div>
          <h1>{title}</h1>
          <p className="lede">{records ? `${count} ${count === 1 ? noun : plural}` : " "}</p>
        </div>
        <button className="button primary" onClick={() => setAdding(true)}>Add {noun}</button>
      </header>

      {failed ? (
        <div className="panel message error">Could not load {plural}. Is the backend running?</div>
      ) : records === null ? (
        <div className="panel message">Loading…</div>
      ) : (
        <RecordTable columns={columns} data={records} numeric={numeric} empty={`No ${plural} yet.`} />
      )}

      <AddDialog
        title={`Add ${noun}`}
        fields={fields}
        open={adding}
        onClose={() => setAdding(false)}
        onSave={async (values) => {
          const record = await save(values);
          setRecords((current) => [record, ...(current ?? [])]);
        }}
      />
    </main>
  );
}

/** Empty optional text fields are sent as null. */
export const orNull = (value: string) => (value.trim() === "" ? null : value.trim());
