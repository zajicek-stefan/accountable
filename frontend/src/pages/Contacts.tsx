import { createColumnHelper } from "@tanstack/react-table";
import { api, STATUSES, type Contact } from "../api";
import { StatusBadge } from "../components/Badge";
import type { Field } from "../components/AddDialog";
import { RecordsPage } from "../components/RecordsPage";
import { features } from "../components/RecordTable";
import { formatDate } from "../format";
import { useOrganizations } from "../hooks";

const helper = createColumnHelper<typeof features, Contact>();
const columns = helper.columns([
  helper.accessor("name", { header: "Name", cell: (c) => <strong>{c.getValue()}</strong> }),
  helper.accessor("email", { header: "Email", cell: (c) => <a className="link-out" href={`mailto:${c.getValue()}`}>{c.getValue()}</a> }),
  helper.accessor("organization_name", { header: "Organization", cell: (c) => c.getValue() ?? <span className="subtle">–</span> }),
  helper.accessor("status", { header: "Status", cell: (c) => <StatusBadge status={c.getValue()} /> }),
  helper.accessor("created_at", { header: "Added", cell: (c) => <span className="mono">{formatDate(c.getValue())}</span> }),
]);

export function Contacts() {
  const organizations = useOrganizations();
  const fields: Field[] = [
    { name: "name", label: "Name", required: true },
    { name: "email", label: "Email", type: "email", required: true },
    {
      name: "organization_id",
      label: "Organization",
      type: "select",
      placeholder: "None",
      options: organizations.map((o) => ({ value: String(o.id), label: o.name })),
    },
    { name: "status", label: "Status", type: "select", required: true, initial: "Lead", options: STATUSES.map((s) => ({ value: s, label: s })) },
  ];

  return (
    <RecordsPage
      title="Contacts"
      noun="contact"
      plural="contacts"
      columns={columns}
      load={api.contacts}
      fields={fields}
      save={(v) =>
        api.addContact({
          name: v.name,
          email: v.email.trim(),
          organization_id: v.organization_id ? Number(v.organization_id) : null,
          status: v.status,
        })
      }
    />
  );
}
