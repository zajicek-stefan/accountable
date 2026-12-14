import { useEffect, useState } from "react";
import { api, type Organization } from "./api";

/** The organizations, for the dropdowns in the Add dialogs. */
export function useOrganizations(): Organization[] {
  const [organizations, setOrganizations] = useState<Organization[]>([]);
  useEffect(() => {
    api.organizations().then(
      (list) => setOrganizations([...list].sort((a, b) => a.name.localeCompare(b.name))),
      () => setOrganizations([]),
    );
  }, []);
  return organizations;
}
