import { createColumnHelper } from "@tanstack/react-table";
import { api, STAGES, type Deal } from "../api";
import { StageBadge } from "../components/Badge";
import type { Field } from "../components/AddDialog";
import { RecordsPage } from "../components/RecordsPage";
import { features } from "../components/RecordTable";
import { formatDate, money } from "../format";
import { useOrganizations } from "../hooks";

const helper = createColumnHelper<typeof features, Deal>();
const columns = helper.columns([
  helper.accessor("name", { header: "Name", cell: (c) => <strong>{c.getValue()}</strong> }),
  helper.accessor("organization_name", { header: "Organization" }),
  helper.accessor("stage", { header: "Stage", cell: (c) => <StageBadge stage={c.getValue()} /> }),
  helper.accessor("value", { header: "Value", cell: (c) => <span className="mono">{money(c.getValue())}</span> }),
  helper.accessor("close_date", { header: "Close date", cell: (c) => <span className="mono">{formatDate(c.getValue())}</span> }),
]);

export function Deals() {
  const organizations = useOrganizations();
  const fields: Field[] = [
    { name: "name", label: "Name", required: true },
    {
      name: "organization_id",
      label: "Organization",
      type: "select",
      required: true,
      placeholder: "Choose an organization",
      options: organizations.map((o) => ({ value: String(o.id), label: o.name })),
    },
    { name: "stage", label: "Stage", type: "select", required: true, initial: "New", options: STAGES.map((s) => ({ value: s, label: s })) },
    { name: "value", label: "Value (USD)", type: "number", required: true },
    { name: "close_date", label: "Close date", type: "date", required: true },
  ];

  return (
    <RecordsPage
      title="Deals"
      noun="deal"
      plural="deals"
      columns={columns}
      numeric={["value"]}
      load={api.deals}
      fields={fields}
      save={(v) =>
        api.addDeal({
          name: v.name,
          organization_id: Number(v.organization_id),
          stage: v.stage,
          value: Number(v.value),
          close_date: v.close_date,
        })
      }
    />
  );
}
