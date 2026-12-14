import { createColumnHelper } from "@tanstack/react-table";
import { api, type Organization } from "../api";
import type { Field } from "../components/AddDialog";
import { RecordsPage, orNull } from "../components/RecordsPage";
import { features } from "../components/RecordTable";
import { formatDate } from "../format";

const helper = createColumnHelper<typeof features, Organization>();
const columns = helper.columns([
  helper.accessor("name", { header: "Name", cell: (c) => <strong>{c.getValue()}</strong> }),
  helper.accessor("industry", { header: "Industry", cell: (c) => c.getValue() ?? <span className="subtle">–</span> }),
  helper.accessor("website", {
    header: "Website",
    cell: (c) => {
      const site = c.getValue();
      if (!site) return <span className="subtle">–</span>;
      const href = /^https?:\/\//.test(site) ? site : `https://${site}`;
      return <a className="link-out" href={href} target="_blank" rel="noreferrer">{site.replace(/^https?:\/\//, "")}</a>;
    },
  }),
  helper.accessor("created_at", { header: "Added", cell: (c) => <span className="mono">{formatDate(c.getValue())}</span> }),
]);

const fields: Field[] = [
  { name: "name", label: "Name", required: true },
  { name: "industry", label: "Industry" },
  { name: "website", label: "Website" },
];

export function Organizations() {
  return (
    <RecordsPage
      title="Organizations"
      noun="organization"
      plural="organizations"
      columns={columns}
      load={api.organizations}
      fields={fields}
      save={(v) => api.addOrganization({ name: v.name, industry: orNull(v.industry), website: orNull(v.website) })}
    />
  );
}
